// Converted from So7baFit backend/src/whatsapp/services/whatsapp-typing-attempts.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, ForbiddenException, Injectable, Logger, } from '../../../runtime/nest-common.js';
import { InjectDataSource } from '../../../runtime/nest-typeorm.js';
import { isUUID } from 'class-validator';
import { DataSource } from 'typeorm';
import { WhatsAppConversationType, } from '../entities/whatsapp.entity.js';
import { WhatsAppGateway } from '../gateways/whatsapp.gateway.js';
import { TYPING_ATTEMPT_SCHEMA_STATEMENTS, TYPING_MESSAGE_SKEW_MS, TYPING_STALE_MS, TYPING_WINDOW_DEFAULT_MINUTES, TYPING_WINDOW_MAX_MINUTES, TYPING_WINDOW_MIN_MINUTES, TYPING_WINDOW_SETTING_KEY, attemptAcceptsMessage, decideTypingTransition, normalizeTypingAttemptFilter, serializeTypingAttempt, typingCheckpointSql, typingPresenceSignal, typingSentWithinMinutes, typingSentWithinSql, typingWindowMinutesFrom, typingWindowSql, } from '../utils/whatsapp-typing-attempts.js';
import { WhatsAppAccessService } from './whatsapp-access.service.js';
const SWEEP_INTERVAL_MS = 30_000;
const MAX_LIST_LIMIT = 200;
const MAX_CHAT_OPTIONS = 300;
const WINDOW_CACHE_MS = 15_000;
const ROW_SELECT = `
	a.*,
	c.assigned_user_id,
	${typingWindowSql('wa')} AS window_minutes,
	COALESCE(NULLIF(TRIM(ct.local_name), ''), NULLIF(TRIM(ct.name), '')) AS contact_name`;
const ROW_JOINS = `
	JOIN whatsapp_conversations c ON c.id = a.conversation_id
	LEFT JOIN whatsapp_accounts wa ON wa.id = a.account_id
	LEFT JOIN whatsapp_contacts ct ON ct.id = COALESCE(a.contact_id, c.contact_id)`;
/** Window (minutes) of the attempt row aliased `a`; accounts without the setting use the default. */
const ATTEMPT_WINDOW_SQL = `COALESCE((SELECT ${typingWindowSql('w')} FROM whatsapp_accounts w WHERE w.id = a.account_id), ${TYPING_WINDOW_DEFAULT_MINUTES})`;
/**
 * Typing attempts from real customer chatstate events. Runs beside message
 * delivery: every entry point swallows its own errors so tracking can never
 * block or fail send / receive.
 */
export class WhatsAppTypingAttemptsService {
    constructor(dataSource, gateway, access) {
        this.dataSource = dataSource;
        this.gateway = gateway;
        this.access = access;
        this.logger = new Logger(WhatsAppTypingAttemptsService.name);
        this.ready = null;
        this.queues = new Map();
        this.sweepTimer = null;
        this.sweeping = false;
        this.windowCache = new Map();
    }
    async onModuleInit() {
        await this.ensureSchema();
        this.sweepTimer = setInterval(() => void this.sweep(), SWEEP_INTERVAL_MS);
        this.sweepTimer.unref?.();
        // Closes rows left `typing` by a restart before the first interval tick.
        setTimeout(() => void this.sweep(), 5_000).unref?.();
    }
    onModuleDestroy() {
        if (this.sweepTimer)
            clearInterval(this.sweepTimer);
        this.sweepTimer = null;
    }
    ensureSchema() {
        if (!this.ready) {
            this.ready = (async () => {
                let ok = true;
                for (const statement of TYPING_ATTEMPT_SCHEMA_STATEMENTS) {
                    try {
                        await this.dataSource.query(statement);
                    }
                    catch (error) {
                        ok = false;
                        this.logger.error(`Could not ensure typing attempts table: ${error instanceof Error ? error.message : error}`);
                    }
                }
                return ok;
            })();
        }
        return this.ready;
    }
    /** Serializes work per conversation so concurrent events cannot double-insert. */
    enqueue(conversationId, task) {
        const previous = this.queues.get(conversationId) || Promise.resolve();
        const next = previous
            .then(task)
            .catch((error) => {
            this.logger.warn(`[WHATSAPP TYPING] conv=${conversationId} failed: ${error instanceof Error ? error.message : error}`);
        })
            .finally(() => {
            if (this.queues.get(conversationId) === next)
                this.queues.delete(conversationId);
        });
        this.queues.set(conversationId, next);
        return next;
    }
    /** Fire-and-forget hook for the presence pipeline. */
    recordPresence(conversation, state, at = new Date()) {
        if (!conversation?.id || conversation.type !== WhatsAppConversationType.DIRECT)
            return;
        const signal = typingPresenceSignal(state);
        if (!signal)
            return;
        void this.enqueue(conversation.id, () => this.applySignal(conversation, signal, at));
    }
    /** Fire-and-forget hook for live inbound messages. */
    linkInboundMessage(conversation, messageId, receivedAt = new Date()) {
        if (!conversation?.id || !messageId)
            return;
        if (conversation.type !== WhatsAppConversationType.DIRECT)
            return;
        void this.enqueue(conversation.id, () => this.applyMessage(conversation, messageId, receivedAt));
    }
    async latestAttempt(conversationId) {
        const rows = await this.dataSource.query(`SELECT id, status, started_at, last_typing_at, stopped_at
			   FROM whatsapp_typing_attempts
			  WHERE conversation_id = $1
			  ORDER BY started_at DESC
			  LIMIT 1`, [conversationId]);
        const row = rows?.[0];
        if (!row)
            return null;
        return {
            id: String(row.id),
            status: row.status,
            startedAt: new Date(row.started_at),
            lastTypingAt: new Date(row.last_typing_at),
            stoppedAt: row.stopped_at ? new Date(row.stopped_at) : null,
        };
    }
    async applySignal(conversation, signal, at) {
        if (!(await this.ensureSchema()))
            return;
        const latest = await this.latestAttempt(conversation.id);
        const transition = decideTypingTransition(latest, signal, at);
        if (transition.action === 'noop')
            return;
        if (transition.action === 'stop') {
            const rows = await this.dataSource.query(`UPDATE whatsapp_typing_attempts
				    SET status = 'stopped', stopped_at = GREATEST($2::timestamptz, last_typing_at), updated_at = now()
				  WHERE id = $1 AND status = 'typing'
				RETURNING id`, [transition.id, at]);
            if (this.affected(rows))
                await this.emitAttempt(transition.id);
            return;
        }
        const kind = signal === 'recording' ? 'recording' : 'typing';
        if (transition.action === 'extend') {
            const rows = await this.dataSource.query(`UPDATE whatsapp_typing_attempts
				    SET last_typing_at = GREATEST(last_typing_at, $2::timestamptz),
				        stopped_at = NULL,
				        event_count = event_count + 1,
				        kind = CASE WHEN $3 = 'recording' THEN 'recording' ELSE kind END,
				        checkpoint_minutes = 0,
				        updated_at = now(),
				        status = 'typing'
				  WHERE id = $1 AND status IN ('typing', 'stopped')
				RETURNING id`, [transition.id, at, kind]);
            // Only state changes are broadcast; repeated composing refreshes silently.
            if (this.affected(rows) && latest?.status === 'stopped')
                await this.emitAttempt(transition.id);
            return;
        }
        const contactId = conversation.contactId || null;
        const phone = String(conversation.contact?.phoneNumber || '').replace(/\D/g, '') ||
            String(conversation.providerChatId || '').split('@')[0].replace(/\D/g, '') ||
            null;
        const inserted = await this.dataSource.query(`INSERT INTO whatsapp_typing_attempts
			   (account_id, conversation_id, contact_id, chat_id, phone, kind, status, started_at, last_typing_at)
			 VALUES ($1, $2, $3, $4, $5, $6, 'typing', $7, $7)
			 ON CONFLICT (conversation_id) WHERE status = 'typing'
			 DO UPDATE SET last_typing_at = GREATEST(whatsapp_typing_attempts.last_typing_at, EXCLUDED.last_typing_at),
			               event_count = whatsapp_typing_attempts.event_count + 1,
			               updated_at = now()
			 RETURNING id`, [
            conversation.accountId,
            conversation.id,
            contactId,
            conversation.providerChatId || null,
            phone ? phone.slice(0, 40) : null,
            kind,
            at,
        ]);
        const newId = inserted?.[0]?.id ? String(inserted[0].id) : null;
        if (!newId)
            return;
        if (transition.supersede && transition.supersede !== newId) {
            await this.dataSource.query(`UPDATE whatsapp_typing_attempts
				    SET superseded_by = $2, stopped_at = COALESCE(stopped_at, last_typing_at), updated_at = now()
				  WHERE id = $1 AND status IN ('typing', 'stopped')`, [transition.supersede, newId]);
        }
        this.logger.debug(`[WHATSAPP TYPING] attempt start conv=${conversation.id} attempt=${newId} kind=${kind}`);
        await this.emitAttempt(newId);
    }
    /** The account's "no message after N minutes" window. */
    async windowMinutes(accountId) {
        const cached = this.windowCache.get(accountId);
        if (cached && Date.now() - cached.at < WINDOW_CACHE_MS)
            return cached.minutes;
        const rows = await this.dataSource.query(`SELECT provider_capabilities FROM whatsapp_accounts WHERE id = $1`, [accountId]);
        const minutes = typingWindowMinutesFrom(rows?.[0]?.provider_capabilities);
        this.windowCache.set(accountId, { minutes, at: Date.now() });
        return minutes;
    }
    async applyMessage(conversation, messageId, at) {
        if (!(await this.ensureSchema()))
            return;
        const latest = await this.latestAttempt(conversation.id);
        const windowMinutes = await this.windowMinutes(conversation.accountId);
        if (!attemptAcceptsMessage(latest, at, windowMinutes * 60_000) || !latest)
            return;
        const gap = Math.max(0, at.getTime() - latest.lastTypingAt.getTime());
        const rows = await this.dataSource.query(`UPDATE whatsapp_typing_attempts
			    SET status = 'sent',
			        message_id = $2,
			        message_at = $3,
			        stopped_at = COALESCE(stopped_at, LEAST($3::timestamptz, GREATEST(last_typing_at, started_at))),
			        checkpoint_minutes = $4,
			        closed_at = $3,
			        updated_at = now()
			  WHERE id = $1
			    AND status IN ('typing', 'stopped')
			    AND NOT EXISTS (SELECT 1 FROM whatsapp_typing_attempts x WHERE x.message_id = $2)
			RETURNING id`, [latest.id, messageId, at, typingSentWithinMinutes(gap, windowMinutes) ?? windowMinutes]);
        if (this.affected(rows)) {
            this.logger.debug(`[WHATSAPP TYPING] attempt sent conv=${conversation.id} attempt=${latest.id} message=${messageId} gapMs=${gap}`);
            await this.emitAttempt(latest.id);
        }
    }
    affected(rows) {
        if (Array.isArray(rows)) {
            if (Array.isArray(rows[0]))
                return rows[0].length > 0;
            return rows.length > 0;
        }
        return false;
    }
    /**
     * Minute sweep for every open attempt with a handful of set-based updates
     * (no per-customer timers). Survives restarts because state lives in the DB.
     */
    async sweep() {
        if (this.sweeping)
            return;
        this.sweeping = true;
        try {
            if (!(await this.ensureSchema()))
                return;
            const changed = new Set();
            const collect = (rows) => {
                const list = Array.isArray(rows?.[0]) ? rows[0] : rows;
                for (const row of Array.isArray(list) ? list : [])
                    if (row?.id)
                        changed.add(String(row.id));
            };
            collect(await this.dataSource.query(`UPDATE whatsapp_typing_attempts
					    SET status = 'stopped', stopped_at = last_typing_at, updated_at = now()
					  WHERE status = 'typing'
					    AND last_typing_at < now() - ($1::int * interval '1 millisecond')
					RETURNING id`, [TYPING_STALE_MS]));
            // Live links can be missed (restart, message synced late from history):
            // link the earliest inbound message inside the window of the newest attempt.
            collect(await this.dataSource.query(`WITH candidate AS (
					   SELECT DISTINCT ON (a.id) a.id AS attempt_id, m.id AS message_id, m.provider_timestamp AS message_at,
					          ${ATTEMPT_WINDOW_SQL} AS window_minutes
					     FROM whatsapp_typing_attempts a
					     JOIN whatsapp_messages m
					       ON m.conversation_id = a.conversation_id
					      AND m.direction = 'inbound'
					      AND m.provider_timestamp >= a.started_at - ($1::int * interval '1 millisecond')
					      AND m.provider_timestamp <= a.last_typing_at + make_interval(mins => ${ATTEMPT_WINDOW_SQL})
					    WHERE a.status IN ('typing', 'stopped')
					      AND a.superseded_by IS NULL
					      AND a.last_typing_at < now() - interval '20 seconds'
					      AND NOT EXISTS (SELECT 1 FROM whatsapp_typing_attempts x WHERE x.message_id = m.id)
					    ORDER BY a.id, m.provider_timestamp ASC
					 )
					 UPDATE whatsapp_typing_attempts a
					    SET status = 'sent',
					        message_id = candidate.message_id,
					        message_at = candidate.message_at,
					        stopped_at = COALESCE(a.stopped_at, a.last_typing_at),
					        checkpoint_minutes = ${typingSentWithinSql('candidate.message_at - a.last_typing_at', 'candidate.window_minutes')},
					        closed_at = candidate.message_at,
					        updated_at = now()
					   FROM candidate
					  WHERE a.id = candidate.attempt_id AND a.status IN ('typing', 'stopped')
					RETURNING a.id`, [TYPING_MESSAGE_SKEW_MS]));
            collect(await this.dataSource.query(`UPDATE whatsapp_typing_attempts a
					    SET status = 'no_message',
					        checkpoint_minutes = ${ATTEMPT_WINDOW_SQL},
					        stopped_at = COALESCE(a.stopped_at, a.last_typing_at),
					        closed_at = a.last_typing_at + make_interval(mins => ${ATTEMPT_WINDOW_SQL}),
					        updated_at = now()
					  WHERE a.status IN ('typing', 'stopped')
					    AND a.last_typing_at < now() - make_interval(mins => ${ATTEMPT_WINDOW_SQL})
					RETURNING a.id`));
            const checkpoint = typingCheckpointSql('a.last_typing_at', ATTEMPT_WINDOW_SQL);
            collect(await this.dataSource.query(`UPDATE whatsapp_typing_attempts a
					    SET checkpoint_minutes = ${checkpoint}, updated_at = now()
					  WHERE a.status = 'stopped'
					    AND a.checkpoint_minutes < ${checkpoint}
					RETURNING a.id`));
            if (changed.size)
                await this.emitAttempts([...changed]);
        }
        catch (error) {
            this.logger.warn(`[WHATSAPP TYPING] sweep failed: ${error instanceof Error ? error.message : error}`);
        }
        finally {
            this.sweeping = false;
        }
    }
    async emitAttempt(id) {
        await this.emitAttempts([id]);
    }
    async emitAttempts(ids) {
        if (!ids.length)
            return;
        const rows = await this.dataSource.query(`SELECT ${ROW_SELECT} FROM whatsapp_typing_attempts a ${ROW_JOINS} WHERE a.id = ANY($1::uuid[])`, [ids]);
        const now = new Date();
        for (const row of rows || []) {
            const attempt = serializeTypingAttempt(row, now);
            this.gateway.emitConversationEvent(attempt.conversationId, 'typing_attempt', { conversationId: attempt.conversationId, attempt }, attempt.accountId, { assignedUserId: row.assigned_user_id || null });
        }
    }
    async list(user, query) {
        await this.ensureSchema();
        const params = [];
        const where = [];
        const add = (sql, value) => {
            params.push(value);
            where.push(sql.replace('?', `$${params.length}`));
        };
        const accountId = await this.scope(user, query, add);
        this.addRange(query, add);
        const q = String(query.q || '').trim().slice(0, 80);
        if (q) {
            const like = `%${q.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
            params.push(like);
            const p = `$${params.length}`;
            const digits = q.replace(/\D/g, '');
            let phoneClause = '';
            if (digits.length >= 3) {
                params.push(`%${digits}%`);
                phoneClause = ` OR a.phone LIKE $${params.length}`;
            }
            where.push(`(ct.name ILIKE ${p} OR ct.local_name ILIKE ${p} OR a.chat_id ILIKE ${p}${phoneClause})`);
        }
        const baseWhere = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const filter = normalizeTypingAttemptFilter(query.filter);
        const statusFor = {
            all: null,
            typing: 'typing',
            sent: 'sent',
            no_message: 'no_message',
            waiting: 'stopped',
        };
        const status = statusFor[filter];
        const listParams = [...params];
        let listWhere = baseWhere;
        if (status) {
            listParams.push(status);
            listWhere = `${baseWhere ? `${baseWhere} AND` : 'WHERE'} a.status = $${listParams.length}`;
        }
        const limit = Math.min(Math.max(Number(query.limit) || 50, 1), MAX_LIST_LIMIT);
        const offset = Math.max(Number(query.offset) || 0, 0);
        listParams.push(limit + 1, offset);
        const [rows, counts] = await Promise.all([
            this.dataSource.query(`SELECT ${ROW_SELECT}
				   FROM whatsapp_typing_attempts a ${ROW_JOINS}
				   ${listWhere}
				  ORDER BY a.started_at DESC, a.id DESC
				  LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`, listParams),
            this.dataSource.query(`SELECT COUNT(*)::int AS "all",
				        COUNT(*) FILTER (WHERE a.status = 'typing')::int AS typing,
				        COUNT(*) FILTER (WHERE a.status = 'stopped')::int AS waiting,
				        COUNT(*) FILTER (WHERE a.status = 'sent')::int AS sent,
				        COUNT(*) FILTER (WHERE a.status = 'no_message')::int AS no_message
				   FROM whatsapp_typing_attempts a ${ROW_JOINS}
				   ${baseWhere}`, params),
        ]);
        const now = new Date();
        const items = (rows || []).slice(0, limit).map((row) => serializeTypingAttempt(row, now));
        return {
            items,
            hasMore: (rows || []).length > limit,
            counts: counts?.[0] || { all: 0, typing: 0, waiting: 0, sent: 0, no_message: 0 },
            windowMinutes: await this.windowMinutes(accountId),
            now: now.toISOString(),
        };
    }
    /** Chats that have typing attempts in the range (for the single-chat filter). */
    async chats(user, query) {
        await this.ensureSchema();
        const params = [];
        const where = [];
        const add = (sql, value) => {
            params.push(value);
            where.push(sql.replace('?', `$${params.length}`));
        };
        await this.scope(user, { accountId: query.accountId }, add);
        this.addRange(query, add);
        params.push(MAX_CHAT_OPTIONS);
        const rows = await this.dataSource.query(`SELECT a.conversation_id,
			        MAX(COALESCE(NULLIF(TRIM(ct.local_name), ''), NULLIF(TRIM(ct.name), ''))) AS contact_name,
			        MAX(a.phone) AS phone,
			        COUNT(*)::int AS attempts,
			        MAX(a.started_at) AS last_at
			   FROM whatsapp_typing_attempts a ${ROW_JOINS}
			  WHERE ${where.join(' AND ')}
			  GROUP BY a.conversation_id
			  ORDER BY last_at DESC
			  LIMIT $${params.length}`, params);
        return {
            items: (rows || []).map((row) => ({
                conversationId: String(row.conversation_id),
                name: String(row.contact_name || '').trim() || null,
                phone: row.phone || null,
                attempts: Number(row.attempts || 0),
                lastAt: row.last_at ? new Date(row.last_at).toISOString() : null,
            })),
        };
    }
    async updateSettings(user, body) {
        const accountId = String(body?.accountId || '').trim();
        if (!accountId || !isUUID(accountId))
            throw new BadRequestException('Account id is required');
        const minutes = Number(body?.noMessageWindowMinutes);
        if (!Number.isInteger(minutes) ||
            minutes < TYPING_WINDOW_MIN_MINUTES ||
            minutes > TYPING_WINDOW_MAX_MINUTES) {
            throw new BadRequestException(`noMessageWindowMinutes must be a whole number between ${TYPING_WINDOW_MIN_MINUTES} and ${TYPING_WINDOW_MAX_MINUTES}`);
        }
        const access = await this.access.getAccountAccess(user, accountId);
        if (!access.canManage)
            throw new ForbiddenException('WhatsApp account permission denied: canManage');
        await this.dataSource.query(`UPDATE whatsapp_accounts
			    SET provider_capabilities = COALESCE(provider_capabilities, '{}'::jsonb) || jsonb_build_object($2::text, $3::int)
			  WHERE id = $1`, [accountId, TYPING_WINDOW_SETTING_KEY, minutes]);
        this.windowCache.delete(accountId);
        this.logger.log(`[WHATSAPP TYPING] account=${accountId} no-message window=${minutes}m by user=${user.id}`);
        void this.sweep();
        return { windowMinutes: minutes };
    }
    /** Adds the visibility scope and returns the account the rows belong to. */
    async scope(user, query, add) {
        const conversationId = String(query.conversationId || '').trim();
        if (conversationId) {
            if (!isUUID(conversationId))
                throw new BadRequestException('Invalid conversation id');
            const { conversation } = await this.access.assertConversationVisible(user, conversationId);
            // The typing log is for people who see the whole account, not assigned-only staff.
            await this.access.assertWholeAccountAccess(user, conversation.accountId, 'canView');
            add('a.conversation_id = ?', conversation.id);
            return conversation.accountId;
        }
        const accountId = String(query.accountId || '').trim();
        if (!accountId || !isUUID(accountId))
            throw new BadRequestException('Account id is required');
        const access = await this.access.getAccountAccess(user, accountId);
        if (!access.canView)
            throw new ForbiddenException('WhatsApp account permission denied: canView');
        add('a.account_id = ?', accountId);
        await this.access.assertWholeAccountAccess(user, accountId, 'canView');
        return accountId;
    }
    addRange(query, add) {
        const from = query.from ? new Date(String(query.from)) : null;
        const to = query.to ? new Date(String(query.to)) : null;
        if (from && !Number.isNaN(from.getTime()))
            add('a.started_at >= ?', from);
        if (to && !Number.isNaN(to.getTime()))
            add('a.started_at < ?', to);
    }
}
/* Converted from the Nest decorators of WhatsAppTypingAttemptsService; read by lib/whatsapp/runtime. */
WhatsAppTypingAttemptsService.__nest = {
    kind: 'service',
    inject: [
        { dataSource: true, name: "dataSource" },
        { type: () => (WhatsAppGateway), name: "gateway" },
        { type: () => (WhatsAppAccessService), name: "access" },
    ],
};
