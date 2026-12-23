// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-status-history.ts for JOE13 (see WHATSAPP_PORT.md).
import { inflateSync } from 'zlib';
/** Stable id for one history notification, so the same one is not read twice. */
export function historyNotificationKey(note) {
    if (!note)
        return '';
    if (note.fileSha256?.length)
        return `sha:${Buffer.from(note.fileSha256).toString('base64')}`;
    if (note.directPath)
        return `path:${note.directPath}`;
    if (note.initialHistBootstrapInlinePayload?.length) {
        return `inline:${note.syncType ?? ''}:${note.chunkOrder ?? ''}:${note.initialHistBootstrapInlinePayload.length}`;
    }
    return '';
}
/**
 * The story messages (WebMessageInfo) in a decoded HistorySync: its `statusV3Messages`, plus
 * any `status@broadcast` conversation in it (each conversation message wraps the real one).
 */
export function statusMessagesOfHistory(sync, isStatusJid) {
    const out = [];
    const seen = new Set();
    const add = (raw) => {
        const id = String(raw?.key?.id || '');
        if (!raw?.key || !isStatusJid(String(raw.key.remoteJid || '')))
            return;
        const dedupe = `${id}|${raw.key.participant || ''}`;
        if (id && seen.has(dedupe))
            return;
        if (id)
            seen.add(dedupe);
        out.push(raw);
    };
    for (const raw of sync?.statusV3Messages || [])
        add(raw);
    for (const conversation of sync?.conversations || []) {
        if (!isStatusJid(String(conversation?.id || '')))
            continue;
        for (const item of conversation?.messages || [])
            add(item?.message);
    }
    return out;
}
/** Decode a history notification: inline payload when the phone put one in, else download it. */
export async function readHistorySync(note, deps) {
    if (note.initialHistBootstrapInlinePayload?.length) {
        return deps.proto.HistorySync.decode(inflateSync(Buffer.from(note.initialHistBootstrapInlinePayload)));
    }
    return deps.downloadHistory(note, {});
}
