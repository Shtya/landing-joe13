// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-story.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, Res, UseGuards, } from '../../../runtime/nest-common.js';
import { createReadStream } from 'fs';
import { pipeFileToResponse } from '../utils/whatsapp-stream-errors.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { PrepareWhatsAppStoryDto } from '../dto/whatsapp.dto.js';
import { JwtOrMediaTokenGuard } from '../guards/jwt-or-media-token.guard.js';
import { WhatsAppStoryService } from '../services/whatsapp-story.service.js';
/**
 * Adding a chat video to the account's story.
 *
 * Two steps on purpose. `prepare` cuts the video into story-length clips and returns
 * them; `publish` sends them in order. Nothing reaches WhatsApp until the user has
 * seen the parts, which is also what makes a failure mid-sequence recoverable.
 */
export class WhatsAppStoryController {
    constructor(stories) {
        this.stories = stories;
    }
    prepare(req, accountId, body) {
        return this.stories.prepare(req.user, accountId, { attachmentId: body.attachmentId, socialDownloadId: body.socialDownloadId }, body.caption, body.maxPartSeconds);
    }
    get(req, draftId) {
        return this.stories.get(req.user, draftId);
    }
    publish(req, draftId) {
        return this.stories.publish(req.user, draftId);
    }
    remove(req, draftId) {
        return this.stories.remove(req.user, draftId);
    }
    /**
     * Preview playback for one clip, with Range support so the review player can seek.
     *
     * Takes a signed `?token=` as well as a bearer header: the `<video>` element that
     * fetches these bytes cannot set headers.
     */
    async partContent(req, res, draftId, index) {
        const file = await this.stories.resolvePartFile(req.user, draftId, index);
        res.setHeader('Content-Type', file.mimeType);
        res.setHeader('Accept-Ranges', 'bytes');
        // Private: these bytes belong to one user, and the signature in the URL expires.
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
}
/* Converted from the Nest decorators of WhatsAppStoryController; read by lib/whatsapp/runtime. */
WhatsAppStoryController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    inject: [
        { type: () => (WhatsAppStoryService), name: "stories" },
    ],
    routes: [
        { verb: 'POST', path: 'accounts/:accountId/story-drafts', handler: 'prepare', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (PrepareWhatsAppStoryDto) }] },
        { verb: 'GET', path: 'story-drafts/:draftId', handler: 'get', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "draftId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'story-drafts/:draftId/publish', handler: 'publish', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "draftId", pipes: () => [], type: 'String' }] },
        { verb: 'DELETE', path: 'story-drafts/:draftId', handler: 'remove', guards: ["JwtAuthGuard", "RolesGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "draftId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'story-drafts/:draftId/parts/:index/content', handler: 'partContent', guards: ["JwtOrMediaTokenGuard"], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "draftId", pipes: () => [], type: 'String' }, { from: 'param', name: "index", pipes: () => [ParseIntPipe], type: 'Number' }] },
    ],
};
