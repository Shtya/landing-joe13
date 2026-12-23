// Converted from So7baFit backend/src/whatsapp/gateways/whatsapp.gateway.ts for JOE13 (see WHATSAPP_PORT.md).
import { ForbiddenException, Injectable, Logger, Optional } from '../../../runtime/nest-common.js';
import { JwtService } from '../../../runtime/nest-jwt.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer, } from '../../../runtime/nest-websockets.js';
import { Server, Socket } from 'socket.io';
import { Repository } from 'typeorm';
import { isUUID } from 'class-validator';
import { corsOriginDelegate } from '../../../common/cors-origin.js';
import { User, UserRole } from '../../../entities/global.entity.js';
import { WhatsAppAccessService } from '../services/whatsapp-access.service.js';
import { WhatsAppInboxCacheService } from '../services/whatsapp-inbox-cache.service.js';
import { WhatsAppAuditLog } from '../entities/whatsapp.entity.js';
import { PRESENCE_OFFLINE_ACTION, PRESENCE_ONLINE_ACTION, STAFF_SESSION_ACTION, STAFF_SESSION_MARK_MS } from '../utils/whatsapp-staff-activity.js';
/** Every inbox watcher of the account (unscoped events). */
export const accountRoom = (accountId) => `whatsapp:account:${accountId}`;
/** Inbox watchers allowed to see every conversation of the account. */
export const accountAllRoom = (accountId) => `whatsapp:account:${accountId}:all`;
/** Inbox watchers limited to conversations assigned to `userId`. */
export const accountAssigneeRoom = (accountId, userId) => `whatsapp:account:${accountId}:assigned:${userId}`;
export function scopeRooms(accountId, scope) {
    if (scope.shared)
        return [accountRoom(accountId)];
    const rooms = [accountAllRoom(accountId)];
    if (scope.assignedUserId)
        rooms.push(accountAssigneeRoom(accountId, String(scope.assignedUserId)));
    return rooms;
}
/** setTimeout overflows above 2^31-1 ms (~24.8 days). */
const MAX_TIMER_DELAY_MS = 2_147_483_647;
export class WhatsAppGateway {
    /** Live sockets currently watching an account inbox. */
    accountWatcherCount(accountId) {
        const server = this.server;
        const rooms = server?.adapter?.rooms ?? server?.sockets?.adapter?.rooms;
        return rooms?.get(accountRoom(accountId))?.size ?? 0;
    }
    onAccountWatchersChanged(listener) {
        this.watcherListeners.add(listener);
        return () => this.watcherListeners.delete(listener);
    }
    notifyWatchersChanged(accountIds) {
        for (const accountId of accountIds) {
            for (const listener of this.watcherListeners) {
                try {
                    listener(accountId);
                }
                catch {
                    /* listeners must not break socket handling */
                }
            }
        }
    }
    constructor(jwtService, accessService, userRepo, inboxCache) {
        this.jwtService = jwtService;
        this.accessService = accessService;
        this.userRepo = userRepo;
        this.inboxCache = inboxCache;
        this.logger = new Logger(WhatsAppGateway.name);
        /** Last time each user:account was recorded as having WhatsApp open (for the staff report). */
        this.sessionMarks = new Map();
        /** userId → live sockets currently in the WhatsApp workspace */
        this.presence = new Map();
        this.tokenExpiryTimers = new Map();
        this.watcherListeners = new Set();
    }
    extractToken(client) {
        const authToken = client.handshake.auth?.token;
        const headerAuth = client.handshake.headers?.authorization;
        const headerToken = client.handshake.headers?.token;
        if (typeof authToken === 'string' && authToken.trim())
            return authToken.trim();
        if (typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')) {
            return headerAuth.slice(7).trim();
        }
        if (typeof headerToken === 'string' && headerToken.trim())
            return headerToken.trim();
        return null;
    }
    isTokenExpired(client) {
        const expiresAt = client.data?.tokenExpiresAt;
        return typeof expiresAt === 'number' && Date.now() >= expiresAt;
    }
    /** Disconnect the socket when its JWT expires; the client reconnects with a refreshed token. */
    scheduleTokenExpiry(client) {
        this.clearTokenExpiry(client);
        const expiresAt = client.data?.tokenExpiresAt;
        if (typeof expiresAt !== 'number')
            return;
        const delay = Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMER_DELAY_MS);
        const timer = setTimeout(() => {
            this.tokenExpiryTimers.delete(client.id);
            if (!this.isTokenExpired(client)) {
                this.scheduleTokenExpiry(client);
                return;
            }
            client.emit('whatsapp:auth_expired');
            client.disconnect(true);
        }, delay);
        timer.unref?.();
        this.tokenExpiryTimers.set(client.id, timer);
    }
    clearTokenExpiry(client) {
        const timer = this.tokenExpiryTimers.get(client.id);
        if (timer)
            clearTimeout(timer);
        this.tokenExpiryTimers.delete(client.id);
    }
    async resolveUser(client) {
        if (client.data?.user?.id) {
            return this.isTokenExpired(client) ? null : client.data.user;
        }
        const token = this.extractToken(client);
        if (!token)
            return null;
        try {
            const decoded = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET,
            });
            const userId = decoded?.id || decoded?.sub;
            // Reject legacy numeric JWT ids before Postgres UUID cast errors.
            if (!userId || !isUUID(String(userId)))
                return null;
            const user = await this.userRepo.findOne({ where: { id: String(userId) } });
            if (!user)
                return null;
            client.data.user = user;
            client.data.tokenExpiresAt =
                typeof decoded?.exp === 'number' ? decoded.exp * 1000 : null;
            return user;
        }
        catch (error) {
            this.logger.warn(`WhatsApp socket auth failed for ${client.id}: ${String(error)}`);
            return null;
        }
    }
    /** Staff names, roles, and online times are visible to admins only. */
    canSeeStaffPresence(user) {
        return user?.role === UserRole.ADMIN || user?.role === UserRole.SUPER_ADMIN;
    }
    presenceEntryFromUser(user) {
        return {
            userId: String(user.id),
            name: String(user.name || user.email || 'User').trim() || 'User',
            role: user.role ? String(user.role) : null,
            adminId: user.adminId ? String(user.adminId) : null,
            socketIds: new Set(),
            lastSeenAt: Date.now(),
        };
    }
    listOnlinePresence(maxAgeMs = 15_000) {
        const now = Date.now();
        const items = [];
        for (const entry of this.presence.values()) {
            if (!entry.socketIds.size)
                continue;
            if (now - entry.lastSeenAt > maxAgeMs)
                continue;
            items.push({
                userId: entry.userId,
                name: entry.name,
                role: entry.role,
                adminId: entry.adminId,
                online: true,
                lastSeenAt: entry.lastSeenAt,
            });
        }
        items.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
        return items;
    }
    broadcastPresence() {
        const items = this.listOnlinePresence();
        this.server?.to('whatsapp:presence').emit('whatsapp:presence', {
            items,
            at: new Date().toISOString(),
        });
    }
    registerPresence(client, user) {
        const userId = String(user.id);
        let entry = this.presence.get(userId);
        // first tab: they just opened WhatsApp (the team presence history)
        const opened = !entry || !entry.socketIds.size;
        if (!entry) {
            entry = this.presenceEntryFromUser(user);
            this.presence.set(userId, entry);
        }
        else {
            entry.name = String(user.name || user.email || entry.name).trim() || entry.name;
            entry.role = user.role ? String(user.role) : entry.role;
        }
        entry.socketIds.add(client.id);
        entry.lastSeenAt = Date.now();
        client.data.presenceUserId = userId;
        if (this.canSeeStaffPresence(user))
            void client.join('whatsapp:presence');
        if (opened)
            void this.recordPresence(userId, PRESENCE_ONLINE_ACTION);
        this.broadcastPresence();
    }
    unregisterPresence(client) {
        const userId = String(client.data?.presenceUserId || client.data?.user?.id || '');
        if (!userId)
            return;
        const entry = this.presence.get(userId);
        if (!entry)
            return;
        entry.socketIds.delete(client.id);
        if (!entry.socketIds.size) {
            this.presence.delete(userId);
            // last tab gone: they closed WhatsApp
            void this.recordPresence(userId, PRESENCE_OFFLINE_ACTION);
        }
        else {
            entry.lastSeenAt = Date.now();
        }
        this.broadcastPresence();
    }
    /** Users who have this WhatsApp account open right now, with when their tab last pinged. */
    liveWatchersOfAccount(accountId) {
        const result = new Map();
        const sockets = this.server?.sockets?.sockets;
        if (!sockets || !accountId)
            return result;
        for (const socket of sockets.values()) {
            if (!socket.data?.accountScopes?.[accountId])
                continue;
            const userId = String(socket.data?.presenceUserId || socket.data?.user?.id || '');
            if (!userId)
                continue;
            const seen = this.presence.get(userId)?.lastSeenAt || Date.now();
            result.set(userId, Math.max(result.get(userId) || 0, seen));
        }
        return result;
    }
    /** Snapshot for REST polling / initial paint. */
    getOnlinePresence() {
        return {
            items: this.listOnlinePresence(),
            at: new Date().toISOString(),
        };
    }
    async handleConnection(client) {
        const user = await this.resolveUser(client);
        if (!user) {
            client.disconnect();
            return;
        }
        client.data.accountScopes = {};
        client.join(`whatsapp:user:${user.id}`);
        this.registerPresence(client, user);
        this.scheduleTokenExpiry(client);
    }
    /** One line of the open / closed log (no account: it is about the person, not a number). */
    async recordPresence(userId, action) {
        try {
            const repo = this.userRepo.manager.getRepository(WhatsAppAuditLog);
            await repo.save(repo.create({ actorUserId: userId, accountId: null, action }));
        }
        catch (error) {
            this.logger.warn('Could not record WhatsApp presence for ' + userId + ': ' + (error instanceof Error ? error.message : String(error)));
        }
    }
    /** True while this person has WhatsApp open in at least one tab. */
    isUserOnline(userId) {
        return Boolean(this.presence.get(String(userId))?.socketIds.size);
    }
    /** Record that this user has WhatsApp open, at most once per few minutes per account. */
    async markStaffSession(userId, accountId) {
        if (!userId || !accountId)
            return;
        const key = userId + ':' + accountId;
        const now = Date.now();
        if (now - (this.sessionMarks.get(key) || 0) < STAFF_SESSION_MARK_MS)
            return;
        this.sessionMarks.set(key, now);
        try {
            const repo = this.userRepo.manager.getRepository(WhatsAppAuditLog);
            await repo.save(repo.create({ actorUserId: userId, accountId, action: STAFF_SESSION_ACTION }));
        }
        catch (error) {
            this.logger.warn('Could not record WhatsApp session for ' + userId + ': ' + (error instanceof Error ? error.message : String(error)));
        }
    }
    handleDisconnect(client) {
        this.clearTokenExpiry(client);
        this.unregisterPresence(client);
        this.notifyWatchersChanged(Object.keys(client.data?.accountScopes || {}));
        this.logger.debug(`WhatsApp socket disconnected: ${client.id}`);
    }
    presencePing(client) {
        const userId = String(client.data?.presenceUserId || client.data?.user?.id || '');
        const entry = userId ? this.presence.get(userId) : null;
        if (entry && entry.socketIds.has(client.id)) {
            entry.lastSeenAt = Date.now();
        }
        // Still here: keeps the staff report's session going while WhatsApp stays open.
        for (const accountId of Object.keys(client.data?.accountScopes || {})) {
            if (userId)
                void this.markStaffSession(userId, accountId);
        }
        return { ok: true, at: Date.now() };
    }
    async presenceList(client) {
        const user = await this.resolveUser(client);
        if (!this.canSeeStaffPresence(user)) {
            return { items: [], at: new Date().toISOString(), forbidden: true };
        }
        return this.getOnlinePresence();
    }
    async watchAccount(client, accountId) {
        const user = await this.resolveUser(client);
        if (!user) {
            client.disconnect();
            return { ok: false, error: 'Unauthorized' };
        }
        if (!accountId)
            return { ok: false, error: 'Account id is required' };
        const access = await this.accessService.getAccountAccess(user, accountId);
        if (!access.canView) {
            throw new ForbiddenException('WhatsApp account permission denied: canView');
        }
        // Scope is recorded and mapped to a sub-room at watch time, so scoped events
        // are routed by room membership (no per-event fetchSockets / DB lookups).
        if (!client.data.accountScopes)
            client.data.accountScopes = {};
        const canSeeAll = this.accessService.canSeeAllConversations(user, access);
        const scopeRoom = canSeeAll
            ? accountAllRoom(accountId)
            : accountAssigneeRoom(accountId, String(user.id));
        const previousRoom = client.data.accountScopes[accountId]?.room;
        client.data.accountScopes[accountId] = { canSeeAll, room: scopeRoom };
        if (previousRoom && previousRoom !== scopeRoom)
            await client.leave(previousRoom);
        await client.join([accountRoom(accountId), scopeRoom]);
        this.notifyWatchersChanged([accountId]);
        void this.markStaffSession(String(user.id), accountId);
        return { ok: true };
    }
    async unwatchAccount(client, accountId) {
        const scopeRoom = client.data?.accountScopes?.[accountId]?.room;
        if (client.data?.accountScopes)
            delete client.data.accountScopes[accountId];
        await client.leave(accountRoom(accountId));
        if (scopeRoom)
            await client.leave(scopeRoom);
        this.notifyWatchersChanged([accountId]);
        return { ok: true };
    }
    async watchConversation(client, conversationId) {
        const user = await this.resolveUser(client);
        if (!user) {
            client.disconnect();
            return { ok: false, error: 'Unauthorized' };
        }
        if (!conversationId)
            return { ok: false, error: 'Conversation id is required' };
        // Must mirror the REST visibility rule exactly. A stricter check here left
        // users who can open a chat over HTTP without live message events in it.
        try {
            await this.accessService.assertConversationVisible(user, conversationId);
        }
        catch {
            return { ok: false, error: 'Conversation access denied' };
        }
        await client.join(`whatsapp:conversation:${conversationId}`);
        return { ok: true };
    }
    async unwatchConversation(client, conversationId) {
        await client.leave(`whatsapp:conversation:${conversationId}`);
        return { ok: true };
    }
    emitAccountEvent(accountId, event, payload, scope) {
        // Anything the inbox is told about may change its list: drop cached pages for the account.
        this.inboxCache?.bump(accountId);
        const packet = { accountId, event, payload, at: new Date().toISOString() };
        if (!scope) {
            this.server?.to(accountRoom(accountId)).emit('whatsapp:event', packet);
            return;
        }
        this.server?.to(scopeRooms(accountId, scope)).emit('whatsapp:event', packet);
    }
    emitConversationEvent(conversationId, event, payload, accountId, scope) {
        const resolvedAccountId = accountId || payload?.accountId || null;
        if (resolvedAccountId)
            this.inboxCache?.bump(resolvedAccountId);
        else
            this.inboxCache?.bumpAll();
        const packet = {
            conversationId,
            accountId: resolvedAccountId,
            event,
            payload,
            at: new Date().toISOString(),
        };
        const conversationRoom = `whatsapp:conversation:${conversationId}`;
        if (!resolvedAccountId) {
            this.server?.to(conversationRoom).emit('whatsapp:event', packet);
            return;
        }
        // Passing rooms as an array delivers the packet once even if the client
        // joined several of them (open-chat room + inbox rooms).
        if (!scope) {
            this.server
                ?.to([conversationRoom, accountRoom(resolvedAccountId)])
                .emit('whatsapp:event', packet);
            return;
        }
        // Conversation-room members already passed `assertConversationVisible` at
        // watch time. Inbox members get it by the same rule REST uses: canSeeAll
        // members always, restricted members only for chats assigned to them.
        this.server
            ?.to([conversationRoom, ...scopeRooms(resolvedAccountId, scope)])
            .emit('whatsapp:event', packet);
    }
    /**
     * Account-wide snapshot whose items each belong to one conversation (e.g.
     * online contacts). Members who cannot see all conversations only receive
     * the items of chats assigned to them; assignees are resolved only when such
     * a member is in the room.
     */
    async emitAccountSnapshotScoped(accountId, event, snapshot, resolveAssignees) {
        if (!this.server)
            return;
        const room = accountRoom(accountId);
        const at = new Date().toISOString();
        try {
            this.server
                .to(accountAllRoom(accountId))
                .emit('whatsapp:event', { accountId, event, payload: snapshot, at });
            const sockets = await this.server.in(room).except(accountAllRoom(accountId)).fetchSockets();
            const restricted = sockets.filter((socket) => {
                const entry = socket.data?.accountScopes?.[accountId];
                return Boolean(entry) && !entry.canSeeAll;
            });
            if (!restricted.length)
                return;
            const assignees = await resolveAssignees(snapshot.items.map((item) => item.conversationId));
            for (const socket of restricted) {
                const userId = String(socket.data?.user?.id || '');
                const items = snapshot.items.filter((item) => Boolean(userId) && assignees.get(String(item.conversationId)) === userId);
                socket.emit('whatsapp:event', {
                    accountId,
                    event,
                    payload: { ...snapshot, items },
                    at,
                });
            }
        }
        catch (error) {
            this.logger.warn(`Scoped WhatsApp snapshot fan-out failed for ${room}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    emitToUser(userId, event, payload) {
        this.server?.to(`whatsapp:user:${userId}`).emit(event, payload);
    }
}
/* Converted from the Nest decorators of WhatsAppGateway; read by lib/whatsapp/runtime. */
WhatsAppGateway.__nest = {
    kind: 'gateway',
    gateway: () => [{
            namespace: '/whatsapp',
            cors: {
                origin: corsOriginDelegate('WHATSAPP_WS_CORS_ORIGIN'),
                credentials: true,
            },
        }],
    inject: [
        { type: () => (JwtService), name: "jwtService" },
        { type: () => (WhatsAppAccessService), name: "accessService" },
        { repo: () => (User), name: "userRepo" },
        { type: () => (WhatsAppInboxCacheService), optional: true, name: "inboxCache" },
    ],
    events: [
        { event: 'whatsapp:presence:ping', handler: 'presencePing', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }] },
        { event: 'whatsapp:presence:list', handler: 'presenceList', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }] },
        { event: 'whatsapp:account:watch', handler: 'watchAccount', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }, { from: 'message', name: undefined, pipes: () => [], type: 'String' }] },
        { event: 'whatsapp:account:unwatch', handler: 'unwatchAccount', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }, { from: 'message', name: undefined, pipes: () => [], type: 'String' }] },
        { event: 'whatsapp:conversation:watch', handler: 'watchConversation', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }, { from: 'message', name: undefined, pipes: () => [], type: 'String' }] },
        { event: 'whatsapp:conversation:unwatch', handler: 'unwatchConversation', params: [{ from: 'socket', name: undefined, pipes: () => [], type: () => (Socket) }, { from: 'message', name: undefined, pipes: () => [], type: 'String' }] },
    ],
    server: 'server',
};
