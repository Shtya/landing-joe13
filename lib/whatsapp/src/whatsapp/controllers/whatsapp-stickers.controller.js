// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-stickers.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors, } from '../../../runtime/nest-common.js';
import { FileInterceptor } from '../../../runtime/platform-express.js';
import { diskStorage } from '../../../runtime/multer.js';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { WhatsAppStickersService } from '../services/whatsapp-stickers.service.js';
import { quietStreamableFile } from '../utils/whatsapp-stream-errors.js';
const STICKER_TYPES = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif']);
export class WhatsAppStickersController {
    constructor(stickers) {
        this.stickers = stickers;
    }
    list(req, accountId, check) {
        return this.stickers.list(req.user, accountId, check === '1' || check === 'true');
    }
    /** Save the sticker from a message into the library. */
    fromAttachment(req, accountId, attachmentId) {
        return this.stickers.addFromAttachment(req.user, accountId, attachmentId);
    }
    /** Send saved stickers to "Message yourself" so they can be favourited on the phone. */
    sendToPhone(req, accountId, body) {
        return this.stickers.sendToPhone(req.user, accountId, Array.isArray(body?.ids) ? body.ids : undefined);
    }
    sync(req, accountId) {
        return this.stickers.syncFromHistory(req.user, accountId);
    }
    add(req, accountId, file) {
        if (!file)
            throw new BadRequestException('Sticker file is required');
        return this.stickers.addUpload(req.user, accountId, file);
    }
    async content(req, accountId, stickerId, res) {
        const file = await this.stickers.stream(req.user, accountId, stickerId);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Cache-Control', 'private, max-age=86400');
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.fileName)}"`);
        return quietStreamableFile(file.stream);
    }
    remove(req, accountId, stickerId) {
        return this.stickers.remove(req.user, accountId, stickerId);
    }
}
/* Converted from the Nest decorators of WhatsAppStickersController; read by lib/whatsapp/runtime. */
WhatsAppStickersController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId/stickers',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppStickersService), name: "stickers" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "check", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'from-attachment/:attachmentId', handler: 'fromAttachment', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'send-to-phone', handler: 'sendToPhone', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'sync', handler: 'sync', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: '', handler: 'add', interceptors: () => [FileInterceptor('file', {
                    storage: diskStorage({
                        destination: tmpdir(),
                        filename: (_req, _file, callback) => callback(null, `wa-sticker-${randomUUID()}`),
                    }),
                    limits: { fileSize: 15 * 1024 * 1024, files: 1 },
                    fileFilter: (_req, file, callback) => {
                        const mime = String(file.mimetype || '').toLowerCase();
                        const allowed = STICKER_TYPES.has(mime) || mime.startsWith('image/');
                        callback(allowed ? null : new BadRequestException('Unsupported sticker format'), allowed);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: ':stickerId/content', handler: 'content', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "stickerId", pipes: () => [], type: 'String' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }] },
        { verb: 'DELETE', path: ':stickerId', handler: 'remove', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "stickerId", pipes: () => [], type: 'String' }] },
    ],
};
