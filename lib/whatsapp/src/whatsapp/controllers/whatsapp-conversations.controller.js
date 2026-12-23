// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-conversations.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors, } from '../../../runtime/nest-common.js';
import { FileInterceptor } from '../../../runtime/platform-express.js';
import { diskStorage } from '../../../runtime/multer.js';
import * as fs from 'fs';
import * as path from 'path';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { assertSendRateLimit, assertVoicePreviewRateLimit, } from '../utils/whatsapp-send-rate-limit.js';
import { CreateWhatsAppConversationNoteDto, CreateWhatsAppMessageGroupDto, DeleteWhatsAppMessageDto, DeleteWhatsAppPendingUploadDto, EditWhatsAppMessageDto, ForwardWhatsAppMessageDto, OpenWhatsAppConversationDto, ReactWhatsAppMessageDto, RenameWhatsAppMessageGroupDto, SendWhatsAppMessageDto, SendWhatsAppPresenceDto, SetWhatsAppConversationArchivedDto, SetWhatsAppConversationFavoriteDto, SetWhatsAppConversationKeepInTouchDto, SetWhatsAppConversationMutedDto, SetWhatsAppConversationPinnedDto, ShareWhatsAppMessagesAsOriginalDto, ToggleWhatsAppMessageDto, WhatsAppMessageGroupMessagesDto, WhatsAppVoiceEditDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppAccessService } from '../services/whatsapp-access.service.js';
import { WhatsAppMessageGroupsService } from '../services/whatsapp-message-groups.service.js';
import { WhatsAppSyncService } from '../services/whatsapp-sync.service.js';
import { WhatsAppVoiceEditorService } from '../services/whatsapp-voice-editor.service.js';
import { commitConvertedVoiceOgg, ensureWhatsAppVoiceOgg, looksLikeOutgoingVoiceUpload, } from '../utils/whatsapp-voice-ogg.js';
import { signMediaToken, signedMediaPath } from '../utils/whatsapp-media-signed-url.js';
import { sanitizeDisplayFileName } from '../utils/whatsapp-display-file-name.js';
import { isBrowserActiveType } from '../utils/whatsapp-active-types.js';
const mediaRoot = () => path.resolve(process.env.WHATSAPP_MEDIA_ROOT ||
    path.join(process.cwd(), 'storage', 'whatsapp-media'));
const allowedMediaTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/bmp',
    'image/x-ms-bmp',
    'image/heic',
    'image/heif',
    'image/tiff',
    'image/x-tiff',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo',
    'video/3gpp',
    'audio/mpeg',
    'audio/ogg',
    'audio/ogg;codecs=opus',
    'audio/mp4',
    'audio/webm',
    'audio/webm;codecs=opus',
    'audio/wav',
    'audio/aac',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);
/** One name per format: Windows/Chrome report zip as x-zip-compressed, others as x-zip. */
const MIME_ALIASES = {
    'application/x-zip-compressed': 'application/zip',
    'application/x-zip': 'application/zip',
    'multipart/x-zip': 'application/zip',
    'application/x-rar': 'application/vnd.rar',
    'application/x-rar-compressed': 'application/vnd.rar',
    // Audio: Windows / Chrome name .m4a files audio/x-m4a (Sound Recorder, iPhone voice memos),
    // and other systems use their own old names for the same formats.
    'audio/x-m4a': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'audio/mp4a-latm': 'audio/mp4',
    'audio/x-mp4': 'audio/mp4',
    'audio/mp3': 'audio/mpeg',
    'audio/x-mp3': 'audio/mpeg',
    'audio/x-mpeg': 'audio/mpeg',
    'audio/mpeg3': 'audio/mpeg',
    'audio/x-mpeg-3': 'audio/mpeg',
    'audio/x-wav': 'audio/wav',
    'audio/wave': 'audio/wav',
    'audio/vnd.wave': 'audio/wav',
    'audio/x-aac': 'audio/aac',
    'audio/opus': 'audio/ogg',
    'audio/x-opus+ogg': 'audio/ogg',
};
/** Extension → type for documents the browser sent without a useful type. */
const DOCUMENT_EXTENSION_TYPES = {
    zip: 'application/zip',
    rar: 'application/vnd.rar',
    '7z': 'application/x-7z-compressed',
    gz: 'application/gzip',
    tar: 'application/x-tar',
    txt: 'text/plain',
    csv: 'text/csv',
    json: 'application/json',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    apk: 'application/vnd.android.package-archive',
    rtf: 'application/rtf',
    odt: 'application/vnd.oasis.opendocument.text',
    ods: 'application/vnd.oasis.opendocument.spreadsheet',
};
/**
 * The type an outgoing upload is stored and sent with, or null to refuse it. WhatsApp sends any
 * file as a document (zip, rar, apk, txt, html…), so beyond the image/video/audio list every
 * application/* and text/* type is accepted. Types a browser would run (html, svg, js…) are kept
 * as application/octet-stream, so they are only ever downloaded from our domain, never opened.
 */
export function resolveOutgoingUploadMime(rawMime, originalName) {
    let mime = String(rawMime || '')
        .toLowerCase()
        .replace(/\s+/g, '');
    mime = MIME_ALIASES[mime] || mime;
    const extension = path.extname(String(originalName || '')).slice(1).toLowerCase();
    if (!mime || mime === 'application/octet-stream') {
        mime = inferOutgoingMediaMime(originalName) || DOCUMENT_EXTENSION_TYPES[extension] || 'application/octet-stream';
    }
    const base = mime.split(';')[0];
    if (isBrowserActiveType(base) || /^(html?|xhtml|svgz?|xml|js|mjs)$/.test(extension)) {
        return 'application/octet-stream';
    }
    if (allowedMediaTypes.has(mime) ||
        [...allowedMediaTypes].some(type => mime === type.replace(/\s+/g, '') || mime.startsWith(`${type};`))) {
        return mime;
    }
    if (base.startsWith('application/') || base.startsWith('text/'))
        return base;
    return null;
}
function inferOutgoingMediaMime(originalName) {
    const lower = String(originalName || '').toLowerCase();
    if (/\.jpe?g$/i.test(lower))
        return 'image/jpeg';
    if (/\.png$/i.test(lower))
        return 'image/png';
    if (/\.webp$/i.test(lower))
        return 'image/webp';
    if (/\.gif$/i.test(lower))
        return 'image/gif';
    if (/\.bmp$/i.test(lower))
        return 'image/bmp';
    if (/\.heic$/i.test(lower))
        return 'image/heic';
    if (/\.heif$/i.test(lower))
        return 'image/heif';
    if (/\.tiff?$/i.test(lower))
        return 'image/tiff';
    if (/\.mp4$/i.test(lower))
        return 'video/mp4';
    if (/\.webm$/i.test(lower))
        return 'video/webm';
    if (/\.mov$/i.test(lower))
        return 'video/quicktime';
    if (/\.m4v$/i.test(lower))
        return 'video/mp4';
    if (/\.3gp$/i.test(lower))
        return 'video/3gpp';
    if (/\.avi$/i.test(lower))
        return 'video/x-msvideo';
    if (/\.pdf$/i.test(lower))
        return 'application/pdf';
    if (/\.m4a$/i.test(lower))
        return 'audio/mp4';
    if (/\.mp3$/i.test(lower))
        return 'audio/mpeg';
    if (/\.(ogg|opus|oga)$/i.test(lower))
        return 'audio/ogg';
    if (/\.wav$/i.test(lower))
        return 'audio/wav';
    if (/\.aac$/i.test(lower))
        return 'audio/aac';
    return null;
}
export class WhatsAppConversationsController {
    constructor(sync, access, messageGroups, voiceEditor) {
        this.sync = sync;
        this.access = access;
        this.messageGroups = messageGroups;
        this.voiceEditor = voiceEditor;
    }
    unreadTotal(req) {
        return this.access.getUnreadTotal(req.user);
    }
    /**
     * Every chat's name, number and photo, small enough to keep on the device so chat search
     * finds anyone at once (not only the chats loaded in the list). `updatedSince` returns only
     * what changed, deleted chats included, so the copy on the device stays current.
     */
    conversationDirectory(req, accountId, updatedSince = '') {
        return this.sync.conversationDirectory(req.user, accountId, updatedSince);
    }
    listConversations(req, accountId, page = '1', limit = '50', search = '', filter = 'all', assignedUserId = '', kind = '', updatedSince = '') {
        return this.sync.listConversations(req.user, accountId, Number(page), Number(limit), search, filter, assignedUserId, kind, updatedSince);
    }
    /** "Check connection": is this person reachable right now (online, ticks on your last message). */
    checkReachability(req, conversationId) {
        return this.sync.checkConversationReachability(req.user, conversationId);
    }
    /** One person's card for the side panel (a group member): name, photo, number, their chat. */
    getPersonCard(req, accountId, waId) {
        return this.sync.getPersonCard(req.user, accountId, waId);
    }
    openConversation(req, accountId, body) {
        const chatId = String(body?.chatId || '').trim();
        if (!chatId) {
            throw new BadRequestException('chatId is required');
        }
        return this.sync.openConversationByChatId(req.user, accountId, chatId, {
            title: body?.title || null,
        });
    }
    setFavorite(req, conversationId, body) {
        return this.sync.setConversationFavorite(req.user, conversationId, Boolean(body.isFavorite));
    }
    /** "Keep in touch": remind me to reach out to this person every `days` days (null/0 = stop). */
    setKeepInTouch(req, conversationId, body) {
        return this.sync.setConversationKeepInTouch(req.user, conversationId, body?.days ?? null, body?.group);
    }
    setPinned(req, conversationId, body) {
        return this.sync.setConversationPinned(req.user, conversationId, Boolean(body.isPinned));
    }
    setArchived(req, conversationId, body) {
        return this.sync.setConversationArchived(req.user, conversationId, Boolean(body.isArchived));
    }
    deleteConversation(req, conversationId) {
        return this.sync.deleteConversation(req.user, conversationId);
    }
    notifyState(req, conversationId) {
        return this.sync.getConversationNotifyState(req.user, conversationId);
    }
    setMuted(req, conversationId, body) {
        let mutedUntil = body.mutedUntil;
        if (body.isMuted && body.durationMinutes != null && !mutedUntil) {
            const minutes = Number(body.durationMinutes);
            if (Number.isFinite(minutes) && minutes > 0) {
                mutedUntil = new Date(Date.now() + minutes * 60_000);
            }
        }
        return this.sync.setConversationMuted(req.user, conversationId, Boolean(body.isMuted), mutedUntil);
    }
    syncContacts(req, accountId) {
        return this.sync.syncContacts(req.user, accountId);
    }
    syncChats(req, accountId, limit = '500') {
        return this.sync.syncChats(req.user, accountId, Math.min(Math.max(Number(limit) || 500, 1), 2000));
    }
    listGroups(req, accountId) {
        return this.sync.listGroups(req.user, accountId);
    }
    groupDetails(req, accountId, groupId, refresh) {
        return this.sync.getGroupDetails(req.user, accountId, groupId, refresh === 'true');
    }
    listMessages(req, conversationId, before, limit = '100', live, starredOnly, importantOnly, pinnedOnly, q) {
        // Opt-in only. Omitting `live` used to default ON and hit the phone on GET.
        const allowLivePull = ['1', 'true', 'yes'].includes(String(live || '').toLowerCase());
        const onlyImportant = ['1', 'true', 'yes'].includes(String(starredOnly || importantOnly || '').toLowerCase());
        const onlyPinned = ['1', 'true', 'yes'].includes(String(pinnedOnly || '').toLowerCase());
        return this.sync.listMessages(req.user, conversationId, before, Math.min(Math.max(Number(limit) || 100, 1), 500), {
            allowLivePull: allowLivePull && !onlyImportant && !onlyPinned && !String(q || '').trim(),
            starredOnly: onlyImportant,
            pinnedOnly: onlyPinned,
            search: String(q || '').trim() || undefined,
        });
    }
    reactToMessage(req, conversationId, messageId, body) {
        return this.sync.reactToMessage(req.user, conversationId, messageId, body.emoji);
    }
    /** Ask the phone again for a message saved as "not supported", and store it if it reads now. */
    refetchMessage(req, conversationId, messageId) {
        return this.sync.refetchUnsupportedMessage(req.user, conversationId, messageId);
    }
    forwardMessage(req, conversationId, messageId, body) {
        return this.sync.forwardMessage(req.user, conversationId, messageId, body.targetConversationId);
    }
    /** Send selected messages as new outbound messages (images/text) — not WhatsApp forward. */
    shareMessagesAsOriginal(req, conversationId, body) {
        return this.sync.shareMessagesAsOriginal(req.user, conversationId, body.messageIds, body.targetConversationId);
    }
    starMessage(req, conversationId, messageId, body) {
        return this.sync.starMessage(req.user, conversationId, messageId, body.enabled);
    }
    pinMessage(req, conversationId, messageId, body) {
        return this.sync.pinMessage(req.user, conversationId, messageId, body.enabled);
    }
    deleteMessage(req, conversationId, messageId, body) {
        return this.sync.deleteMessage(req.user, conversationId, messageId, body.mode);
    }
    messageLocation(req, conversationId, messageId) {
        return this.sync.getMessageLocation(req.user, conversationId, messageId);
    }
    messageInfo(req, conversationId, messageId) {
        return this.sync.getMessageInfo(req.user, conversationId, messageId);
    }
    syncLatest(req, conversationId, limit = '100', force) {
        const forceSync = ['1', 'true', 'yes'].includes(String(force || '').toLowerCase());
        return this.sync.syncConversation(req.user, conversationId, 'latest', Number(limit), {
            force: forceSync,
        });
    }
    syncOlder(req, conversationId, limit = '100', force) {
        const forceSync = ['1', 'true', 'yes'].includes(String(force || '').toLowerCase());
        return this.sync.syncConversation(req.user, conversationId, 'older', Number(limit), {
            force: forceSync,
        });
    }
    markRead(req, conversationId, manual) {
        return this.sync.markConversationRead(req.user, conversationId, manual === 'true');
    }
    markUnread(req, conversationId) {
        return this.sync.markConversationUnread(req.user, conversationId);
    }
    /**
     * Re-fetch profile picture from WhatsApp.
     * Body/query `quality=full` → Baileys profilePictureUrl(jid, 'image')
     * (WA IQ xmlns w:profile:picture, type image) for the large CDN URL.
     * Default is preview (small thumb used in the inbox).
     */
    refreshAvatar(req, conversationId, body) {
        const raw = String(body?.quality || req.query?.quality || '')
            .toLowerCase()
            .trim();
        const quality = raw === 'full' || raw === 'image' ? 'full' : 'preview';
        return this.sync.refreshConversationAvatar(req.user, conversationId, {
            quality,
        });
    }
    sendPresence(req, conversationId, body) {
        return this.sync.sendConversationPresence(req.user, conversationId, body?.state || 'composing');
    }
    listNotes(req, conversationId) {
        return this.sync.listConversationNotes(req.user, conversationId);
    }
    createNote(req, conversationId, body) {
        return this.sync.createConversationNote(req.user, conversationId, body.text);
    }
    listMessageGroups(req, conversationId) {
        return this.messageGroups.list(req.user, conversationId);
    }
    messageGroupMembership(req, conversationId) {
        return this.messageGroups.membershipMap(req.user, conversationId);
    }
    createMessageGroup(req, conversationId, body) {
        return this.messageGroups.create(req.user, conversationId, body.name);
    }
    renameMessageGroup(req, conversationId, groupId, body) {
        return this.messageGroups.rename(req.user, conversationId, groupId, body.name);
    }
    deleteMessageGroup(req, conversationId, groupId) {
        return this.messageGroups.remove(req.user, conversationId, groupId);
    }
    listMessageGroupMessages(req, conversationId, groupId) {
        return this.messageGroups.listGroupMessages(req.user, conversationId, groupId);
    }
    addMessagesToGroup(req, conversationId, groupId, body) {
        return this.messageGroups.addMessages(req.user, conversationId, groupId, body.messageIds);
    }
    removeMessagesFromGroup(req, conversationId, groupId, body) {
        return this.messageGroups.removeMessages(req.user, conversationId, groupId, body.messageIds);
    }
    send(req, conversationId, body) {
        assertSendRateLimit(String(req.user?.id || ''));
        if (body.type === 'text') {
            if (!body.text?.trim())
                throw new BadRequestException('Message text is required');
            return this.sync.sendText(req.user, conversationId, body.text.trim(), body.quotedProviderMessageId, body.clientMessageId, undefined, body.mentions);
        }
        if (body.type === 'contact') {
            return this.sync.sendContact(req.user, conversationId, {
                displayName: body.contact?.displayName || body.text || 'Contact',
                phoneNumber: body.contact?.phoneNumber || '',
                waId: body.contact?.waId,
            });
        }
        if (!body.fileId)
            throw new BadRequestException('Media fileId is required');
        return this.sync.sendMedia(req.user, conversationId, {
            type: body.type,
            fileId: body.fileId,
            fileName: body.fileName,
            caption: body.caption,
            quotedProviderMessageId: body.quotedProviderMessageId,
            clientMessageId: body.clientMessageId,
        });
    }
    editMessage(req, conversationId, messageId, body) {
        return this.sync.editMessageText(req.user, conversationId, messageId, body.text);
    }
    async upload(req, accountId, file) {
        assertSendRateLimit(String(req.user?.id || ''));
        await this.access.assertAccountPermission(req.user, accountId, 'canUse');
        if (!file)
            throw new BadRequestException('File is required');
        // Prefer an explicit UTF-8 name from the client; Multer's originalname is often latin1 mojibake.
        const displayName = sanitizeDisplayFileName(req?.body?.fileName) ||
            sanitizeDisplayFileName(file.originalname) ||
            file.originalname ||
            'document';
        let storedPath = file.path;
        let storedName = displayName;
        let mimeType = file.mimetype;
        if (looksLikeOutgoingVoiceUpload(displayName, file.mimetype)) {
            try {
                const converted = await ensureWhatsAppVoiceOgg(file.path, {
                    mimeType: file.mimetype,
                    fileName: displayName,
                });
                const committed = await commitConvertedVoiceOgg(converted.filePath, file.path);
                await converted.cleanup?.();
                storedPath = committed.sendPath;
                storedName = committed.fileName;
                mimeType = converted.mimeType;
            }
            catch (error) {
                await fs.promises.rm(file.path, { force: true }).catch(() => undefined);
                const detail = error instanceof Error ? error.message : String(error);
                throw new BadRequestException(`Could not prepare voice upload for WhatsApp (${detail}). Ensure FFmpeg is installed on the server.`);
            }
        }
        const stat = await fs.promises.stat(storedPath);
        return {
            fileId: path.relative(mediaRoot(), storedPath).replace(/\\/g, '/'),
            fileName: storedName,
            mimeType,
            size: stat.size,
        };
    }
    async deletePendingUpload(req, accountId, body) {
        await this.access.assertAccountPermission(req.user, accountId, 'canUse');
        const fileId = String(body.fileId || '').trim().replace(/\\/g, '/');
        if (!fileId)
            throw new BadRequestException('Media fileId is required');
        if (fileId.includes('..') || path.isAbsolute(fileId) || fileId.startsWith('/')) {
            throw new BadRequestException('Invalid media fileId');
        }
        const userRoot = path.resolve(mediaRoot(), 'outgoing', String(accountId), String(req.user?.id || 'invalid'));
        const filePath = path.resolve(mediaRoot(), fileId);
        // Must be a file *inside* the user outgoing folder — never the folder itself.
        if (!filePath.startsWith(`${userRoot}${path.sep}`)) {
            throw new BadRequestException('Invalid media fileId');
        }
        await fs.promises.rm(filePath, { force: true });
        return { deleted: true };
    }
    downloadAttachment(req, attachmentId) {
        return this.sync.downloadAttachment(req.user, attachmentId);
    }
    /** Duration + available options, so the voice editor can open without guessing. */
    voiceEditSource(req, attachmentId) {
        return this.voiceEditor.describeSource(req.user, attachmentId);
    }
    /** Renders the edit and streams it back as mp3 so the user can hear it before sending. */
    async voiceEditPreview(req, res, attachmentId, body) {
        assertVoicePreviewRateLimit(String(req.user?.id || ''));
        const prepared = await this.voiceEditor.render(req.user, attachmentId, body, 'mp3');
        try {
            const audio = await fs.promises.readFile(prepared.filePath);
            res.setHeader('Content-Type', prepared.mimeType);
            res.setHeader('Content-Length', String(audio.length));
            res.setHeader('Cache-Control', 'no-store');
            res.end(audio);
        }
        finally {
            await prepared.cleanup();
        }
    }
    sendAttachmentAsVoice(req, conversationId, attachmentId, body) {
        assertSendRateLimit(String(req.user?.id || ''));
        return this.voiceEditor.send(req.user, conversationId, attachmentId, body, body?.clientMessageId);
    }
    async signedAttachmentUrl(req, attachmentId) {
        // Signing does not depend on the bytes being on disk, and the content route
        // pulls from WhatsApp on demand. Awaiting the full download here meant the
        // <video> element could not even mount until the whole file had landed.
        const attachment = await this.sync.assertAttachmentVisible(req.user, attachmentId);
        this.sync.warmAttachment(req.user, attachmentId, attachment);
        const signed = signMediaToken(attachmentId, String(req.user?.id || ''));
        return {
            url: signedMediaPath(attachmentId, signed.token),
            expiresAt: signed.expiresAt,
        };
    }
    /** One round trip for a screenful of media instead of one per bubble. */
    async signedAttachmentUrls(req, body) {
        const ids = [
            ...new Set((Array.isArray(body?.attachmentIds) ? body.attachmentIds : [])
                .map((id) => String(id || '').trim())
                .filter(Boolean)),
        ].slice(0, 60);
        const userId = String(req.user?.id || '');
        const visible = await this.sync.visibleAttachmentsById(req.user, ids);
        const items = ids
            .filter((attachmentId) => visible.has(attachmentId))
            .map((attachmentId) => {
            this.sync.warmAttachment(req.user, attachmentId, visible.get(attachmentId));
            const signed = signMediaToken(attachmentId, userId);
            return {
                attachmentId,
                url: signedMediaPath(attachmentId, signed.token),
                expiresAt: signed.expiresAt,
            };
        });
        return { items };
    }
}
/* Converted from the Nest decorators of WhatsAppConversationsController; read by lib/whatsapp/runtime. */
WhatsAppConversationsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppSyncService), name: "sync" },
        { type: () => (WhatsAppAccessService), name: "access" },
        { type: () => (WhatsAppMessageGroupsService), name: "messageGroups" },
        { type: () => (WhatsAppVoiceEditorService), name: "voiceEditor" },
    ],
    routes: [
        { verb: 'GET', path: 'unread', handler: 'unreadTotal', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'accounts/:accountId/conversations/directory', handler: 'conversationDirectory', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "updatedSince", pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'accounts/:accountId/conversations', handler: 'listConversations', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "page", pipes: () => [], type: 'Object' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }, { from: 'query', name: "search", pipes: () => [], type: 'Object' }, { from: 'query', name: "filter", pipes: () => [], type: 'Object' }, { from: 'query', name: "assignedUserId", pipes: () => [], type: 'Object' }, { from: 'query', name: "kind", pipes: () => [], type: 'Object' }, { from: 'query', name: "updatedSince", pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'conversations/:conversationId/reachability', handler: 'checkReachability', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'accounts/:accountId/people/:waId', handler: 'getPersonCard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "waId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/conversations/open', handler: 'openConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (OpenWhatsAppConversationDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/favorite', handler: 'setFavorite', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetWhatsAppConversationFavoriteDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/keep-in-touch', handler: 'setKeepInTouch', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetWhatsAppConversationKeepInTouchDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/pin', handler: 'setPinned', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetWhatsAppConversationPinnedDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/archive', handler: 'setArchived', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetWhatsAppConversationArchivedDto) }] },
        { verb: 'DELETE', path: 'conversations/:conversationId', handler: 'deleteConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/notify-state', handler: 'notifyState', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'conversations/:conversationId/mute', handler: 'setMuted', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetWhatsAppConversationMutedDto) }] },
        { verb: 'POST', path: 'accounts/:accountId/sync/contacts', handler: 'syncContacts', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/sync/chats', handler: 'syncChats', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'accounts/:accountId/groups', handler: 'listGroups', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'accounts/:accountId/groups/:groupId', handler: 'groupDetails', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }, { from: 'query', name: "refresh", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages', handler: 'listMessages', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'query', name: "before", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }, { from: 'query', name: "live", pipes: () => [], type: 'String' }, { from: 'query', name: "starredOnly", pipes: () => [], type: 'String' }, { from: 'query', name: "importantOnly", pipes: () => [], type: 'String' }, { from: 'query', name: "pinnedOnly", pipes: () => [], type: 'String' }, { from: 'query', name: "q", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'conversations/:conversationId/messages/:messageId/reaction', handler: 'reactToMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReactWhatsAppMessageDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/messages/:messageId/refetch', handler: 'refetchMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/messages/:messageId/forward', handler: 'forwardMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ForwardWhatsAppMessageDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/messages/share-as-original', handler: 'shareMessagesAsOriginal', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ShareWhatsAppMessagesAsOriginalDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/messages/:messageId/star', handler: 'starMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ToggleWhatsAppMessageDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/messages/:messageId/pin', handler: 'pinMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ToggleWhatsAppMessageDto) }] },
        { verb: 'DELETE', path: 'conversations/:conversationId/messages/:messageId', handler: 'deleteMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (DeleteWhatsAppMessageDto) }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages/:messageId/location', handler: 'messageLocation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages/:messageId/info', handler: 'messageInfo', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/sync/latest', handler: 'syncLatest', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }, { from: 'query', name: "force", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/sync/older', handler: 'syncOlder', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }, { from: 'query', name: "force", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/read', handler: 'markRead', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'query', name: "manual", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/unread', handler: 'markUnread', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/avatar/refresh', handler: 'refreshAvatar', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'conversations/:conversationId/presence', handler: 'sendPresence', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SendWhatsAppPresenceDto) }] },
        { verb: 'GET', path: 'conversations/:conversationId/notes', handler: 'listNotes', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/notes', handler: 'createNote', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppConversationNoteDto) }] },
        { verb: 'GET', path: 'conversations/:conversationId/message-groups', handler: 'listMessageGroups', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/message-groups/membership', handler: 'messageGroupMembership', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/message-groups', handler: 'createMessageGroup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppMessageGroupDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/message-groups/:groupId', handler: 'renameMessageGroup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (RenameWhatsAppMessageGroupDto) }] },
        { verb: 'DELETE', path: 'conversations/:conversationId/message-groups/:groupId', handler: 'deleteMessageGroup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/message-groups/:groupId/messages', handler: 'listMessageGroupMessages', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/message-groups/:groupId/messages', handler: 'addMessagesToGroup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (WhatsAppMessageGroupMessagesDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/message-groups/:groupId/messages/remove', handler: 'removeMessagesFromGroup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "groupId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (WhatsAppMessageGroupMessagesDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/messages', handler: 'send', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SendWhatsAppMessageDto) }] },
        { verb: 'PUT', path: 'conversations/:conversationId/messages/:messageId', handler: 'editMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (EditWhatsAppMessageDto) }] },
        { verb: 'POST', path: 'accounts/:accountId/media', handler: 'upload', interceptors: () => [FileInterceptor('file', {
                    storage: diskStorage({
                        destination: (req, _file, callback) => {
                            const destination = path.join(mediaRoot(), 'outgoing', String(req.params?.accountId || 'invalid'), String(req.user?.id || 'invalid'));
                            fs.mkdirSync(destination, { recursive: true });
                            callback(null, destination);
                        },
                        filename: (_req, file, callback) => {
                            const extension = path.extname(file.originalname).slice(0, 12);
                            const voiceMatch = String(file.originalname || '').match(/voice-(\d+)s/i);
                            const voiceTag = voiceMatch ? `-voice-${voiceMatch[1]}s` : '';
                            callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${voiceTag}${extension}`);
                        },
                    }),
                    limits: { fileSize: 64 * 1024 * 1024 },
                    fileFilter: (_req, file, callback) => {
                        const resolved = resolveOutgoingUploadMime(file.mimetype, String(file.originalname || ''));
                        if (!resolved) {
                            return callback(new BadRequestException(`Unsupported WhatsApp media type (${file.mimetype || 'unknown'})`), false);
                        }
                        file.mimetype = resolved;
                        callback(null, true);
                    },
                })], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'file', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'DELETE', path: 'accounts/:accountId/media', handler: 'deletePendingUpload', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (DeleteWhatsAppPendingUploadDto) }] },
        { verb: 'POST', path: 'attachments/:attachmentId/download', handler: 'downloadAttachment', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'attachments/:attachmentId/voice-edit', handler: 'voiceEditSource', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'attachments/:attachmentId/voice-edit/preview', handler: 'voiceEditPreview', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'res', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (WhatsAppVoiceEditDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/attachments/:attachmentId/send-as-voice', handler: 'sendAttachmentAsVoice', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (WhatsAppVoiceEditDto) }] },
        { verb: 'GET', path: 'attachments/:attachmentId/signed-url', handler: 'signedAttachmentUrl', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "attachmentId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'attachments/signed-urls', handler: 'signedAttachmentUrls', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
    ],
};
