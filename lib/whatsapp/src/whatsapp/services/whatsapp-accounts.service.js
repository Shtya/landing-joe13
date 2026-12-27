// Converted from So7baFit backend/src/whatsapp/services/whatsapp-accounts.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { ForbiddenException, Injectable } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { promises as fs } from 'fs';
import * as path from 'path';
import { In, Repository } from 'typeorm';
import { User, UserRole } from '../../../entities/global.entity.js';
import { WhatsAppAccount, WhatsAppAccountAccess, WhatsAppAuditLog, WhatsAppAccountStatus, WhatsAppConnectionLog, WhatsAppContact, WhatsAppConversation, WhatsAppGroup, WhatsAppStatus, WhatsAppStatusHistory, } from '../entities/whatsapp.entity.js';
import { forceReleaseWppBrowserProfile } from '../utils/whatsapp-browser-profile.js';
import { getWhatsAppPrivacySettings, mergeWhatsAppPrivacySettings, } from '../utils/whatsapp-privacy.js';
import { WhatsAppAccessService } from './whatsapp-access.service.js';
import { shareWithTeam } from '../../../joe13/team.js';
import { WhatsAppAuditService } from './whatsapp-audit.service.js';
import { WhatsAppProviderManagerService } from './whatsapp-provider-manager.service.js';
export function resolveWhatsAppSyncPhase(account) {
    const status = String(account?.status || '');
    if (status === 'error')
        return 'error';
    if (status === 'connecting' || status === 'qr_pending')
        return 'connecting';
    if (status !== 'connected')
        return 'disconnected';
    // JOE13: an official number (Meta) has no old chats to fetch.
    if (!account.initialHydratedAt && account.providerName !== 'meta')
        return 'hydrating';
    return 'ready';
}
const whatsappMediaRoot = () => path.resolve(process.env.WHATSAPP_MEDIA_ROOT ||
    path.join(process.cwd(), 'storage', 'whatsapp-media'));
async function removeAccountMedia(accountId) {
    const root = whatsappMediaRoot();
    await Promise.all([
        fs.rm(path.join(root, accountId), { recursive: true, force: true }),
        fs.rm(path.join(root, 'outgoing', accountId), { recursive: true, force: true }),
        fs.rm(path.join(root, 'statuses', accountId), { recursive: true, force: true }),
        fs.rm(path.join(process.cwd(), 'uploads', 'whatsapp-media', accountId), {
            recursive: true,
            force: true,
        }),
    ]);
}
export class WhatsAppAccountsService {
    constructor(accountRepo, accessRepo, userRepo, accessService, audit, providers) {
        this.accountRepo = accountRepo;
        this.accessRepo = accessRepo;
        this.userRepo = userRepo;
        this.accessService = accessService;
        this.audit = audit;
        this.providers = providers;
    }
    async list(user) {
        const accounts = await this.accessService.listAccessibleAccounts(user);
        const stats = await this.chatStats(accounts.map(account => account.id));
        const items = [];
        for (const account of accounts) {
            try {
                const access = await this.accessService.getAccountAccess(user, account.id);
                const liveState = String(this.providers.getProviderState(account.id) || '').toLowerCase();
                const dbStatus = String(account.status || '').toLowerCase();
                // Prefer live provider when the process has an in-memory session.
                const status = liveState && liveState !== 'disconnected'
                    ? liveState
                    : dbStatus || 'disconnected';
                items.push({
                    id: account.id,
                    label: account.label,
                    ownerAdminId: account.ownerAdminId,
                    phoneNumber: account.phoneNumber,
                    connectionMethod: account.providerCapabilities?.connectionMethod === 'pairing_code'
                        ? 'pairing_code'
                        : account.providerCapabilities?.connectionMethod === 'qr'
                            ? 'qr'
                            : null,
                    providerName: account.providerName,
                    status,
                    dbStatus,
                    liveStatus: liveState || null,
                    syncPhase: resolveWhatsAppSyncPhase({
                        ...account,
                        status: status,
                    }),
                    initialHydratedAt: account.initialHydratedAt || null,
                    lastHistorySyncAt: account.lastHistorySyncAt || null,
                    lastConnectedAt: account.lastConnectedAt,
                    lastError: account.lastError,
                    providerCapabilities: account.providerCapabilities || {},
                    privacySettings: getWhatsAppPrivacySettings(account),
                    // Whole-account numbers are for people who see the whole account.
                    stats: this.accessService.canSeeAllConversations(user, { account, ...access })
                        ? stats.get(account.id) || { chats: 0, unread: 0, lastMessageAt: null }
                        : null,
                    created_at: account.created_at,
                    updated_at: account.updated_at,
                    currentAccess: {
                        canView: Boolean(access.canView),
                        canUse: Boolean(access.canUse),
                        canManage: Boolean(access.canManage),
                        canAssign: Boolean(access.canAssign),
                        canTransfer: Boolean(access.canTransfer),
                        notificationsEnabled: typeof access.notificationsEnabled ===
                            'boolean'
                            ? access.notificationsEnabled
                            : true,
                    },
                });
            }
            catch {
                // Skip stale access rows / accounts that are no longer readable.
            }
        }
        return items;
    }
    /** Chats, unread messages and the latest message per account, in one query. */
    async chatStats(accountIds) {
        const result = new Map();
        if (!accountIds.length)
            return result;
        try {
            const rows = await this.accountRepo.query(`SELECT c.account_id AS "accountId",
					        COUNT(*)::int AS chats,
					        COALESCE(SUM(GREATEST(c.unread_count, 0)), 0)::int AS unread,
					        MAX(c.last_message_at) AS "lastMessageAt"
					   FROM whatsapp_conversations c
					  WHERE c.account_id = ANY($1::uuid[])
					    AND c.deleted_at IS NULL
					    AND LOWER(c.provider_chat_id) NOT LIKE '%@broadcast%'
					    AND LOWER(c.provider_chat_id) NOT LIKE '%status@%'
					  GROUP BY c.account_id`, [accountIds]);
            for (const row of rows) {
                result.set(String(row.accountId), {
                    chats: Number(row.chats) || 0,
                    unread: Number(row.unread) || 0,
                    lastMessageAt: row.lastMessageAt ? new Date(row.lastMessageAt).toISOString() : null,
                });
            }
        }
        catch {
            /* stats are optional on the accounts page */
        }
        return result;
    }
    async create(user, input) {
        const account = await this.accountRepo.manager.transaction(async (manager) => {
            const created = await manager.save(WhatsAppAccount, manager.create(WhatsAppAccount, {
                label: input.label.trim(),
                ownerAdminId: user.id,
                providerName: input.providerName ||
                    process.env.WHATSAPP_PROVIDER ||
                    'baileys',
                status: WhatsAppAccountStatus.DISCONNECTED,
                providerCapabilities: mergeWhatsAppPrivacySettings({ providerCapabilities: {} }, {
                    hideStatusViewReceipts: true,
                    readReceiptMode: 'on_reply',
                }),
            }));
            await manager.save(WhatsAppAccountAccess, manager.create(WhatsAppAccountAccess, {
                accountId: created.id,
                userId: user.id,
                canView: true,
                canUse: true,
                canManage: true,
                canAssign: true,
                canTransfer: true,
            }));
            await shareWithTeam((sql, params) => manager.query(sql, params), created.id, user.id);
            return created;
        });
        await this.audit.write({
            actorUserId: user.id,
            accountId: account.id,
            action: 'whatsapp.account.created',
            targetType: 'WhatsAppAccount',
            targetId: account.id,
        });
        return account;
    }
    async remove(user, accountId) {
        const account = await this.accessService.assertAccountPermission(user, accountId, 'canManage');
        // Kill live provider, wipe disk sessions, drop Redis locks BEFORE deleting DB rows.
        await this.providers.destroySession(accountId, account.providerName || 'baileys');
        await removeAccountMedia(accountId);
        await this.accountRepo.manager.transaction(async (manager) => {
            await manager.delete(WhatsAppAuditLog, { accountId });
            await manager.delete(WhatsAppConnectionLog, { accountId });
            await manager.delete(WhatsAppConversation, { accountId });
            await manager.delete(WhatsAppContact, { accountId });
            await manager.delete(WhatsAppGroup, { accountId });
            await manager.delete(WhatsAppStatus, { accountId });
            await manager.delete(WhatsAppStatusHistory, { accountId });
            await manager.delete(WhatsAppAccountAccess, { accountId });
            await manager.delete(WhatsAppAccount, { id: accountId });
        });
        this.accessService.invalidateAccount(accountId);
        await this.audit.write({
            actorUserId: user.id,
            accountId: null,
            action: 'whatsapp.account.deleted',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
            metadata: { label: account.label },
        });
        return { ok: true };
    }
    async resetData(user, accountId) {
        const account = await this.accessService.assertAccountPermission(user, accountId, 'canManage');
        const provider = this.providers.getProvider(accountId);
        let canResyncNow = false;
        if (provider?.getState() === 'connected') {
            try {
                const chats = await provider.getChats(500);
                canResyncNow = Array.isArray(chats) && chats.length > 0;
            }
            catch {
                canResyncNow = false;
            }
        }
        // When the browser/session is broken (common in production after a crash),
        // close Chromium + clear SingletonLock first. Keep WhatsApp link tokens.
        if (!canResyncNow) {
            await this.providers.disconnect(accountId, false).catch(() => undefined);
            await forceReleaseWppBrowserProfile(accountId).catch(() => undefined);
        }
        await removeAccountMedia(accountId);
        await this.accountRepo.manager.transaction(async (manager) => {
            // Preserve the account, provider session and staff access; purge synchronized data only.
            await manager.delete(WhatsAppAuditLog, { accountId });
            await manager.delete(WhatsAppConversation, { accountId });
            await manager.delete(WhatsAppContact, { accountId });
            await manager.delete(WhatsAppGroup, { accountId });
            await manager.delete(WhatsAppStatus, { accountId });
            await manager.delete(WhatsAppStatusHistory, { accountId });
            await manager.delete(WhatsAppConnectionLog, { accountId });
            await manager.update(WhatsAppAccount, accountId, {
                lastError: null,
                initialHydratedAt: null,
                lastHistorySyncAt: null,
            });
        });
        await this.audit.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.account.data_reset',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
        });
        if (canResyncNow) {
            return {
                ok: true,
                status: account.status,
                readyToSync: true,
            };
        }
        try {
            const reconnected = await this.providers.connect(accountId);
            const ready = await this.providers.waitUntilConnected(accountId, 45_000);
            return {
                ok: true,
                status: reconnected.getState(),
                readyToSync: Boolean(ready),
            };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                ok: true,
                status: 'error',
                readyToSync: false,
                reconnectError: message,
            };
        }
    }
    async getAccess(user, accountId) {
        await this.accessService.assertAccountPermission(user, accountId, 'canManage');
        return this.accessRepo.find({
            where: { accountId },
            relations: ['user'],
            order: { created_at: 'ASC' },
        });
    }
    /** Staff who can appear in the Assign menu, with account permission flags. */
    async listAssignableStaff(user, accountId) {
        const access = await this.accessService.getAccountAccess(user, accountId);
        if (!access.canAssign && !access.canManage) {
            throw new ForbiddenException('WhatsApp account permission denied: canAssign');
        }
        const account = access.account;
        if (!account)
            return [];
        const [eligible, rows] = await Promise.all([
            this.listEligibleStaff(user),
            this.accessRepo.find({
                where: { accountId },
                relations: ['user'],
                order: { created_at: 'ASC' },
            }),
        ]);
        const accessByUser = new Map(rows.map((row) => [row.userId, row]));
        const byId = new Map();
        const pushPerson = (person, row) => {
            if (!person?.id || byId.has(person.id))
                return;
            const isOwner = person.id === account.ownerAdminId;
            const canView = isOwner || Boolean(row?.canView);
            const canUse = isOwner || Boolean(row?.canUse);
            byId.set(person.id, {
                id: person.id,
                name: person.name || person.email || 'Staff',
                email: person.email,
                role: person.role,
                avatarUrl: person.avatarUrl || null,
                isOwner,
                canView,
                canUse,
                canManage: isOwner || Boolean(row?.canManage),
                canAssign: isOwner || Boolean(row?.canAssign),
                canTransfer: isOwner || Boolean(row?.canTransfer),
                suspended: person.status === 'suspended',
                assignable: canView && canUse && person.status !== 'suspended',
            });
        };
        for (const person of eligible) {
            pushPerson({
                id: person.id,
                name: person.name,
                email: person.email,
                role: person.role,
                status: person.status,
                avatarUrl: null,
            }, accessByUser.get(person.id) || null);
        }
        for (const row of rows) {
            if (row.user) {
                pushPerson({
                    id: row.user.id,
                    name: row.user.name,
                    email: row.user.email,
                    role: row.user.role,
                    status: row.user.status,
                    avatarUrl: row.user.avatarUrl || null,
                }, row);
            }
        }
        // Access rows whose user relation did not load (soft-delete / missing join).
        const missingAccessIds = rows
            .map((row) => row.userId)
            .filter((id) => id && !byId.has(id));
        const mustLoadIds = [
            ...new Set([
                user.id,
                account.ownerAdminId,
                ...missingAccessIds,
            ].filter(Boolean)),
        ].filter((id) => !byId.has(id));
        if (mustLoadIds.length) {
            const extras = await this.userRepo.find({
                where: { id: In(mustLoadIds) },
                select: ['id', 'name', 'email', 'role', 'status'],
            });
            for (const person of extras) {
                pushPerson(person, accessByUser.get(person.id) || null);
            }
        }
        return [...byId.values()].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    async replaceAccess(user, accountId, access) {
        const result = await this.accessService.replaceAccountAccess(user, accountId, access);
        await this.audit.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.account.access_updated',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
            metadata: { userIds: access.map(item => item.userId) },
        });
        return result;
    }
    async getPrivacySettings(user, accountId) {
        const account = await this.accessService.assertAccountPermission(user, accountId, 'canManage');
        return getWhatsAppPrivacySettings(account);
    }
    async updatePrivacySettings(user, accountId, settings) {
        const account = await this.accessService.assertAccountPermission(user, accountId, 'canManage');
        account.providerCapabilities = mergeWhatsAppPrivacySettings(account, settings);
        await this.accountRepo.save(account);
        this.accessService.invalidateAccount(accountId);
        await this.audit.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.account.privacy_updated',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
            metadata: settings,
        });
        return getWhatsAppPrivacySettings(account);
    }
    async getNotificationPreferences(user, accountId) {
        return this.accessService.getNotificationPreferences(user, accountId);
    }
    async updateNotificationPreferences(user, accountId, settings) {
        const saved = await this.accessService.updateNotificationPreferences(user, accountId, settings);
        await this.audit.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.account.notification_preferences_updated',
            targetType: 'WhatsAppAccountAccess',
            targetId: accountId,
            metadata: saved,
        });
        return saved;
    }
    async listEligibleStaff(user) {
        const roles = [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN];
        if (user.role === UserRole.SUPER_ADMIN) {
            return this.userRepo.find({
                where: { role: In(roles) },
                select: ['id', 'name', 'email', 'role', 'status'],
                order: { name: 'ASC' },
            });
        }
        const where = [
            { id: user.id, role: In(roles) },
            { adminId: user.id, role: In(roles) },
            { coachId: user.id, role: In(roles) },
        ];
        if (user.adminId) {
            where.push({ adminId: user.adminId, role: In(roles) });
            where.push({ id: user.adminId, role: In(roles) });
        }
        const rows = await this.userRepo.find({
            where: where,
            select: ['id', 'name', 'email', 'role', 'status'],
            order: { name: 'ASC' },
        });
        const byId = new Map(rows.map((row) => [row.id, row]));
        return [...byId.values()].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
}
/* Converted from the Nest decorators of WhatsAppAccountsService; read by lib/whatsapp/runtime. */
WhatsAppAccountsService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppAccount), name: "accountRepo" },
        { repo: () => (WhatsAppAccountAccess), name: "accessRepo" },
        { repo: () => (User), name: "userRepo" },
        { type: () => (WhatsAppAccessService), name: "accessService" },
        { type: () => (WhatsAppAuditService), name: "audit" },
        { type: () => (WhatsAppProviderManagerService), name: "providers" },
    ],
};
