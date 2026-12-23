// Converted from So7baFit backend/src/transcription/transcription.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, BadRequestException, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors, } from '../../runtime/nest-common.js';
import { FileInterceptor } from '../../runtime/platform-express.js';
import { randomUUID } from 'crypto';
import { diskStorage } from '../../runtime/multer.js';
import { tmpdir } from 'os';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guard/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../../entities/global.entity.js';
import { SaveProviderCredentialDto, UpdateTranscriptionDto, EnhanceTranscriptionDto, MemorizeTranscriptionDto, CreateTextTranscriptionDto, SummarizeTranscriptionDto, } from './dto/transcription.dto.js';
import { TranscriptionService } from './transcription.service.js';
const ALLOWED_EXTENSIONS = /\.(mp3|wav|m4a|webm|ogg|mp4)$/i;
const MAX_AUDIO_BYTES = 500 * 1024 * 1024;
export class TranscriptionController {
    constructor(transcriptionService) {
        this.transcriptionService = transcriptionService;
    }
    credentialStatus(provider) {
        return this.transcriptionService.credentialStatus(provider);
    }
    saveCredential(req, provider, dto) {
        return this.transcriptionService.saveCredential(req.user.id, provider, dto.apiKey);
    }
    removeCredential(provider) {
        return this.transcriptionService.removeCredential(provider);
    }
    create(req, file, dto) {
        if (!file)
            throw new BadRequestException('Audio file is required');
        return this.transcriptionService.transcribe(req.user.id, file, dto);
    }
    createFromText(req, dto) {
        return this.transcriptionService.createFromText(req.user.id, dto);
    }
    list(req, limit) {
        return this.transcriptionService.list(req.user.id, Number(limit));
    }
    update(req, id, dto) {
        return this.transcriptionService.update(req.user.id, id, dto.text);
    }
    enhance(req, id, dto) {
        return this.transcriptionService.enhance(req.user, id, dto || {});
    }
    memorize(req, id, dto) {
        return this.transcriptionService.memorize(req.user, id, dto || {});
    }
    summarize(req, id, dto) {
        return this.transcriptionService.summarize(req.user, id, dto || {});
    }
    remove(req, id) {
        return this.transcriptionService.remove(req.user.id, id);
    }
}
/* Converted from the Nest decorators of TranscriptionController; read by lib/whatsapp/runtime. */
TranscriptionController.__nest = {
    kind: 'controller',
    prefix: 'transcriptions',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (TranscriptionService), name: "transcriptionService" },
    ],
    routes: [
        { verb: 'GET', path: 'providers/:provider/credential', handler: 'credentialStatus', params: [{ from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'providers/:provider/credential', handler: 'saveCredential', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveProviderCredentialDto) }] },
        { verb: 'DELETE', path: 'providers/:provider/credential', handler: 'removeCredential', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: '', handler: 'create', interceptors: () => [FileInterceptor('file', {
                    storage: diskStorage({
                        destination: tmpdir(),
                        filename: (_req, _file, callback) => callback(null, `so7bafit-upload-${randomUUID()}`),
                    }),
                    limits: { fileSize: MAX_AUDIO_BYTES, files: 1 },
                    fileFilter: (_req, file, callback) => {
                        const valid = ALLOWED_EXTENSIONS.test(file.originalname);
                        callback(valid ? null : new BadRequestException('Unsupported audio format'), valid);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'from-text', handler: 'createFromText', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateTextTranscriptionDto) }] },
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "limit", pipes: () => [], type: 'String' }] },
        { verb: 'PATCH', path: ':id', handler: 'update', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateTranscriptionDto) }] },
        { verb: 'POST', path: ':id/enhance', handler: 'enhance', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (EnhanceTranscriptionDto) }] },
        { verb: 'POST', path: ':id/memorize', handler: 'memorize', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (MemorizeTranscriptionDto) }] },
        { verb: 'POST', path: ':id/summarize', handler: 'summarize', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SummarizeTranscriptionDto) }] },
        { verb: 'DELETE', path: ':id', handler: 'remove', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }] },
    ],
};
