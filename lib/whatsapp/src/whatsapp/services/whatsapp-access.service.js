// Converted from So7baFit backend/src/whatsapp/services/whatsapp-access.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { ForbiddenException, Injectable, NotFoundException } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { assigneeUnreadSql } from '../utils/whatsapp-assignee-unread.js';
import { In, Repository } from 'typeorm';
import { User, UserRole } from '../../../entities/global.entity.js';
import { WhatsAppAccount, WhatsAppAccountAccess, WhatsAppConversation, } from '../entities/whatsapp.entity.js';
import { getWhatsAppNotificationPreferences, userAllowsWhatsAppNotifications, } from '../utils/whatsapp-notification-preferences.js';
const ACCESS_CACHE_TTL_MS = 10_000;
const ACCESS_CACHE_MAX = 2000;
function cloneRow(row) {
    return row ? Object.assign(Object.create(Object.getPrototypeOf(row)), row) : null;
}
export class WhatsAppAccessService {
    constructor(accountRepo, accessRepo, userRepo, conversationRepo) {
        this.accountRepo = accountRepo;
        this.accessRepo = accessRepo;
        this.userRepo = userRepo;
        this.conversationRepo = conversationRepo;
        /**
         * Every REST call, socket watch and unread poll resolves the same account + access
         * rows. They are cached briefly and handed out as copies so a caller mutating its
         * result cannot leak into the cache. `canManage` checks always read fresh rows,
         * because those callers may `save()` the account they get back.
         */
        this.accountCache = new Map();
        this.accessCache = new Map();
    }
    isEligibleStaff(user) {
        return (user?.role === UserRole.ADMIN ||
            user?.role === UserRole.COACH ||
            user?.role === UserRole.SUPER_ADMIN);
    }
    fullAccess(account, access) {
        return {
            account,
            canView: true,
            canUse: true,
            canManage: true,
            canAssign: true,
            canTransfer: true,
            notificationsEnabled: typeof access?.notificationsEnabled === 'boolean'
                ? access.notificationsEnabled
                : true,
        };
    }
    canSeeAllConversations(user, access) {
        return (access.account.ownerAdminId === user.id ||
            Boolean(access.canManage) ||
            Boolean(access.canAssign));
    }
    /** Drops cached account + access rows after any write that changes them. */
    invalidateAccount(accountId) {
        this.accountCache.delete(accountId);
        const prefix = `${accountId}:`;
        for (const key of this.accessCache.keys()) {
            if (key.startsWith(prefix))
                this.accessCache.delete(key);
        }
    }
    /** Short-lived read-only snapshot for hot paths that only need stable account fields. */
    async getAccountSnapshot(accountId) {
        return cloneRow(await this.loadAccount(accountId, false));
    }
    remember(cache, key, row) {
        cache.delete(key);
        cache.set(key, { row, at: Date.now() });
        while (cache.size > ACCESS_CACHE_MAX) {
            cache.delete(cache.keys().next().value);
        }
    }
    async loadAccount(accountId, fresh) {
        const cached = this.accountCache.get(accountId);
        if (!fresh && cached && Date.now() - cached.at < ACCESS_CACHE_TTL_MS)
            return cached.row;
        const account = await this.accountRepo.findOne({ where: { id: accountId } });
        if (account)
            this.remember(this.accountCache, accountId, account);
        else
            this.accountCache.delete(accountId);
        return account;
    }
    async loadAccess(accountId, userId, fresh) {
        const key = `${accountId}:${userId}`;
        const cached = this.accessCache.get(key);
        if (!fresh && cached && Date.now() - cached.at < ACCESS_CACHE_TTL_MS)
            return cached.row;
        const access = await this.accessRepo.findOne({ where: { accountId, userId } });
        this.remember(this.accessCache, key, access || null);
        return access || null;
    }
    async getAccountAccess(user, accountId, options = {}) {
        if (!user?.id)
            throw new ForbiddenException('WhatsApp user is not authenticated');
        const fresh = Boolean(options.fresh);
        const account = cloneRow(await this.loadAccount(accountId, fresh));
        if (!account)
            throw new NotFoundException('WhatsApp account not found');
        if (account.ownerAdminId === user.id) {
            const ownerAccess = cloneRow(await this.loadAccess(accountId, user.id, fresh));
            return this.fullAccess(account, ownerAccess);
        }
        if (!this.isEligibleStaff(user)) {
            throw new ForbiddenException('WhatsApp account access denied');
        }
        const access = cloneRow(await this.loadAccess(accountId, user.id, fresh));
        if (!access?.canView)
            throw new ForbiddenException('WhatsApp account access denied');
        return { account, ...access };
    }
    async listAccessibleAccounts(user) {
        return (await this.loadAccessibleAccounts(user)).accounts;
    }
    async loadAccessibleAccounts(user) {
        if (!this.isEligibleStaff(user))
            return { accounts: [], accessByAccountId: new Map() };
        const [owned, rows] = await Promise.all([
            this.accountRepo.find({
                where: { ownerAdminId: user.id },
                order: { created_at: 'DESC' },
            }),
            this.accessRepo.find({
                where: { userId: user.id, canView: true },
                relations: ['account'],
                order: { created_at: 'ASC' },
            }),
        ]);
        const byId = new Map();
        const accessByAccountId = new Map();
        for (const account of owned)
            byId.set(account.id, account);
        for (const row of rows) {
            if (!row.account)
                continue;
            byId.set(row.account.id, row.account);
            accessByAccountId.set(row.account.id, row);
        }
        const accounts = [...byId.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        return { accounts, accessByAccountId };
    }
    /**
     * Sum of unread messages across conversations the user can see, in one query.
     * Visibility per account follows `canSeeAllConversations`: everything on accounts
     * the user owns / manages / assigns, only their assigned chats elsewhere.
     */
    async getUnreadTotal(user) {
        const { accounts, accessByAccountId } = await this.loadAccessibleAccounts(user);
        if (!accounts.length) {
            return { totalUnread: 0, unreadConversations: 0 };
        }
        const seeAllIds = [];
        const assignedOnlyIds = [];
        for (const account of accounts) {
            const access = accessByAccountId.get(account.id);
            const canSeeAll = this.canSeeAllConversations(user, {
                account,
                canManage: account.ownerAdminId === user.id || Boolean(access?.canManage),
                canAssign: account.ownerAdminId === user.id || Boolean(access?.canAssign),
            });
            (canSeeAll ? seeAllIds : assignedOnlyIds).push(account.id);
        }
        const visibility = [];
        if (seeAllIds.length)
            visibility.push('conversation.accountId IN (:...seeAllIds)');
        if (assignedOnlyIds.length) {
            visibility.push('(conversation.accountId IN (:...assignedOnlyIds) AND conversation.assignedUserId = :userId)');
        }
        // Assigned-only staff count their own unread; the account's count is the owner's.
        const unreadExpr = !assignedOnlyIds.length
            ? 'conversation.unreadCount'
            : !seeAllIds.length
                ? assigneeUnreadSql('conversation', 'userId')
                : `(CASE WHEN conversation.accountId IN (:...seeAllIds) THEN conversation.unreadCount ELSE ${assigneeUnreadSql('conversation', 'userId')} END)`;
        const row = await this.conversationRepo
            .createQueryBuilder('conversation')
            .select(`COALESCE(SUM(${unreadExpr}), 0)`, 'totalUnread')
            .addSelect(`COUNT(*) FILTER (WHERE ${unreadExpr} > 0)`, 'unreadConversations')
            .where(`(${visibility.join(' OR ')})`, { seeAllIds, assignedOnlyIds, userId: user.id })
            .andWhere('LOWER(conversation.providerChatId) NOT LIKE :broadcast', {
            broadcast: '%@broadcast%',
        })
            .andWhere('LOWER(conversation.providerChatId) NOT LIKE :status', {
            status: '%status@%',
        })
            .getRawOne();
        return {
            totalUnread: Number(row?.totalUnread) || 0,
            unreadConversations: Number(row?.unreadConversations) || 0,
        };
    }
    async assertAccountPermission(user, accountId, permission = 'canView') {
        const { account, ...access } = await this.getAccountAccess(user, accountId, {
            fresh: permission === 'canManage',
        });
        if (!access?.[permission]) {
            throw new ForbiddenException(`WhatsApp account permission denied: ${permission}`);
        }
        return account;
    }
    /**
     * Account-wide features (stories) are for people who see the whole account: the owner, or
     * staff who manage or assign it. Staff limited to their assigned chats get those chats only.
     */
    async assertWholeAccountAccess(user, accountId, permission = 'canView') {
        const { account, ...access } = await this.getAccountAccess(user, accountId, {
            fresh: permission === 'canManage',
        });
        if (!access?.[permission]) {
            throw new ForbiddenException(`WhatsApp account permission denied: ${permission}`);
        }
        if (!this.canSeeAllConversations(user, { account, ...access })) {
            throw new ForbiddenException('Only people who see the whole WhatsApp account can open this');
        }
        return account;
    }
    async assertConversationVisible(user, conversationId) {
        const conversation = await this.conversationRepo.findOne({
            where: { id: conversationId },
            // Group participants are read through `participantRepo` where needed; loading
            // them here cost a join on every messages / watch / attachment request.
            relations: ['contact', 'group', 'assignedUser'],
        });
        if (!conversation)
            throw new NotFoundException('WhatsApp conversation not found');
        const accountAccess = await this.getAccountAccess(user, conversation.accountId);
        const canSeeAll = this.canSeeAllConversations(user, accountAccess);
        // Assigned-only staff open their assigned chats and nothing else (the AI Memo chat, the
        // owner's email summaries, is not an exception).
        if (!accountAccess.canView || (!canSeeAll && conversation.assignedUserId !== user.id)) {
            throw new ForbiddenException('WhatsApp conversation access denied');
        }
        return { conversation, accountAccess, canSeeAll };
    }
    async notificationRecipientIds(accountId, assignedUserId) {
        if (assignedUserId)
            return [assignedUserId];
        const [account, rows] = await Promise.all([
            this.accountRepo.findOne({ where: { id: accountId } }),
            this.accessRepo.find({ where: { accountId, canView: true } }),
        ]);
        if (!account)
            return [];
        // Unassigned chats notify owner + staff who can use/manage/assign the inbox.
        return [
            ...new Set([
                account.ownerAdminId,
                ...rows
                    .filter((row) => row.canManage || row.canAssign)
                    .map((row) => row.userId)
                    .filter(Boolean),
            ]),
        ];
    }
    async getNotificationPreferences(user, accountId) {
        const access = await this.getAccountAccess(user, accountId);
        return getWhatsAppNotificationPreferences(access);
    }
    async updateNotificationPreferences(user, accountId, settings) {
        const access = await this.getAccountAccess(user, accountId);
        let row = await this.accessRepo.findOne({
            where: { accountId, userId: user.id },
        });
        if (!row) {
            row = this.accessRepo.create({
                accountId,
                userId: user.id,
                canView: Boolean(access.canView),
                canUse: Boolean(access.canUse),
                canManage: Boolean(access.canManage),
                canAssign: Boolean(access.canAssign),
                canTransfer: Boolean(access.canTransfer),
                notificationsEnabled: settings.notificationsEnabled,
            });
        }
        else {
            row.notificationsEnabled = settings.notificationsEnabled;
        }
        await this.accessRepo.save(row);
        this.invalidateAccount(accountId);
        return getWhatsAppNotificationPreferences(row);
    }
    async filterNotificationEnabledRecipients(accountId, userIds) {
        const ids = [
            ...new Set((userIds || []).map((id) => String(id || '').trim()).filter(Boolean)),
        ];
        if (!ids.length)
            return [];
        const rows = await this.accessRepo.find({
            where: { accountId, userId: In(ids) },
        });
        const byUser = new Map(rows.map((row) => [String(row.userId), row]));
        return ids.filter((userId) => userAllowsWhatsAppNotifications(byUser.get(userId)));
    }
    async replaceAccountAccess(actor, accountId, items) {
        const account = await this.assertAccountPermission(actor, accountId, 'canManage');
        const normalizedItems = items.filter((item) => item.userId !== account.ownerAdminId);
        normalizedItems.push({
            userId: account.ownerAdminId,
            canView: true,
            canUse: true,
            canManage: true,
            canAssign: true,
            canTransfer: true,
        });
        const userIds = [...new Set(normalizedItems.map((item) => item.userId))];
        const allowedRoles = [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN];
        const users = userIds.length
            ? await this.userRepo.find({
                where: { id: In(userIds), role: In(allowedRoles) },
            })
            : [];
        if (users.length !== userIds.length) {
            throw new NotFoundException('One or more eligible staff users do not exist');
        }
        if (actor.role !== UserRole.SUPER_ADMIN) {
            const outOfScope = users.filter((candidate) => candidate.id !== actor.id &&
                candidate.adminId !== actor.id &&
                candidate.coachId !== actor.id &&
                candidate.id !== account.ownerAdminId);
            if (outOfScope.length) {
                throw new ForbiddenException('Cannot grant WhatsApp access to users outside your staff scope');
            }
        }
        await this.accessRepo.manager.transaction(async (manager) => {
            await manager.delete(WhatsAppAccountAccess, { accountId });
            if (normalizedItems.length) {
                await manager.save(WhatsAppAccountAccess, normalizedItems.map((item) => manager.create(WhatsAppAccountAccess, {
                    accountId,
                    ...item,
                    canView: item.canView || item.canUse || item.canManage || item.canAssign || item.canTransfer,
                })));
            }
        });
        this.invalidateAccount(accountId);
        return this.accessRepo.find({
            where: { accountId },
            relations: ['user'],
            order: { created_at: 'ASC' },
        });
    }
}
/* Converted from the Nest decorators of WhatsAppAccessService; read by lib/whatsapp/runtime. */
WhatsAppAccessService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppAccount), name: "accountRepo" },
        { repo: () => (WhatsAppAccountAccess), name: "accessRepo" },
        { repo: () => (User), name: "userRepo" },
        { repo: () => (WhatsAppConversation), name: "conversationRepo" },
    ],
};
