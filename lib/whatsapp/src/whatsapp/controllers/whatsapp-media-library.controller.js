// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-media-library.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, Res, UseGuards, } from '../../../runtime/nest-common.js';
import { createReadStream } from 'fs';
import { promises as fs } from 'fs';
import { pipeFileToResponse } from '../utils/whatsapp-stream-errors.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateWhatsAppLibraryFolderDto, RenameWhatsAppLibraryFolderDto, SaveWhatsAppLibraryAttachmentDto, SaveWhatsAppLibraryVoiceEditDto, SendWhatsAppLibraryItemDto, UpdateWhatsAppLibraryItemDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppMediaLibraryService } from '../services/whatsapp-media-library.service.js';
import { assertSendRateLimit } from '../utils/whatsapp-send-rate-limit.js';
import { isBrowserActiveType } from '../utils/whatsapp-active-types.js';
/** Saved media library — per-user, not scoped to a conversation or an account. */
export class WhatsAppMediaLibraryController {
    constructor(library) {
        this.library = library;
    }
    listFolders(req) {
        return this.library.listFolders(req.user);
    }
    createFolder(req, body) {
        return this.library.createFolder(req.user, body?.name);
    }
    renameFolder(req, folderId, body) {
        return this.library.renameFolder(req.user, folderId, body?.name);
    }
    deleteFolder(req, folderId) {
        return this.library.deleteFolder(req.user, folderId);
    }
    /** `folderId` omitted lists everything; `folderId=root` lists unsorted items. */
    listItems(req, folderId) {
        if (folderId === undefined)
            return this.library.listItems(req.user);
        return this.library.listItems(req.user, folderId === 'root' ? null : folderId);
    }
    saveAttachment(req, body) {
        return this.library.saveAttachment(req.user, body.attachmentId, {
            folderId: body.folderId ?? null,
            title: body.title,
        });
    }
    /** Renders the voice edit and keeps it, without sending anything. */
    saveVoiceEdit(req, body) {
        const { attachmentId, folderId, title, ...editOptions } = body;
        return this.library.saveVoiceEdit(req.user, attachmentId, editOptions, {
            folderId: folderId ?? null,
            title,
        });
    }
    updateItem(req, itemId, body) {
        return this.library.updateItem(req.user, itemId, {
            // `folderId: null` moves an item back to the root, so only skip the key when
            // the client did not send it at all.
            ...(body.title === undefined ? {} : { title: body.title }),
            ...(body.folderId === undefined ? {} : { folderId: body.folderId }),
        });
    }
    deleteItem(req, itemId) {
        return this.library.deleteItem(req.user, itemId);
    }
    /** Inline playback/preview for the library UI. */
    async itemContent(req, res, itemId) {
        const { item, absolutePath } = await this.library.resolveItemFile(req.user, itemId);
        const stat = await fs.stat(absolutePath);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Type', !item.mimeType || isBrowserActiveType(item.mimeType) ? 'application/octet-stream' : item.mimeType);
        res.setHeader('Content-Length', String(stat.size));
        res.setHeader('Accept-Ranges', 'bytes');
        // Private: the response is per-user and the URL carries no signature.
        res.setHeader('Cache-Control', 'private, max-age=600');
        pipeFileToResponse(createReadStream(absolutePath), res);
    }
    sendItem(req, itemId, body) {
        assertSendRateLimit(String(req.user?.id || ''));
        return this.library.sendItem(req.user, itemId, body.conversationId, {
            clientMessageId: body.clientMessageId,
        });
    }
}
/* Converted from the Nest decorators of WhatsAppMediaLibraryController; read by lib/whatsapp/runtime. */
WhatsAppMediaLibraryController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/library',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppMediaLibraryService), name: "library" },
    ],
    routes: [
        { verb: 'GET', path: 'folders', handler: 'listFolders', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'folders', handler: 'createFolder', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppLibraryFolderDto) }] },
        { verb: 'PUT', path: 'folders/:folderId', handler: 'renameFolder', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "folderId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (RenameWhatsAppLibraryFolderDto) }] },
        { verb: 'DELETE', path: 'folders/:folderId', handler: 'deleteFolder', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "folderId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'items', handler: 'listItems', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: "folderId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'items/from-attachment', handler: 'saveAttachment', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveWhatsAppLibraryAttachmentDto) }] },
        { verb: 'POST', path: 'items/from-voice-edit', handler: 'saveVoiceEdit', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveWhatsAppLibraryVoiceEditDto) }] },
        { verb: 'PATCH', path: 'items/:itemId', handler: 'updateItem', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "itemId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppLibraryItemDto) }] },
        { verb: 'DELETE', path: 'items/:itemId', handler: 'deleteItem', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "itemId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'items/:itemId/content', handler: 'itemContent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "itemId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'items/:itemId/send', handler: 'sendItem', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "itemId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SendWhatsAppLibraryItemDto) }] },
    ],
};
