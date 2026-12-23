// Converted from So7baFit backend/src/whatsapp/ai-media/whatsapp-ai-media.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Controller, Get, Param, Post, Req, UploadedFile, UseGuards, UseInterceptors, } from '../../../runtime/nest-common.js';
import { FileInterceptor } from '../../../runtime/platform-express.js';
import { diskStorage } from '../../../runtime/multer.js';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { WhatsAppAiMediaService } from './whatsapp-ai-media.service.js';
export class WhatsAppAiMediaController {
    constructor(aiMedia) {
        this.aiMedia = aiMedia;
    }
    models(req, accountId) {
        return this.aiMedia.listModels(req.user, accountId);
    }
    async generate(req, accountId, file) {
        const prompt = String(req.body?.prompt || '').trim();
        if (!prompt)
            throw new BadRequestException('Prompt is required');
        const controller = new AbortController();
        const onClose = () => controller.abort();
        req.raw?.on?.('close', onClose);
        req.on?.('aborted', onClose);
        try {
            return await this.aiMedia.generate(req.user, accountId, {
                kind: req.body?.kind,
                prompt,
                provider: String(req.body?.provider || '').trim() || undefined,
                model: String(req.body?.model || '').trim() || undefined,
                stickerId: String(req.body?.stickerId || '').trim() || undefined,
                file,
                seed: req.body?.seed,
                signal: controller.signal,
            });
        }
        finally {
            req.raw?.off?.('close', onClose);
            req.off?.('aborted', onClose);
            if (file?.path)
                await fs.unlink(file.path).catch(() => undefined);
        }
    }
}
/* Converted from the Nest decorators of WhatsAppAiMediaController; read by lib/whatsapp/runtime. */
WhatsAppAiMediaController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId/ai-media',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppAiMediaService), name: "aiMedia" },
    ],
    routes: [
        { verb: 'GET', path: 'models', handler: 'models', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'generate', handler: 'generate', interceptors: () => [FileInterceptor('file', {
                    storage: diskStorage({
                        destination: tmpdir(),
                        filename: (_req, _file, callback) => callback(null, `wa-ai-${randomUUID()}`),
                    }),
                    limits: { fileSize: 15 * 1024 * 1024, files: 1 },
                    fileFilter: (_req, file, callback) => {
                        const mime = String(file.mimetype || '').toLowerCase();
                        const allowed = mime.startsWith('image/');
                        callback(allowed ? null : new BadRequestException('Unsupported image format'), allowed);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }] },
    ],
};
