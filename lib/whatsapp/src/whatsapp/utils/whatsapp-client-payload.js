// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-client-payload.ts for JOE13 (see WHATSAPP_PORT.md).
import { redactMessagesRawForClient } from './whatsapp-raw-redact.js';
import { resolveOutgoingDisplayFileName } from './whatsapp-display-file-name.js';
import { isWhatsAppViewOnceRaw, stripViewOnceQuotedPreviews, stripViewOnceRawPreview, } from './whatsapp-view-once.js';
/** Staff relations leave the API as a display summary only — never the full User row. */
export function toWhatsAppClientUser(user) {
    if (!user || typeof user !== 'object')
        return null;
    const source = user;
    if (!source.id)
        return null;
    return { id: source.id, name: source.name ?? null, role: source.role ?? null };
}
/** A reply to view-once media must not carry its caption or thumbnail in the quote. */
function hideViewOnceReplyPreview(message) {
    const target = message;
    const raw = stripViewOnceQuotedPreviews(target.raw);
    const quotedViewOnce = raw !== target.raw;
    if (quotedViewOnce)
        target.raw = raw;
    const replyTo = target.replyTo;
    if (!replyTo || typeof replyTo !== 'object')
        return;
    if (!quotedViewOnce && replyTo.isViewOnce !== true && replyTo.type !== 'view_once')
        return;
    target.replyTo = { ...replyTo, isViewOnce: true, text: null, previewDataUrl: null };
}
/**
 * Rows sent before original names were forwarded to `sendMedia` stored the internal
 * storage name (`share_<ms>_<hex>_…`, `<ms>-<rand>.ext`). Show the original part only.
 * Voice notes keep theirs: the `voice-<n>s` tag carries the duration.
 */
function withOriginalFileName(attachment) {
    if (!attachment || typeof attachment !== 'object' || !attachment.fileName)
        return attachment;
    const type = String(attachment.type || '').toLowerCase();
    if (type === 'ptt' || type === 'voice' || /voice-\d/i.test(attachment.fileName))
        return attachment;
    // Always resolve: strips internal storage names and repairs Multer latin1 mojibake.
    const fileName = resolveOutgoingDisplayFileName({
        requested: attachment.fileName,
        storagePath: attachment.fileName,
        type,
    });
    return fileName === attachment.fileName ? attachment : { ...attachment, fileName };
}
/** Mutates and returns `messages`; pass a shallow copy when the entity is persisted afterwards. */
export function prepareMessagesForClient(messages) {
    for (const message of messages || []) {
        if (message)
            hideViewOnceReplyPreview(message);
        if (!message || !isWhatsAppViewOnceRaw(message.raw))
            continue;
        const target = message;
        target.isViewOnce = true;
        target.text = null;
        target.raw = stripViewOnceRawPreview(target.raw);
        if (Array.isArray(target.attachments)) {
            target.attachments = target.attachments.map((attachment) => {
                if (!attachment || typeof attachment !== 'object')
                    return attachment;
                const { previewDataUrl: _preview, thumbnailUrl: _thumb, ...rest } = attachment;
                return { ...rest, viewOnce: true };
            });
        }
    }
    redactMessagesRawForClient(messages);
    for (const message of messages || []) {
        if (message && Array.isArray(message.attachments)) {
            const renamed = message.attachments.map(withOriginalFileName);
            if (renamed.some((item, index) => item !== message.attachments[index])) {
                message.attachments = renamed;
            }
        }
        if (message && message.senderUser !== undefined) {
            message.senderUser = toWhatsAppClientUser(message.senderUser);
        }
    }
    return messages;
}
