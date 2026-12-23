// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-attachment-stream.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Controller, Get, Param, Query, Req, Res, UnprocessableEntityException, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtOrMediaTokenGuard } from '../guards/jwt-or-media-token.guard.js';
import { WhatsAppSyncService } from '../services/whatsapp-sync.service.js';
import { streamResolvedAttachment } from '../utils/whatsapp-attachment-stream.js';
import { AUDIO_TRACK_FORMAT, NoAudioTrackError, VOICE_PLAYBACK_FORMAT_M4A, audioTrackFileName, ensureAudioTrackM4a, ensureVoicePlaybackM4a, isVideoAttachment, needsM4aForPlayback, playbackFileName, } from '../utils/whatsapp-voice-playback.js';
export class WhatsAppAttachmentStreamController {
    constructor(sync) {
        this.sync = sync;
    }
    async streamAttachment(req, attachmentId, format, res) {
        const file = req.waMediaToken
            ? await this.sync.resolveDownloadedAttachment(attachmentId)
            : await this.sync.resolveAttachmentFile(req.user, attachmentId);
        // iOS Safari cannot decode WhatsApp's Ogg/Opus voice notes; serve AAC instead.
        if (format === VOICE_PLAYBACK_FORMAT_M4A &&
            (await needsM4aForPlayback(file.absolutePath, file.mimeType))) {
            const absolutePath = await ensureVoicePlaybackM4a(file.absolutePath);
            return streamResolvedAttachment(req, res, { absolutePath, mimeType: 'audio/mp4', fileName: playbackFileName(file.fileName) }, attachmentId);
        }
        // Transcription only needs the sound: send the video's audio track, not the video.
        if (format === AUDIO_TRACK_FORMAT && isVideoAttachment(file.fileName, file.mimeType)) {
            let absolutePath;
            try {
                absolutePath = await ensureAudioTrackM4a(file.absolutePath);
            }
            catch (error) {
                if (error instanceof NoAudioTrackError)
                    throw new UnprocessableEntityException(error.message);
                throw error;
            }
            return streamResolvedAttachment(req, res, { absolutePath, mimeType: 'audio/mp4', fileName: audioTrackFileName(file.fileName) }, attachmentId);
        }
        return streamResolvedAttachment(req, res, file, attachmentId);
    }
}
/* Converted from the Nest decorators of WhatsAppAttachmentStreamController; read by lib/whatsapp/runtime. */
WhatsAppAttachmentStreamController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/attachments',
    guards: ["JwtOrMediaTokenGuard"],
    inject: [
        { type: () => (WhatsAppSyncService), name: "sync" },
    ],
    routes: [
        { verb: 'GET', path: ':attachmentId/content', handler: 'streamAttachment', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }, { from: 'query', name: "format", pipes: () => [], type: 'String' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object', options: { passthrough: true } }] },
    ],
};
