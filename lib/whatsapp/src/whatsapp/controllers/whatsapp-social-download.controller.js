// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-social-download.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Controller, Delete, Get, Param, Post, Body, Req, Res, UseGuards } from '../../../runtime/nest-common.js';
import { createReadStream } from 'fs';
import { pipeFileToResponse } from '../utils/whatsapp-stream-errors.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { JwtOrMediaTokenGuard } from '../guards/jwt-or-media-token.guard.js';
import { SendWhatsAppLibraryItemDto, StartWhatsAppSocialDownloadDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppSocialDownloadService } from '../services/whatsapp-social-download.service.js';
/**
 * Downloading the video behind a social link in a message.
 *
 * `start` returns immediately with a `pending` row; the client polls `status` until
 * it flips to `ready` or `failed`, then plays `content`. There is no queue
 * infrastructure in this service, and yt-dlp routinely outlives an HTTP timeout, so
 * polling is what keeps the request short and the result durable across reloads.
 */
export class WhatsAppSocialDownloadController {
    constructor(downloads) {
        this.downloads = downloads;
    }
    start(req, conversationId, messageId, body) {
        return this.downloads.start(req.user, conversationId, messageId, body.url);
    }
    status(req, conversationId, messageId) {
        return this.downloads.status(req.user, conversationId, messageId);
    }
    /** Every download in the thread, so reopening it restores the videos already fetched. */
    listForConversation(req, conversationId) {
        return this.downloads.listForConversation(req.user, conversationId);
    }
    /**
     * Inline playback. Supports Range so the player can seek without a full fetch.
     *
     * Accepts a signed `?token=` as well as a bearer header, because the `<video>`
     * element that requests these bytes cannot set headers.
     */
    async content(req, res, downloadId) {
        const file = await this.downloads.resolveFile(req.user, downloadId);
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Accept-Ranges', 'bytes');
        // Private: the bytes belong to one user, and the signature in the URL expires.
        res.setHeader('Cache-Control', 'private, max-age=600');
        const range = String(req.headers.range || '');
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match && file.size > 0) {
            const start = match[1] ? Number(match[1]) : 0;
            const end = match[2] ? Math.min(Number(match[2]), file.size - 1) : file.size - 1;
            if (Number.isFinite(start) && start <= end && start < file.size) {
                res.status(206);
                res.setHeader('Content-Range', `bytes ${start}-${end}/${file.size}`);
                res.setHeader('Content-Length', String(end - start + 1));
                pipeFileToResponse(createReadStream(file.absolutePath, { start, end }), res);
                return;
            }
            res.status(416);
            res.setHeader('Content-Range', `bytes */${file.size}`);
            res.end();
            return;
        }
        res.setHeader('Content-Length', String(file.size));
        pipeFileToResponse(createReadStream(file.absolutePath), res);
    }
    /** Forwards the downloaded clip into a conversation — this one or any other. */
    send(req, downloadId, body) {
        return this.downloads.sendToConversation(req.user, downloadId, body.conversationId, body.clientMessageId);
    }
    remove(req, downloadId) {
        return this.downloads.remove(req.user, downloadId);
    }
}
/* Converted from the Nest decorators of WhatsAppSocialDownloadController; read by lib/whatsapp/runtime. */
WhatsAppSocialDownloadController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    inject: [
        { type: () => (WhatsAppSocialDownloadService), name: "downloads" },
    ],
    routes: [
        { verb: 'POST', path: 'conversations/:conversationId/messages/:messageId/social-download', handler: 'start', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (StartWhatsAppSocialDownloadDto) }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages/:messageId/social-download', handler: 'status', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/social-downloads', handler: 'listForConversation', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'social-downloads/:downloadId/content', handler: 'content', guards: ["JwtOrMediaTokenGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "downloadId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'social-downloads/:downloadId/send', handler: 'send', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "downloadId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SendWhatsAppLibraryItemDto) }] },
        { verb: 'DELETE', path: 'social-downloads/:downloadId', handler: 'remove', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "downloadId", pipes: () => [], type: 'String' }] },
    ],
};
