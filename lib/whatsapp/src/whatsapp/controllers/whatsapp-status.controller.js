// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-status.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Delete, Body, Controller, Get, NotFoundException, Param, Post, Put, Query, Req, Res, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtOrMediaTokenGuard } from '../guards/jwt-or-media-token.guard.js';
import { streamResolvedAttachment } from '../utils/whatsapp-attachment-stream.js';
import { signedStatusMediaPath, signMediaToken, statusMediaResourceId, } from '../utils/whatsapp-media-signed-url.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { PublishWhatsAppStatusDto, LikeWhatsAppStatusDto, ReactWhatsAppStatusDto, RepostWhatsAppStatusDto, ReplyWhatsAppStatusDto, UpdateWhatsAppStoryAudienceDto, ViewWhatsAppStatusDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppStatusService } from '../services/whatsapp-status.service.js';
import { WhatsAppSyncService } from '../services/whatsapp-sync.service.js';
const STATUS_CONTENT_CACHE = 'private, max-age=3600';
const STATUS_STREAM_TTL_SECONDS = 60 * 60;
/** Range-capable story bytes for a signed URL (or a bearer token). */
export class WhatsAppStatusMediaController {
    constructor(statuses) {
        this.statuses = statuses;
    }
    async content(req, res, accountId, scope, statusId) {
        if (scope !== 'live' && scope !== 'history')
            throw new NotFoundException();
        const history = scope === 'history';
        const file = req.waMediaToken
            ? await this.statuses.resolveSignedContent(accountId, statusId, history)
            : await this.statuses.resolveContent(req.user, accountId, statusId, { history });
        return streamResolvedAttachment(req, res, file, `status-${scope}-${statusId}`, {
            cacheControl: STATUS_CONTENT_CACHE,
        });
    }
}
export class WhatsAppStatusController {
    constructor(statuses, sync) {
        this.statuses = statuses;
        this.sync = sync;
    }
    list(req, accountId, refresh, debug, phone) {
        return this.statuses.list(req.user, accountId, refresh === 'true', debug === 'true' || debug === '1', 
        // "Sync now": ask the phone even if it was asked a moment ago.
        phone === '1' || phone === 'true');
    }
    publish(req, accountId, body) {
        return this.statuses.publish(req.user, accountId, body);
    }
    audience(req, accountId) {
        return this.statuses.getAudience(req.user, accountId);
    }
    audienceAvatar(req, accountId, body) {
        return this.statuses.audienceAvatar(req.user, accountId, String(body?.waId || '').slice(0, 80), body?.quality === 'full' ? 'full' : 'preview');
    }
    /** Remove a person's chat, contact rows and audience entries (audience picker → delete). */
    forgetAudiencePerson(req, accountId, waId) {
        return this.statuses.forgetAudiencePerson(req.user, accountId, String(waId || '').slice(0, 80));
    }
    updateAudience(req, accountId, body) {
        return this.statuses.updateAudience(req.user, accountId, body);
    }
    listHistory(req, accountId) {
        return this.statuses.listHistory(req.user, accountId);
    }
    /** A signed URL a `<video>` can stream with Range requests; it cannot send our bearer header. */
    async streamUrl(req, accountId, statusId, history) {
        const isHistory = history === 'true' || history === '1';
        const file = await this.statuses.resolveContent(req.user, accountId, statusId, {
            history: isHistory,
        });
        const scope = isHistory ? 'history' : 'live';
        const signed = signMediaToken(statusMediaResourceId(scope, accountId, statusId), String(req.user?.id || ''), STATUS_STREAM_TTL_SECONDS);
        return {
            url: signedStatusMediaPath(scope, accountId, statusId, signed.token),
            mimeType: file.mimeType,
            expiresAt: signed.expiresAt,
        };
    }
    async historyContent(req, res, accountId, statusId) {
        const file = await this.statuses.resolveContent(req.user, accountId, statusId, {
            history: true,
        });
        return streamResolvedAttachment(req, res, file, `status-history-${statusId}`, {
            cacheControl: STATUS_CONTENT_CACHE,
        });
    }
    view(req, accountId, providerStatusId, body) {
        return this.statuses.view(req.user, accountId, providerStatusId, body?.senderWaId);
    }
    viewers(req, accountId, statusId) {
        return this.statuses.listStatusViewers(req.user, accountId, statusId);
    }
    repost(req, accountId, statusId, body) {
        return this.statuses.repost(req.user, accountId, statusId, body);
    }
    reply(req, accountId, statusId, body) {
        return this.sync.replyToStatus(req.user, accountId, statusId, body.text, body.clientMessageId);
    }
    react(req, accountId, statusId, body) {
        return this.sync.reactToStatus(req.user, accountId, statusId, body.emoji);
    }
    like(req, accountId, statusId, body) {
        return this.sync.likeStatus(req.user, accountId, statusId, body.liked);
    }
    async content(req, res, accountId, statusId) {
        const file = await this.statuses.resolveContent(req.user, accountId, statusId);
        return streamResolvedAttachment(req, res, file, `status-${statusId}`, {
            cacheControl: STATUS_CONTENT_CACHE,
        });
    }
}
/* Converted from the Nest decorators of WhatsAppStatusMediaController; read by lib/whatsapp/runtime. */
WhatsAppStatusMediaController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/status-media/:accountId/:scope/:statusId',
    guards: ["JwtOrMediaTokenGuard"],
    inject: [
        { type: () => (WhatsAppStatusService), name: "statuses" },
    ],
    routes: [
        { verb: 'GET', path: 'content', handler: 'content', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "scope", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }] },
    ],
};
/* Converted from the Nest decorators of WhatsAppStatusController; read by lib/whatsapp/runtime. */
WhatsAppStatusController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId/statuses',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppStatusService), name: "statuses" },
        { type: () => (WhatsAppSyncService), name: "sync" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "refresh", pipes: () => [], type: 'String' }, { from: 'query', name: "debug", pipes: () => [], type: 'String' }, { from: 'query', name: "phone", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: '', handler: 'publish', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (PublishWhatsAppStatusDto) }] },
        { verb: 'GET', path: 'audience', handler: 'audience', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'audience/avatar', handler: 'audienceAvatar', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'DELETE', path: 'audience/people/:waId', handler: 'forgetAudiencePerson', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "waId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'audience', handler: 'updateAudience', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppStoryAudienceDto) }] },
        { verb: 'GET', path: 'history', handler: 'listHistory', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: ':statusId/stream-url', handler: 'streamUrl', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }, { from: 'query', name: "history", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'history/:statusId/content', handler: 'historyContent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: ':providerStatusId/view', handler: 'view', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "providerStatusId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ViewWhatsAppStatusDto) }] },
        { verb: 'GET', path: ':statusId/viewers', handler: 'viewers', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: ':statusId/repost', handler: 'repost', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (RepostWhatsAppStatusDto) }] },
        { verb: 'POST', path: ':statusId/reply', handler: 'reply', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReplyWhatsAppStatusDto) }] },
        { verb: 'POST', path: ':statusId/reactions', handler: 'react', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReactWhatsAppStatusDto) }] },
        { verb: 'PUT', path: ':statusId/like', handler: 'like', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (LikeWhatsAppStatusDto) }] },
        { verb: 'GET', path: ':statusId/content', handler: 'content', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "statusId", pipes: () => [], type: 'String' }] },
    ],
};
