/*
 * WhatsApp campaigns: one message to many people, from a linked number.
 *
 * It works like the calling campaigns (lib/agent/engine.js): a list of contacts waits in the
 * database, tick() does one round, a contact is claimed before anything is sent so a crash never
 * messages the same person twice, failures wait and try again, and whoever asks to be left alone
 * goes on the same do-not-call list. Sending itself is So7baFit's own code (startChat, sendText).
 *
 * It runs inside the WhatsApp backend because the linked numbers live in that process.
 */
import { z } from 'zod';
import { Logger } from '../runtime/nest-common.js';
import { WhatsAppAccessService } from '../src/whatsapp/services/whatsapp-access.service.js';
import { WhatsAppContactsService } from '../src/whatsapp/services/whatsapp-contacts.service.js';
import { WhatsAppProviderManagerService } from '../src/whatsapp/services/whatsapp-provider-manager.service.js';
import { WhatsAppSyncService } from '../src/whatsapp/services/whatsapp-sync.service.js';
import { whatsappReport } from '../../reports/whatsapp.mjs';
import { isWeakWhatsAppContactName } from '../src/whatsapp/utils/whatsapp-contact-name.js';
import { normalizeContactPhone } from '../src/whatsapp/utils/whatsapp-contact-phone.js';
import { MAX_TEXT, asksToStop, render } from './campaign-text.js';
import { isTooFast, metaCode, stopsCampaign } from './meta/errors.js';
import { HttpError, mediaSchema } from './meta/index.js';
import { isFilled, textOf, valuesFor } from './meta/template.js';

const TICK_MS = 4000;
const PAGE = 50;
const TRACE = 72;
const MAX_CONTACTS = 5000;
const MAX_ATTEMPTS = 3;
const RETRY_MINUTES = 10;
const STUCK_MINUTES = 5; // sending one message takes seconds, or half a minute after a reconnect
const FAILURES_TO_STOP = 5;
// Official numbers (Meta) may send without a gap: a few at a time, for most of each round.
const BURST_MS = 3000;
const BURST_WORKERS = 4;
const REPLY_DAYS = 14;
const DEFAULT_COUNTRY = 'SA'; // for local numbers when the linked number's own country is unknown

const SCHEMA = `
CREATE TABLE IF NOT EXISTS agent_do_not_call (
  phone      text PRIMARY KEY,
  reason     text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wa_templates (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  body       text NOT NULL,
  created_by uuid REFERENCES dash_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wa_campaigns (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  uuid NOT NULL REFERENCES whatsapp_accounts(id) ON DELETE CASCADE,
  name        text NOT NULL,
  body        text NOT NULL,
  mode        text NOT NULL CHECK (mode IN ('test', 'live')),
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'paused', 'done')),
  gap_secs    int NOT NULL,
  daily_limit int NOT NULL,
  start_hour  int NOT NULL,
  end_hour    int NOT NULL,
  days        int[] NOT NULL,
  last_error  text,
  created_by  uuid REFERENCES dash_users(id) ON DELETE SET NULL,
  started_by  uuid REFERENCES dash_users(id) ON DELETE SET NULL, -- messages are sent in their name
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wa_campaign_contacts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES wa_campaigns(id) ON DELETE CASCADE,
  target          text NOT NULL, -- the phone, or the chat when WhatsApp hides the phone
  phone           text,
  conversation_id uuid REFERENCES whatsapp_conversations(id) ON DELETE SET NULL,
  name            text,
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'done')),
  outcome         text, -- sent, not_on_whatsapp, do_not_contact, failed, unknown
  attempts        int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  error           text,
  message_id      uuid REFERENCES whatsapp_messages(id) ON DELETE SET NULL,
  claimed_at      timestamptz,
  sent_at         timestamptz,
  delivered_at    timestamptz,
  read_at         timestamptz,
  replied_at      timestamptz,
  opted_out_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, target)
);
-- An official number (Meta): the approved template, what fills its variables, and the header file.
ALTER TABLE wa_campaigns ADD COLUMN IF NOT EXISTS meta jsonb;
ALTER TABLE wa_campaign_contacts ADD COLUMN IF NOT EXISTS vars jsonb; -- the other columns of the uploaded file
CREATE INDEX IF NOT EXISTS wa_campaigns_account ON wa_campaigns (account_id, created_at DESC);
CREATE INDEX IF NOT EXISTS wa_campaign_contacts_due ON wa_campaign_contacts (campaign_id, status, next_attempt_at);
CREATE INDEX IF NOT EXISTS wa_campaign_contacts_chat ON wa_campaign_contacts (conversation_id, sent_at DESC);
CREATE INDEX IF NOT EXISTS wa_campaign_contacts_message ON wa_campaign_contacts (message_id);
ALTER TABLE agent_do_not_call ENABLE ROW LEVEL SECURITY;
ALTER TABLE wa_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE wa_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE wa_campaign_contacts ENABLE ROW LEVEL SECURITY;
`;

const notFound = () => new HttpError(404, 'not_found');
const uuid = '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})';

/** How far each person got; the furthest step wins. */
const STAGE = `CASE WHEN ct.opted_out_at IS NOT NULL THEN 'opted_out' WHEN ct.replied_at IS NOT NULL THEN 'replied' WHEN ct.read_at IS NOT NULL THEN 'read'
  WHEN ct.delivered_at IS NOT NULL THEN 'delivered' ELSE ct.outcome END`;
const COUNTS = `count(*)::int AS total,
  count(*) FILTER (WHERE ct.outcome = 'sent')::int AS sent,
  count(*) FILTER (WHERE ct.delivered_at IS NOT NULL OR ct.read_at IS NOT NULL OR ct.replied_at IS NOT NULL)::int AS delivered,
  count(*) FILTER (WHERE ct.read_at IS NOT NULL OR ct.replied_at IS NOT NULL)::int AS read,
  count(*) FILTER (WHERE ct.replied_at IS NOT NULL)::int AS replied,
  count(*) FILTER (WHERE ct.status <> 'done')::int AS remaining`;

const id = z.string().regex(new RegExp(`^${uuid}$`));
const name = z.string().trim().min(2).max(120);
const text = z.string().trim().min(1).max(MAX_TEXT);
const pace = {
	gapSecs: z.number().int().min(0).max(600), // the limits of each kind of number: contentOf()
	dailyLimit: z.number().int().min(1).max(100000),
	startHour: z.number().int().min(0).max(23),
	endHour: z.number().int().min(1).max(24),
	days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
};
const hoursInOrder = [s => s.startHour < s.endHour, { message: 'startHour must be before endHour', path: ['endHour'] }];
// A linked device sends the text; an official number sends an approved template.
const words = {
	body: z.string().trim().max(MAX_TEXT).default(''),
	template: z.object({ id: z.string().max(40), fill: z.record(z.string().max(60), z.object({ kind: z.enum(['text', 'name', 'column']), text: z.string().trim().min(1).max(500), column: z.string().max(60).optional() })).default({}), media: mediaSchema }).nullable().default(null),
};
const editSchema = z.object({ name, ...words, ...pace }).refine(...hoursInOrder);
const createSchema = z
	.object({
		name, ...words, ...pace,
		mode: z.enum(['test', 'live']),
		accountId: id,
		chats: z.array(id).max(MAX_CONTACTS).default([]),
		numbers: z.array(z.object({ phone: z.string().max(40), name: z.string().max(200).default(''), vars: z.record(z.string().max(60), z.string().max(500)).optional() })).max(20000).default([]),
	})
	.refine(...hoursInOrder);
const templateSchema = z.object({ name, body: text });

/** Sending hours, always on Riyadh time (UTC+3), as the calls. */
export function insideHours(campaign, now = new Date()) {
	const riyadh = new Date(now.getTime() + 3 * 3600 * 1000);
	const hour = riyadh.getUTCHours();
	return campaign.days.includes(riyadh.getUTCDay()) && hour >= campaign.start_hour && hour < campaign.end_hour;
}

const csvCell = value => {
	let cell = String(value ?? '');
	if (/^[=+\-@\t\r]/.test(cell)) cell = `'${cell}`; // spreadsheets would run it as a formula
	return /[",\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
};
const LABELS = {
	ar: { waiting: 'في الانتظار', sent: 'أُرسلت', delivered: 'وصلت', read: 'قُرئت', replied: 'رد', opted_out: 'طلب الإيقاف', not_on_whatsapp: 'ليس على واتساب', do_not_contact: 'في قائمة عدم الاتصال', failed: 'لم تُرسل', unknown: 'غير مؤكد' },
	en: { waiting: 'Waiting', sent: 'Sent', delivered: 'Delivered', read: 'Read', replied: 'Replied', opted_out: 'Asked to stop', not_on_whatsapp: 'Not on WhatsApp', do_not_contact: 'On the do-not-call list', failed: 'Not sent', unknown: 'Not confirmed' },
};

export function createCampaigns({ container, dataSource, userRepo, meta }) {
	const logger = new Logger('WhatsAppCampaigns');
	const access = container.get(WhatsAppAccessService);
	const contacts = container.get(WhatsAppContactsService);
	const providers = container.get(WhatsAppProviderManagerService);
	const sync = container.get(WhatsAppSyncService);
	const pool = dataSource.driver.master; // plain pg: TypeORM reshapes the rows of UPDATE … RETURNING

	const q = async (sql, params) => (await pool.query(sql, params)).rows;
	const one = async (sql, params) => (await q(sql, params))[0] || null;
	async function tx(fn) {
		const client = await pool.connect();
		try {
			await client.query('BEGIN');
			const result = await fn(async (sql, params) => (await client.query(sql, params)).rows);
			await client.query('COMMIT');
			return result;
		} catch (error) {
			await client.query('ROLLBACK').catch(() => undefined);
			throw error;
		} finally {
			client.release();
		}
	}
	const connected = accountId => providers.getProvider(accountId)?.getState?.() === 'connected';

	// ------------------------------------------------------------- the engine

	let busy = false;
	let lastReceipts = 0;
	async function tick() {
		if (busy) return;
		busy = true;
		try {
			const running = await q(
				`SELECT c.* FROM wa_campaigns c WHERE c.status = 'running'
				 ORDER BY (SELECT max(ct.claimed_at) FROM wa_campaign_contacts ct WHERE ct.campaign_id = c.id) NULLS FIRST, c.created_at`,
			);
			if (Date.now() - lastReceipts > 12000) {
				lastReceipts = Date.now();
				await readReceipts();
			}
			if (!running.length) return;
			await closeStuck();
			await Promise.all(running.filter(c => c.mode === 'test').map(pretend));
			const byAccount = new Map();
			for (const c of running) if (c.mode === 'live') byAccount.set(c.account_id, [...(byAccount.get(c.account_id) || []), c]);
			await Promise.all([...byAccount.values()].map(sendNext));
			await q(`UPDATE wa_campaigns c SET status = 'done' WHERE status = 'running'
				AND NOT EXISTS (SELECT 1 FROM wa_campaign_contacts WHERE campaign_id = c.id AND status <> 'done')`);
		} catch (error) {
			logger.error(`Campaign round failed: ${error?.message || error}`, error?.stack);
		} finally {
			busy = false;
		}
	}

	/** Messages the number may still send today. */
	async function roomOf(campaign) {
		const { n } = await one(
			`SELECT count(*)::int AS n FROM wa_campaign_contacts ct JOIN wa_campaigns c ON c.id = ct.campaign_id
			 WHERE c.account_id = $1 AND c.mode = 'live' AND ct.sent_at > now() - interval '24 hours'`,
			[campaign.account_id],
		);
		return campaign.daily_limit - n;
	}

	/** Why a running campaign is not sending right now, or null. */
	async function holdOf(campaign) {
		if (campaign.mode !== 'live') return null;
		if (!connected(campaign.account_id)) return 'not_connected';
		if (!insideHours(campaign)) return 'hours';
		return (await roomOf(campaign)) > 0 ? null : 'daily_limit';
	}

	/** One message from one linked number, if it is time for one. Campaigns take turns, so a new one never waits for an older one to finish. */
	async function sendNext(campaigns) {
		for (const campaign of campaigns) {
			if (await holdOf(campaign)) continue;
			// The gap is kept between all messages of the number, whichever campaign they belong to.
			const { last } = await one(
				`SELECT max(ct.claimed_at) AS last FROM wa_campaign_contacts ct JOIN wa_campaigns c ON c.id = ct.campaign_id WHERE c.account_id = $1 AND c.mode = 'live'`,
				[campaign.account_id],
			);
			if (last && Date.now() - new Date(last).getTime() < campaign.gap_secs * 1000) return;
			const user = campaign.started_by && (await userRepo.findOne({ where: { id: campaign.started_by } }));
			if (!user || user.status === 'suspended') {
				await stop(campaign.id, 'no_access');
				continue;
			}
			if (campaign.meta && !campaign.gap_secs) {
				if (await sendBurst(campaign, user)) return;
				continue;
			}
			const contact = await claim(campaign);
			if (!contact) continue;
			await deliver(campaign, contact, user);
			return;
		}
	}

	/** As fast as an official number may: several people at once until the round is nearly over. */
	async function sendBurst(campaign, user) {
		const until = Date.now() + BURST_MS;
		let room = await roomOf(campaign);
		let sent = 0;
		const work = async () => {
			while (Date.now() < until && room > 0) {
				room -= 1;
				const contact = await claim(campaign);
				if (!contact) return;
				sent += 1;
				await deliver(campaign, contact, user);
			}
		};
		await Promise.all(Array.from({ length: BURST_WORKERS }, work));
		return sent;
	}

	/** Take the next person and record it before sending, so a crash can never message them twice. */
	const claim = campaign =>
		tx(async run => {
			await run(
				`UPDATE wa_campaign_contacts ct SET status = 'done', outcome = 'do_not_contact' WHERE campaign_id = $1 AND status = 'pending'
				 AND (phone IN (SELECT phone FROM agent_do_not_call)
				   OR EXISTS (SELECT 1 FROM wa_campaign_contacts o WHERE o.conversation_id = ct.conversation_id AND o.opted_out_at IS NOT NULL))`,
				[campaign.id],
			);
			const [contact] = await run(
				`UPDATE wa_campaign_contacts SET status = 'sending', attempts = attempts + 1, claimed_at = now()
				 WHERE id = (SELECT ct.id FROM wa_campaign_contacts ct JOIN wa_campaigns c ON c.id = ct.campaign_id AND c.status = 'running'
				   WHERE ct.campaign_id = $1 AND ct.status = 'pending' AND ct.next_attempt_at <= now()
				   ORDER BY ct.next_attempt_at, ct.created_at, ct.id LIMIT 1 FOR UPDATE OF ct SKIP LOCKED)
				 RETURNING *`,
				[campaign.id],
			);
			return contact || null;
		});

	const wasSent = (contactId, messageId) =>
		q(`UPDATE wa_campaign_contacts SET status = 'done', outcome = 'sent', error = NULL, message_id = $2, sent_at = now() WHERE id = $1`, [contactId, messageId]);

	/** The message of an earlier try that did leave after all. */
	const alreadySent = async (contact, body) =>
		contact.conversation_id &&
		(await one(
			`SELECT id FROM whatsapp_messages WHERE conversation_id = $1 AND direction = 'outbound' AND text = $2 AND created_at > $3::timestamptz - interval '1 hour'
			 AND NOT EXISTS (SELECT 1 FROM wa_campaign_contacts WHERE message_id = whatsapp_messages.id) ORDER BY created_at DESC LIMIT 1`,
			[contact.conversation_id, body, contact.claimed_at],
		));

	/** What this person reads. */
	const messageFor = (campaign, contact) => (campaign.meta ? textOf(campaign.meta.template, valuesFor(campaign.meta.fill, contact)) : render(campaign.body, { name: contact.name }));

	async function deliver(campaign, contact, user) {
		const body = messageFor(campaign, contact);
		try {
			const conversation = await chatFor(user, campaign.account_id, contact);
			if (contact.attempts > 1) {
				const earlier = await alreadySent({ ...contact, conversation_id: conversation.id }, body);
				if (earlier) return void (await wasSent(contact.id, earlier.id));
			}
			if (campaign.meta) {
				const { template, fill, media } = campaign.meta;
				await wasSent(contact.id, (await meta.sendTemplate(user, conversation.id, { template, values: valuesFor(fill, contact), media })).messageId);
			} else {
				const sent = await sync.sendText(user, conversation.id, body);
				await wasSent(contact.id, sent.message.id);
			}
			keepUnread(campaign.account_id, conversation);
		} catch (error) {
			await failed(campaign, contact, error).catch(e => logger.error(`Could not record a failure: ${e.message}`));
		}
	}

	async function chatFor(user, accountId, contact) {
		let conversationId = contact.conversation_id;
		if (!conversationId && providers.getProvider(accountId)?.name === 'meta') {
			// Meta says after sending whether a number is on WhatsApp; there is nothing to look up first.
			conversationId = (await sync.openConversationByChatId(user, accountId, `${contact.phone.replace(/\D/g, '')}@c.us`, { title: contact.name || null })).id;
			await q('UPDATE wa_campaign_contacts SET conversation_id = $2 WHERE id = $1', [contact.id, conversationId]);
		} else if (!conversationId) {
			const { conversation, created } = await contacts.startChat(user, accountId, { phone: contact.phone });
			conversationId = conversation.id;
			// A new chat shows the name from the list instead of a bare number.
			if (created && contact.name) await sync.openConversationByChatId(user, accountId, conversation.providerChatId, { title: contact.name }).catch(() => undefined);
			await q('UPDATE wa_campaign_contacts SET conversation_id = $2 WHERE id = $1', [contact.id, conversationId]);
		}
		return one('SELECT id, unread_count FROM whatsapp_conversations WHERE id = $1', [conversationId]);
	}

	/**
	 * Sending marks a chat read. That is right when a person replies, but a campaign must not hide
	 * a question nobody has answered yet: put the unread count back.
	 */
	function keepUnread(accountId, before) {
		if (!before.unread_count) return;
		setTimeout(async () => {
			try {
				const row = await one('UPDATE whatsapp_conversations SET unread_count = unread_count + $2 WHERE id = $1 AND unread_count < $2 RETURNING unread_count', [before.id, before.unread_count]);
				if (row) sync.scheduleConversationUpdated(accountId, { conversationId: before.id, unreadCount: row.unread_count }, await sync.conversationEventScopeById(before.id));
			} catch (error) {
				logger.warn(`Could not restore unread of ${before.id}: ${error.message}`);
			}
		}, 3000).unref();
	}

	async function failed(campaign, contact, error) {
		const reply = error?.getResponse?.();
		const code = (typeof reply === 'object' && reply?.code) || '';
		const status = error?.getStatus?.() || 500;
		const reason = String(error?.message || error).slice(0, 300);
		const finish = outcome => q(`UPDATE wa_campaign_contacts SET status = 'done', outcome = $2, error = $3 WHERE id = $1`, [contact.id, outcome, reason]);
		const giveBack = minutes =>
			q(`UPDATE wa_campaign_contacts SET status = 'pending', attempts = attempts - 1, next_attempt_at = now() + make_interval(mins => $2) WHERE id = $1`, [contact.id, minutes]);

		if (code.startsWith('META_')) {
			const refusal = metaCode(reason);
			if (code === 'META_NO_ANSWER') return finish('unknown'); // it may have left, so it is not sent again
			if (code === 'META_UNREACHABLE') return giveBack(1);
			if (isTooFast(refusal)) return giveBack(1);
			if (refusal === 190 || stopsCampaign(refusal)) {
				await giveBack(0);
				return stop(campaign.id, reason);
			}
			if (refusal >= 131000) return finish('failed'); // Meta refused this person; trying again does not change it
		}
		if (code === 'NOT_ON_WHATSAPP') return finish('not_on_whatsapp');
		if (code.startsWith('PHONE_')) return finish('failed');
		if (status === 429) return giveBack(RETRY_MINUTES); // too many number checks this hour
		if (!connected(campaign.account_id)) return giveBack(1);
		if (status === 403) {
			// Refused outright: the next person would fail the same way.
			await giveBack(0);
			return stop(campaign.id, 'no_access');
		}
		logger.warn(`Campaign ${campaign.id}: a message was not sent (try ${contact.attempts}): ${reason}`);
		await q(
			`UPDATE wa_campaign_contacts SET outcome = 'failed', error = $2, next_attempt_at = now() + make_interval(mins => $4),
			 status = CASE WHEN attempts < $3 THEN 'pending' ELSE 'done' END WHERE id = $1`,
			[contact.id, reason, MAX_ATTEMPTS, RETRY_MINUTES],
		);
		const { n } = await one(
			`SELECT count(*) FILTER (WHERE outcome = 'failed')::int AS n FROM (SELECT outcome FROM wa_campaign_contacts WHERE campaign_id = $1 AND claimed_at IS NOT NULL ORDER BY claimed_at DESC LIMIT $2) x`,
			[campaign.id, FAILURES_TO_STOP],
		);
		if (n >= FAILURES_TO_STOP) await stop(campaign.id, reason);
	}
	const stop = (campaignId, reason) => q(`UPDATE wa_campaigns SET status = 'paused', last_error = $2 WHERE id = $1 AND status = 'running'`, [campaignId, reason]);

	/** Claimed by a server that then stopped: find out whether it left; if unsure, never send again. */
	async function closeStuck() {
		const stuck = await q(
			`SELECT ct.*, c.body, c.meta FROM wa_campaign_contacts ct JOIN wa_campaigns c ON c.id = ct.campaign_id
			 WHERE ct.status = 'sending' AND ct.claimed_at < now() - make_interval(mins => $1) LIMIT 50`,
			[STUCK_MINUTES],
		);
		for (const contact of stuck) {
			const found = await alreadySent(contact, messageFor(contact, contact));
			if (found) await wasSent(contact.id, found.id);
			else await q(`UPDATE wa_campaign_contacts SET status = 'done', outcome = 'unknown' WHERE id = $1`, [contact.id]);
		}
	}

	async function readReceipts() {
		const rows = await q(
			`UPDATE wa_campaign_contacts ct SET
			   error = CASE WHEN m.status = 'failed' AND m.raw->>'__sendErrorCode' IS NOT NULL THEN '(#' || (m.raw->>'__sendErrorCode') || ')' ELSE ct.error END,
			   outcome = CASE WHEN m.status = 'failed' THEN 'failed' ELSE ct.outcome END,
			   delivered_at = CASE WHEN m.status = 'failed' THEN NULL ELSE COALESCE(ct.delivered_at, m.status_updated_at, now()) END,
			   read_at = CASE WHEN m.status IN ('read', 'played') THEN COALESCE(m.status_updated_at, now()) END
			 FROM whatsapp_messages m WHERE m.id = ct.message_id AND ct.outcome = 'sent' AND ct.read_at IS NULL AND ct.sent_at > now() - make_interval(days => $1)
			   AND (m.status IN ('read', 'played', 'failed') OR (m.status = 'delivered' AND ct.delivered_at IS NULL))
			 RETURNING ct.campaign_id, ct.error, m.status`,
			[REPLY_DAYS],
		);
		// Meta accepts a message first and refuses it a moment later: no payment method, a paused template…
		for (const row of rows) if (row.status === 'failed' && stopsCampaign(metaCode(row.error))) await stop(row.campaign_id, row.error);
	}

	/** A test campaign: nothing is sent, the results are made up. */
	const pretend = campaign =>
		q(
			`UPDATE wa_campaign_contacts ct SET status = 'done', attempts = 1, claimed_at = now(), sent_at = CASE WHEN r.a > 0.08 THEN now() END,
			   outcome = CASE WHEN r.a > 0.08 THEN 'sent' ELSE 'not_on_whatsapp' END,
			   delivered_at = CASE WHEN r.a > 0.14 THEN now() END, read_at = CASE WHEN r.a > 0.38 THEN now() END, replied_at = CASE WHEN r.a > 0.8 THEN now() END
			 FROM (SELECT id, random() AS a FROM wa_campaign_contacts WHERE campaign_id = $1 AND status = 'pending' ORDER BY created_at, id LIMIT 3) r WHERE ct.id = r.id`,
			[campaign.id],
		);

	/** Someone wrote back: note it, and leave them alone from now on if that is what they asked. */
	async function onReply(accountId, incoming) {
		const contact = await one(
			`UPDATE wa_campaign_contacts SET replied_at = COALESCE(replied_at, now()) WHERE id = (
			   SELECT id FROM wa_campaign_contacts WHERE conversation_id = $1 AND outcome = 'sent' AND message_id IS NOT NULL
			   AND sent_at > now() - make_interval(days => $2) ORDER BY sent_at DESC LIMIT 1) RETURNING id, phone`,
			[incoming.conversationId, REPLY_DAYS],
		);
		if (!contact || !asksToStop(incoming.text)) return;
		await q('UPDATE wa_campaign_contacts SET opted_out_at = now() WHERE id = $1', [contact.id]);
		if (contact.phone) await q(`INSERT INTO agent_do_not_call (phone, reason) VALUES ($1, 'طلب إيقاف رسائل واتساب') ON CONFLICT DO NOTHING`, [contact.phone]);
	}

	// ---------------------------------------------------------------- the API

	const assertAccess = async (user, accountId, need = 'canUse') => {
		const found = await access.getAccountAccess(user, accountId).catch(() => null);
		if (!found) throw notFound();
		if (!found[need]) throw new HttpError(403, 'forbidden');
		return found;
	};
	const campaignOr404 = async (user, campaignId, need = 'canUse') => {
		const campaign = await one('SELECT * FROM wa_campaigns WHERE id = $1', [campaignId]);
		if (!campaign) throw notFound();
		return { campaign, account: (await assertAccess(user, campaign.account_id, need)).account };
	};
	const normalize = account => raw => {
		try {
			return normalizeContactPhone(raw, { accountPhone: account.phoneNumber || undefined, defaultCountry: account.phoneNumber ? undefined : DEFAULT_COUNTRY }).e164;
		} catch {
			return null;
		}
	};
	const accountView = a => ({ id: a.id, label: a.label, phone: a.phoneNumber ? `+${String(a.phoneNumber).replace(/\D/g, '')}` : null, connected: connected(a.id), official: a.providerName === 'meta' });
	const listTemplates = () => q('SELECT id, name, body, updated_at FROM wa_templates ORDER BY updated_at DESC LIMIT 200');

	/** The people this user can see in the number's inbox, newest chat first. */
	async function listChats(user, found, only) {
		const own = String(found.account.phoneNumber || '').replace(/\D/g, '');
		const rows = await q(
			`SELECT c.id, c.provider_chat_id AS chat, c.unread_count AS unread, c.last_message_at AS at, COALESCE(p.is_favorite, false) AS favorite,
			   k.phonebook_name, k.local_name, k.name, regexp_replace(COALESCE(k.phone_number, CASE WHEN c.provider_chat_id ~ '@(c\\.us|s\\.whatsapp\\.net)$' THEN split_part(split_part(c.provider_chat_id, '@', 1), ':', 1) END, ''), '\\D', '', 'g') AS digits
			 FROM whatsapp_conversations c LEFT JOIN whatsapp_contacts k ON k.id = c.contact_id
			 LEFT JOIN LATERAL (SELECT is_favorite, is_archived FROM whatsapp_conversation_preferences WHERE user_id = $2 AND conversation_id = c.id LIMIT 1) p ON true
			 WHERE c.account_id = $1 AND c.type = 'direct' AND c.deleted_at IS NULL AND c.last_message_at IS NOT NULL
			   AND c.provider_chat_id ~ '@(c\\.us|s\\.whatsapp\\.net|lid)$' AND ($3 OR c.assigned_user_id = $2) AND ($4::uuid[] IS NULL OR c.id = ANY($4))
			 ORDER BY c.last_message_at DESC LIMIT ${MAX_CONTACTS}`,
			[found.account.id, user.id, access.canSeeAllConversations(user, found), only || null],
		);
		return rows
			.filter(r => !own || r.digits !== own)
			.map(r => ({
				id: r.id,
				name: [r.local_name, r.phonebook_name, r.name].find(n => !isWeakWhatsAppContactName(n, r.chat, r.digits)) || '',
				phone: r.digits ? `+${r.digits}` : null,
				unread: r.unread,
				favorite: r.favorite,
				at: r.at,
			}));
	}

	const usableAccounts = async user => {
		const { accounts, accessByAccountId } = await access.loadAccessibleAccounts(user);
		return accounts.filter(a => a.ownerAdminId === user.id || accessByAccountId.get(a.id)?.canUse);
	};

	/** The message as it is stored, by the kind of number. */
	async function contentOf(account, input) {
		if (account.providerName !== 'meta') {
			if (!input.body) throw new HttpError(422, 'invalid_input', ['body']);
			if (input.gapSecs !== undefined && (input.gapSecs < 20 || input.dailyLimit > 1000)) throw new HttpError(422, 'invalid_input', [input.gapSecs < 20 ? 'gapSecs' : 'dailyLimit']);
			return { body: input.body, meta: null };
		}
		if (!input.template) throw new HttpError(422, 'needs_template');
		const { usable, reason, quality, status, ...template } = await meta.templateOr422(account.id, input.template.id);
		const { fill, media } = input.template;
		if (!isFilled(template, valuesFor(fill), media)) throw new HttpError(422, 'template_values');
		// Shown in lists and previews, where the person's own values are not known.
		const shown = Object.fromEntries(Object.entries(fill).map(([key, x]) => [key, x.kind === 'name' ? '{name}' : x.kind === 'column' ? `{${x.column}}` : x.text]));
		return { body: textOf(template, shown), meta: { template, fill, media } };
	}
	const settingsOf = (input, content) => [input.name, content.body, input.gapSecs, input.dailyLimit, input.startHour, input.endHour, input.days, content.meta && JSON.stringify(content.meta)];

	const routes = [
		['GET', 'campaigns', async ({ user }) => {
			const usable = await usableAccounts(user);
			const [campaigns, templates] = await Promise.all([
				q(
					`SELECT c.id, c.account_id, c.name, c.body, c.mode, c.status, c.gap_secs, c.daily_limit, c.start_hour, c.end_hour, c.days, c.created_at, c.last_error, a.label AS account,
					   CASE WHEN c.meta IS NOT NULL THEN jsonb_build_object('id', c.meta->'template'->'id', 'fill', c.meta->'fill', 'media', c.meta->'media') END AS template, k.* FROM wa_campaigns c JOIN whatsapp_accounts a ON a.id = c.account_id
					 CROSS JOIN LATERAL (SELECT ${COUNTS} FROM wa_campaign_contacts ct WHERE ct.campaign_id = c.id) k WHERE c.account_id = ANY($1) ORDER BY c.created_at DESC`,
					[usable.map(a => a.id)],
				),
				listTemplates(),
			]);
			// Why a running one is waiting, so the list can say it.
			for (const c of campaigns) c.hold = c.status === 'running' ? await holdOf(c) : null;
			return { accounts: usable.map(accountView), campaigns, templates };
		}],
		['GET', 'campaigns/chats', async ({ user, url }) => {
			const accountId = id.parse(url.searchParams.get('account'));
			return { chats: await listChats(user, await assertAccess(user, accountId)) };
		}],
		// The page counts good, repeated and wrong numbers before anything is saved.
		['POST', 'campaigns/check', async ({ user, body }) => {
			const input = z.object({ accountId: id, phones: z.array(z.string().max(40)).max(20000) }).parse(body);
			const { account } = await assertAccess(user, input.accountId);
			return { phones: input.phones.map(normalize(account)) };
		}],
		['POST', 'campaigns/test-message', async ({ user, body }) => {
			const input = z.object({ accountId: id, phone: z.string().max(40), ...words }).parse(body);
			const { account } = await assertAccess(user, input.accountId);
			const phone = normalize(account)(input.phone);
			if (!phone) throw new HttpError(422, 'bad_number');
			if (!connected(account.id)) throw new HttpError(409, 'wa_not_connected');
			if (await one('SELECT 1 FROM agent_do_not_call WHERE phone = $1', [phone])) throw new HttpError(409, 'do_not_call');
			const content = await contentOf(account, input);
			const chat = await chatFor(user, account.id, { id: null, phone });
			if (content.meta) await meta.sendTemplate(user, chat.id, { template: content.meta.template, values: valuesFor(content.meta.fill), media: content.meta.media });
			else await sync.sendText(user, chat.id, render(input.body));
			return { ok: true };
		}],
		['POST', 'campaigns', async ({ user, body }) => {
			const input = createSchema.parse(body);
			const found = await assertAccess(user, input.accountId);
			const content = await contentOf(found.account, input);
			const seen = new Map();
			let invalid = 0;
			let repeated = 0;
			const add = contact => (seen.has(contact.target) ? (repeated += 1) : seen.set(contact.target, contact));
			if (input.chats.length) {
				for (const chat of await listChats(user, found, input.chats)) add({ target: chat.phone || `chat:${chat.id}`, phone: chat.phone, chat: chat.id, name: chat.name });
			}
			const toPhone = normalize(found.account);
			for (const row of input.numbers) {
				const phone = toPhone(row.phone);
				if (phone) add({ target: phone, phone, chat: null, name: row.name.trim(), vars: row.vars });
				else invalid += 1;
			}
			const list = [...seen.values()];
			if (!list.length) throw new HttpError(422, 'nobody');
			if (list.length > MAX_CONTACTS) throw new HttpError(422, 'too_many_contacts');
			const campaignId = await tx(async run => {
				const [campaign] = await run(
					`INSERT INTO wa_campaigns (name, body, gap_secs, daily_limit, start_hour, end_hour, days, meta, mode, account_id, created_by)
					 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
					[...settingsOf(input, content), input.mode, input.accountId, user.id],
				);
				await run(
					`INSERT INTO wa_campaign_contacts (campaign_id, target, phone, conversation_id, name, vars, created_at)
					 SELECT $1, t.target, t.phone, t.chat, t.name, t.vars::jsonb, now() + t.n * interval '1 microsecond'
					 FROM unnest($2::text[], $3::text[], $4::uuid[], $5::text[], $6::text[]) WITH ORDINALITY AS t(target, phone, chat, name, vars, n)`,
					[campaign.id, list.map(c => c.target), list.map(c => c.phone), list.map(c => c.chat), list.map(c => c.name || null), list.map(c => (content.meta && c.vars ? JSON.stringify(c.vars) : null))],
				);
				return campaign.id;
			});
			return { id: campaignId, added: list.length, invalid, repeated };
		}],
		['GET', `campaigns/${uuid}`, async ({ user, params: [campaignId], url }) => {
			const { campaign, account } = await campaignOr404(user, campaignId);
			const stage = url.searchParams.get('stage') || null;
			const search = (url.searchParams.get('q') || '').trim() || null;
			const page = Math.max(0, Number(url.searchParams.get('page')) || 0);
			const digits = search ? search.replace(/\D/g, '').replace(/^0+/, '') : '';
			const where = `ct.campaign_id = $1 AND ($2::text IS NULL OR ($2 = 'waiting' AND ct.status <> 'done') OR ($2 <> 'waiting' AND ct.status = 'done' AND ${STAGE} = $2))
				AND ($3::text IS NULL OR ct.name ILIKE '%' || $3 || '%' OR ($4 <> '' AND ct.phone LIKE '%' || $4 || '%'))`;
			const args = [campaignId, stage, search, digits];
			const order = 'ct.claimed_at IS NULL, ct.claimed_at DESC, ct.created_at, ct.id';
			const [counts, stages, people, matching, trace, hold, templates, columns] = await Promise.all([
				one(`SELECT ${COUNTS} FROM wa_campaign_contacts ct WHERE ct.campaign_id = $1`, [campaignId]),
				q(`SELECT ${STAGE} AS stage, count(*)::int AS n FROM wa_campaign_contacts ct WHERE ct.campaign_id = $1 AND ct.status = 'done' GROUP BY 1 ORDER BY n DESC`, [campaignId]),
				q(
					`SELECT ct.id, ct.phone, ct.name, ct.status, ct.conversation_id, ct.attempts, ct.next_attempt_at, ct.sent_at, ct.error, ${STAGE} AS stage
					 FROM wa_campaign_contacts ct WHERE ${where} ORDER BY ${order} LIMIT ${PAGE} OFFSET ${page * PAGE}`,
					args,
				),
				one(`SELECT count(*)::int AS n FROM wa_campaign_contacts ct WHERE ${where}`, args),
				q(
					`SELECT status, stage FROM (SELECT ct.status, ${STAGE} AS stage, row_number() OVER (ORDER BY ct.claimed_at NULLS LAST, ct.created_at, ct.id) AS n, count(*) OVER () AS total
					 FROM wa_campaign_contacts ct WHERE ct.campaign_id = $1) x WHERE (n - 1) % GREATEST(1, ceil(total / ${TRACE}.0)::int) = 0 ORDER BY n`,
					[campaignId],
				),
				campaign.status === 'running' ? holdOf(campaign) : null,
				listTemplates(),
				campaign.meta ? q('SELECT DISTINCT jsonb_object_keys(vars) AS name FROM wa_campaign_contacts WHERE campaign_id = $1 AND vars IS NOT NULL', [campaignId]) : [],
			]);
			return {
				campaign: { ...campaign, columns: columns.map(c => c.name) }, account: accountView(account), counts, stages, contacts: people, found: matching.n, pageSize: PAGE,
				trace, traceStep: Math.max(1, Math.ceil(counts.total / TRACE)), hold, templates,
			};
		}],
		['PUT', `campaigns/${uuid}`, async ({ user, params: [campaignId], body }) => {
			const { account } = await campaignOr404(user, campaignId);
			const input = editSchema.parse(body);
			const content = await contentOf(account, input);
			const saved = await one(
				`UPDATE wa_campaigns SET name = $2, body = $3, gap_secs = $4, daily_limit = $5, start_hour = $6, end_hour = $7, days = $8, meta = $9
				 WHERE id = $1 AND status IN ('draft', 'paused') RETURNING id`,
				[campaignId, ...settingsOf(input, content)],
			);
			if (!saved) throw new HttpError(409, 'pause_first');
			return { ok: true };
		}],
		['PATCH', `campaigns/${uuid}`, async ({ user, params: [campaignId], body }) => {
			const { action } = z.object({ action: z.enum(['start', 'pause']) }).parse(body);
			const { campaign, account } = await campaignOr404(user, campaignId);
			if (action === 'pause') {
				await q(`UPDATE wa_campaigns SET status = 'paused' WHERE id = $1 AND status = 'running'`, [campaignId]);
				return { ok: true };
			}
			if (campaign.status === 'done') throw new HttpError(409, 'finished');
			if (campaign.mode === 'live' && !connected(campaign.account_id)) throw new HttpError(409, 'wa_not_connected');
			if (campaign.mode === 'live' && account.providerName === 'meta' && !campaign.meta) throw new HttpError(422, 'needs_template');
			await q(`UPDATE wa_campaigns SET status = 'running', last_error = NULL, started_by = $2 WHERE id = $1`, [campaignId, user.id]);
			return { ok: true };
		}],
		['DELETE', `campaigns/${uuid}`, async ({ user, params: [campaignId] }) => {
			await campaignOr404(user, campaignId);
			const gone = await one(
				`DELETE FROM wa_campaigns c WHERE id = $1 AND status <> 'running' AND NOT EXISTS (SELECT 1 FROM wa_campaign_contacts WHERE campaign_id = c.id AND status = 'sending') RETURNING id`,
				[campaignId],
			);
			if (!gone) throw new HttpError(409, 'still_running');
			return { ok: true };
		}],
		['GET', `campaigns/${uuid}/export`, async ({ user, params: [campaignId], url }) => {
			await campaignOr404(user, campaignId);
			const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
			const rows = await q(`SELECT ct.*, ${STAGE} AS stage FROM wa_campaign_contacts ct WHERE ct.campaign_id = $1 ORDER BY ct.created_at, ct.id`, [campaignId]);
			const time = d => (d ? new Date(d.getTime() + 3 * 3600000).toISOString().slice(0, 16).replace('T', ' ') : '');
			const head = lang === 'ar' ? ['الرقم', 'الاسم', 'النتيجة', 'أُرسلت', 'قُرئت', 'رد'] : ['Phone', 'Name', 'Result', 'Sent', 'Read', 'Replied'];
			// A space keeps the plus sign without Excel reading a formula.
			const lines = rows.map(r => [r.phone, r.name, LABELS[lang][r.status === 'done' ? r.stage : 'waiting'], time(r.sent_at), time(r.read_at), time(r.replied_at)]);
			return new Response(`\ufeff${[head, ...lines].map(line => line.map(csvCell).join(',')).join('\r\n')}`, {
				headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="whatsapp-campaign-${campaignId.slice(0, 8)}.csv"` },
			});
		}],

		...whatsappReport({ q, stageSql: STAGE, labels: LABELS, accountsOf: usableAccounts }),

		['POST', 'templates', async ({ user, body }) => {
			const input = templateSchema.parse(body);
			return one('INSERT INTO wa_templates (name, body, created_by) VALUES ($1, $2, $3) RETURNING id, name, body', [input.name, input.body, user.id]);
		}],
		['PUT', `templates/${uuid}`, async ({ params: [templateId], body }) => {
			const input = templateSchema.parse(body);
			const saved = await one('UPDATE wa_templates SET name = $2, body = $3, updated_at = now() WHERE id = $1 RETURNING id, name, body', [templateId, input.name, input.body]);
			if (!saved) throw notFound();
			return saved;
		}],
		['DELETE', `templates/${uuid}`, async ({ params: [templateId] }) => {
			await q('DELETE FROM wa_templates WHERE id = $1', [templateId]);
			return { ok: true };
		}],
	].map(([method, path, handler]) => ({ method, pattern: new RegExp(`^${path}$`), handler }));

	/** Answers /api/v1/joe13/<path>, in the same shape as the dashboard's own API (/api/agent). */
	async function handle(request, url, user) {
		const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
		try {
			const path = url.pathname.replace(/^\/api\/v1\/joe13\//, '').replace(/\/+$/, '');
			const route = routes.find(r => r.method === request.method && r.pattern.test(path));
			if (!route) throw notFound();
			if (request.method !== 'GET' && request.headers.get('sec-fetch-site') === 'cross-site') throw new HttpError(403, 'forbidden');
			if (!user) throw new HttpError(401, 'unauthorized');
			if (!access.isEligibleStaff(user) || user.role === 'coach') throw new HttpError(403, 'no_access'); // employees only answer chats
			let body = null;
			if (request.method !== 'GET') {
				const raw = await request.text();
				try {
					body = raw ? JSON.parse(raw) : null;
				} catch {
					throw new HttpError(400, 'bad_json');
				}
			}
			const result = await route.handler({ user, url, body, params: route.pattern.exec(path).slice(1) });
			return result instanceof Response ? result : json(result);
		} catch (error) {
			if (error instanceof HttpError) return json({ error: error.message, detail: error.detail }, error.status);
			if (error instanceof z.ZodError) return json({ error: 'invalid_input', detail: error.issues.map(i => i.path.join('.')) }, 422);
			// So7baFit's own errors, from the test message.
			if (error?.getStatus) return json({ error: error.getResponse?.()?.code === 'NOT_ON_WHATSAPP' ? 'not_on_whatsapp' : 'whatsapp', detail: error.message }, error.getStatus());
			logger.error(`Request failed: ${error?.message || error}`, error?.stack);
			return json({ error: 'server_error' }, 500);
		}
	}

	let timer = null;
	let unsubscribe = null;
	return {
		handle,
		tick,
		async start() {
			await tx(async run => {
				await run('SELECT pg_advisory_xact_lock(130013)'); // the lock lib/agent/db.js takes for its tables
				await run(SCHEMA);
			});
			unsubscribe = sync.onInboundMessagePersisted(onReply);
			timer = setInterval(tick, TICK_MS);
			timer.unref();
		},
		stop() {
			clearInterval(timer);
			unsubscribe?.();
		},
	};
}
