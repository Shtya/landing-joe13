// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-voice-changer.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Req, StreamableFile, UploadedFile, UploadedFiles, UseGuards, UseInterceptors, } from '../../../runtime/nest-common.js';
import { FileInterceptor, FilesInterceptor } from '../../../runtime/platform-express.js';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';
import { diskStorage } from '../../../runtime/multer.js';
import { tmpdir } from 'os';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { SaveWhatsAppVoiceChangerCredentialDto, SaveWhatsAppVoiceChangerSettingsDto, CloneWhatsAppVoiceDto, TransformWhatsAppVoiceDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppVoiceChangerService, } from '../services/whatsapp-voice-changer.service.js';
export class WhatsAppVoiceChangerController {
    constructor(voiceChanger) {
        this.voiceChanger = voiceChanger;
    }
    getSettings(req) {
        return this.voiceChanger.getSettings(req.user.id);
    }
    saveSettings(req, dto) {
        return this.voiceChanger.saveSettings(req.user.id, dto);
    }
    saveCredential(req, provider, dto) {
        return this.voiceChanger.saveCredential(req.user.id, provider, dto.apiKey);
    }
    removeCredential(req, provider) {
        return this.voiceChanger.removeCredential(req.user.id, provider);
    }
    async cloneVoice(req, files, body) {
        const samples = files || [];
        try {
            return await this.voiceChanger.cloneVoice(req.user.id, samples, String(body?.name || ''), String(body?.consent || '').toLowerCase() === 'true', String(body?.cloneProvider || ''));
        }
        finally {
            await Promise.all(samples.map((file) => unlink(file.path).catch(() => undefined)));
        }
    }
    async transform(req, file, body) {
        if (!file)
            throw new BadRequestException('Audio file is required');
        try {
            const result = await this.voiceChanger.transform(req.user.id, file, {
                provider: body?.provider,
                preset: body?.preset,
                pitchSemitones: body?.pitchSemitones == null ? undefined : Number(body.pitchSemitones),
                voiceId: body?.voiceId,
                apiKey: body?.apiKey,
            });
            return new StreamableFile(result.buffer, {
                type: result.mimeType,
                disposition: `attachment; filename="${result.fileName.replace(/"/g, '')}"`,
            });
        }
        finally {
            await unlink(file.path).catch(() => undefined);
        }
    }
}
/* Converted from the Nest decorators of WhatsAppVoiceChangerController; read by lib/whatsapp/runtime. */
WhatsAppVoiceChangerController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/voice-changer',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppVoiceChangerService), name: "voiceChanger" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'getSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'PUT', path: '', handler: 'saveSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveWhatsAppVoiceChangerSettingsDto) }] },
        { verb: 'PUT', path: 'providers/:provider/credential', handler: 'saveCredential', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveWhatsAppVoiceChangerCredentialDto) }] },
        { verb: 'DELETE', path: 'providers/:provider/credential', handler: 'removeCredential', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'clone', handler: 'cloneVoice', interceptors: () => [FilesInterceptor('files', 10, {
                    storage: diskStorage({
                        destination: tmpdir(),
                        filename: (_req, _file, callback) => callback(null, `wa-voice-clone-${randomUUID()}`),
                    }),
                    limits: { fileSize: 15 * 1024 * 1024, files: 10 },
                    fileFilter: (_req, file, callback) => {
                        const mime = String(file.mimetype || '').toLowerCase();
                        const name = String(file.originalname || '').toLowerCase();
                        const allowed = mime.startsWith('audio/') ||
                            mime.includes('webm') ||
                            mime.includes('ogg') ||
                            mime.includes('mpeg') ||
                            mime.includes('wav') ||
                            mime.includes('mp4') ||
                            /\.(webm|ogg|mp3|wav|m4a|mp4|aac|flac)$/.test(name);
                        callback(allowed ? null : new BadRequestException('Unsupported audio format'), allowed);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'files', name: undefined, pipes: () => [], type: 'Array' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CloneWhatsAppVoiceDto) }] },
        { verb: 'POST', path: 'transform', handler: 'transform', interceptors: () => [FileInterceptor('file', {
                    storage: diskStorage({
                        destination: tmpdir(),
                        filename: (_req, _file, callback) => callback(null, `wa-voice-changer-${randomUUID()}`),
                    }),
                    limits: { fileSize: 25 * 1024 * 1024, files: 1 },
                    fileFilter: (_req, file, callback) => {
                        const mime = String(file.mimetype || '').toLowerCase();
                        const allowed = mime.startsWith('audio/') ||
                            mime.includes('webm') ||
                            mime.includes('ogg') ||
                            mime.includes('mpeg') ||
                            mime.includes('wav') ||
                            mime.includes('mp4');
                        callback(allowed ? null : new BadRequestException('Unsupported audio format'), allowed);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (TransformWhatsAppVoiceDto) }] },
    ],
};
