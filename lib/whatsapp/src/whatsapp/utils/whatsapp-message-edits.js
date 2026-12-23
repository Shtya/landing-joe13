// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-message-edits.ts for JOE13 (see WHATSAPP_PORT.md).
export const WHATSAPP_EDIT_HISTORY_LIMIT = 20;
/** WhatsApp accepts an edit only this long after the message was sent; later ones are dropped silently. */
export const WHATSAPP_EDIT_WINDOW_MINUTES = 15;
export function isWithinWhatsAppEditWindow(sentAt, now = Date.now()) {
    const at = new Date(sentAt ?? NaN).getTime();
    if (!Number.isFinite(at))
        return false;
    return now - at <= WHATSAPP_EDIT_WINDOW_MINUTES * 60_000;
}
function normalizeEntries(value) {
    if (!Array.isArray(value))
        return [];
    return value.filter((entry) => Boolean(entry) &&
        typeof entry === 'object' &&
        typeof entry.text === 'string' &&
        typeof entry.previousText === 'string');
}
/**
 * Returns the history with one more edit appended, or null when nothing changed.
 * The same edit arrives twice from Baileys (upsert + messages.update) and once more as the
 * echo of a CRM edit, so an entry that repeats the latest one is merged instead of appended.
 */
export function appendWhatsAppEditHistory(history, input, limit = WHATSAPP_EDIT_HISTORY_LIMIT) {
    const entries = normalizeEntries(history);
    const text = String(input.text || '').trim();
    const previousText = String(input.previousText || '');
    const last = entries[entries.length - 1];
    if (!text)
        return null;
    if (last && last.text === text && last.previousText === previousText) {
        if (input.by !== 'staff' || last.by === 'staff')
            return null;
        return [...entries.slice(0, -1), { ...last, by: 'staff' }];
    }
    if (previousText.trim() === text)
        return null;
    const editedAt = Number.isFinite(input.editedAt?.getTime?.()) ? input.editedAt : new Date();
    const next = [...entries, { previousText, text, editedAt: editedAt.toISOString(), by: input.by }];
    return next.slice(-Math.max(1, limit));
}
export function whatsAppEditSource(direction, fromMe) {
    if (fromMe || String(direction || '').toLowerCase() === 'outbound')
        return 'phone';
    return 'contact';
}
