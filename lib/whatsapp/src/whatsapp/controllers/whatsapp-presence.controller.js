// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-presence.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Body, Controller, ForbiddenException, Get, Put, Query, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { WhatsAppAccessService } from '../services/whatsapp-access.service.js';
import { WhatsAppContactPresenceService } from '../services/whatsapp-contact-presence.service.js';
import { WhatsAppPresenceWatchService } from '../services/whatsapp-presence-watch.service.js';
import { WhatsAppOnlinePresenceService } from '../services/whatsapp-online-presence.service.js';
import { WhatsAppStaffPresenceService } from '../services/whatsapp-staff-presence.service.js';
export class WhatsAppPresenceController {
    constructor(contactPresence, access, watch, onlinePresence, staffPresence) {
        this.contactPresence = contactPresence;
        this.access = access;
        this.watch = watch;
        this.onlinePresence = onlinePresence;
        this.staffPresence = staffPresence;
    }
    /** When each teammate opened and closed WhatsApp (admins: their own team; super admin: everyone). */
    staffHistory(req, days, userId) {
        return this.staffPresence.history(req.user, days, userId);
    }
    /**
     * WhatsApp contacts currently online (customer presence), scoped to one linked account.
     * Source of truth is Baileys/WPP presence events — never CRM activity.
     */
    async listOnline(req, accountId, includeOffline) {
        const id = String(accountId || '').trim();
        if (!id) {
            return { accountId: null, items: [], at: new Date().toISOString() };
        }
        const access = await this.access.getAccountAccess(req.user, id);
        if (!access.canView) {
            throw new ForbiddenException('WhatsApp account access denied');
        }
        // Become `available` first: WhatsApp answers presence subscriptions from an unavailable
        // device with `unavailable` for everyone. Then subscribe (throttled, event-driven).
        await this.onlinePresence.reconcile(id).catch(() => undefined);
        void this.contactPresence.subscribeRecentDirectChats(id).catch(() => undefined);
        const wantOffline = includeOffline === '1' ||
            includeOffline === 'true' ||
            includeOffline === 'yes';
        const snapshot = await this.contactPresence.listOnline(id, {
            includeOffline: wantOffline,
        });
        if (this.access.canSeeAllConversations(req.user, access))
            return snapshot;
        return this.contactPresence.restrictToAssignee(snapshot, String(req.user?.id || ''));
    }
    /**
     * Why the Online list looks the way it does: device state, availability, subscription result,
     * event counters. Counts only — no names, numbers or message data.
     */
    async diagnostics(req, accountId) {
        const id = String(accountId || '').trim();
        if (!id)
            throw new BadRequestException('accountId is required');
        const access = await this.access.getAccountAccess(req.user, id);
        if (!access.canView)
            throw new ForbiddenException('WhatsApp account access denied');
        return {
            accountId: id,
            at: new Date().toISOString(),
            accountStatus: access.account?.status ?? null,
            ...this.onlinePresence.diagnostics(id),
            presence: this.contactPresence.diagnostics(id),
        };
    }
    /** Conversation ids the current user follows on this account ("notify me when online"). */
    async listWatch(req, accountId) {
        const id = String(accountId || '').trim();
        if (!id)
            return { accountId: null, conversationIds: [] };
        const access = await this.access.getAccountAccess(req.user, id);
        if (!access.canView)
            throw new ForbiddenException('WhatsApp account access denied');
        return { accountId: id, conversationIds: await this.watch.list(id, String(req.user.id)) };
    }
    /** Follow / unfollow one contact. Only chats the user can already see may be followed. */
    async setWatch(req, body) {
        const accountId = String(body?.accountId || '').trim();
        const conversationId = String(body?.conversationId || '').trim();
        if (!accountId || !conversationId) {
            throw new BadRequestException('accountId and conversationId are required');
        }
        const { conversation } = await this.access.assertConversationVisible(req.user, conversationId);
        if (String(conversation.accountId) !== accountId) {
            throw new BadRequestException('Conversation does not belong to this account');
        }
        if (body?.watch !== false && String(conversation.providerChatId || '').endsWith('@g.us')) {
            throw new BadRequestException('Online status is only available for one-to-one chats');
        }
        const conversationIds = await this.watch.setWatch(accountId, String(req.user.id), conversationId, body?.watch !== false);
        return { accountId, conversationIds };
    }
}
/* Converted from the Nest decorators of WhatsAppPresenceController; read by lib/whatsapp/runtime. */
WhatsAppPresenceController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/presence',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppContactPresenceService), name: "contactPresence" },
        { type: () => (WhatsAppAccessService), name: "access" },
        { type: () => (WhatsAppPresenceWatchService), name: "watch" },
        { type: () => (WhatsAppOnlinePresenceService), name: "onlinePresence" },
        { type: () => (WhatsAppStaffPresenceService), name: "staffPresence" },
    ],
    routes: [
        { verb: 'GET', path: 'staff-history', handler: 'staffHistory', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "days", pipes: () => [], type: 'String' }, { from: 'query', name: "userId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'online', handler: 'listOnline', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "includeOffline", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'diagnostics', handler: 'diagnostics', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'watch', handler: 'listWatch', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'watch', handler: 'setWatch', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
    ],
};
