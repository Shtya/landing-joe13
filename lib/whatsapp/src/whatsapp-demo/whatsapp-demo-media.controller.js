// Converted from So7baFit backend/src/whatsapp-demo/whatsapp-demo-media.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors, } from '../../runtime/nest-common.js';
import { FileInterceptor } from '../../runtime/platform-express.js';
import { createReadStream } from 'fs';
import { memoryStorage } from '../../runtime/multer.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { WhatsAppDemoService } from './whatsapp-demo.service.js';
import { quietStreamableFile } from '../whatsapp/utils/whatsapp-stream-errors.js';
export class WhatsAppDemoMediaController {
    constructor(service) {
        this.service = service;
    }
    upload(req, profileId, file) {
        return this.service.uploadMedia(req.user, profileId, file);
    }
    async content(req, attachmentId, response) {
        const { attachment, absolutePath } = await this.service.getMedia(req.user, attachmentId);
        response.setHeader('Content-Type', attachment.mimeType);
        response.setHeader('Content-Length', attachment.sizeBytes);
        response.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`);
        response.setHeader('Cache-Control', 'private, max-age=300');
        return quietStreamableFile(createReadStream(absolutePath));
    }
    delete(req, attachmentId) {
        return this.service.deleteMedia(req.user, attachmentId);
    }
}
/* Converted from the Nest decorators of WhatsAppDemoMediaController; read by lib/whatsapp/runtime. */
WhatsAppDemoMediaController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp-demo',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (WhatsAppDemoService), name: "service" },
    ],
    routes: [
        { verb: 'POST', path: 'profiles/:profileId/media', handler: 'upload', interceptors: () => [FileInterceptor('file', {
                    storage: memoryStorage(),
                    limits: { fileSize: 50 * 1024 * 1024, files: 1 },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'attachments/:attachmentId/content', handler: 'content', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }] },
        { verb: 'DELETE', path: 'attachments/:attachmentId', handler: 'delete', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
    ],
};
