// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-group-receipts.ts for JOE13 (see WHATSAPP_PORT.md).
/** `1234:5@s.whatsapp.net` → `1234@s.whatsapp.net` (drop device suffix). */
export function whatsAppReceiptBaseKey(key) {
    const raw = String(key || '').trim().toLowerCase();
    const [user, server] = raw.split('@');
    const bare = String(user || '').split(':')[0];
    return server ? `${bare}@${server}` : bare;
}
function earliest(a, b) {
    const left = a instanceof Date && !Number.isNaN(a.getTime()) ? a : null;
    const right = b instanceof Date && !Number.isNaN(b.getTime()) ? b : null;
    if (!left)
        return right;
    if (!right)
        return left;
    return left.getTime() <= right.getTime() ? left : right;
}
/**
 * Splits group members into read / delivered-only / remaining, WhatsApp style.
 * `identityOf` maps any member or receipt key (phone JID or LID) to one canonical
 * identity so a LID receipt still matches a phone-JID participant row.
 */
export function buildWhatsAppGroupReceiptView(input) {
    const self = new Set([...input.selfIdentities].filter(Boolean));
    const entries = new Map();
    const ensure = (key, info) => {
        const identity = input.identityOf(key);
        if (!identity || self.has(identity))
            return null;
        let entry = entries.get(identity);
        if (!entry) {
            entry = {
                key,
                name: null,
                phone: null,
                avatarUrl: null,
                deliveredAt: null,
                readAt: null,
                playedAt: null,
            };
            entries.set(identity, entry);
        }
        const details = info || input.describe?.(key);
        if (details) {
            entry.name = entry.name || details.name || null;
            entry.phone = entry.phone || details.phone || null;
            entry.avatarUrl = entry.avatarUrl || details.avatarUrl || null;
        }
        return entry;
    };
    for (const member of input.members || []) {
        if (!member?.key)
            continue;
        ensure(member.key, member);
    }
    let tracked = false;
    for (const receipt of input.receipts || []) {
        if (!receipt?.participantKey)
            continue;
        tracked = true;
        const entry = ensure(receipt.participantKey);
        if (!entry)
            continue;
        entry.deliveredAt = earliest(entry.deliveredAt, receipt.deliveredAt);
        entry.readAt = earliest(entry.readAt, receipt.readAt);
        entry.playedAt = earliest(entry.playedAt, receipt.playedAt);
    }
    const read = [];
    const delivered = [];
    const remaining = [];
    for (const entry of entries.values()) {
        const readAt = entry.readAt || entry.playedAt;
        if (readAt) {
            read.push({ ...entry, readAt, deliveredAt: entry.deliveredAt || readAt });
        }
        else if (entry.deliveredAt) {
            delivered.push(entry);
        }
        else {
            remaining.push(entry);
        }
    }
    const byTime = (field) => (a, b) => (b[field]?.getTime() || 0) - (a[field]?.getTime() || 0);
    read.sort(byTime('readAt'));
    delivered.sort(byTime('deliveredAt'));
    remaining.sort((a, b) => String(a.name || a.phone || a.key).localeCompare(String(b.name || b.phone || b.key)));
    return { total: entries.size, read, delivered, remaining, tracked };
}
