// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-held-receipts.ts for JOE13 (see WHATSAPP_PORT.md).
/**
 * Incoming messages whose "delivered" receipt was held back, grouped per chat.
 * A chat can be addressed by several ids (phone JID, @c.us, @lid), so every alias points to the
 * same bucket. Bounded so a long-running session cannot grow without limit.
 */
export class HeldDeliveryReceipts {
    constructor(normalize = jid => [jid], perChatLimit = 100, chatLimit = 3000) {
        this.normalize = normalize;
        this.perChatLimit = perChatLimit;
        this.chatLimit = chatLimit;
        this.byAlias = new Map();
        this.buckets = new Set();
    }
    aliasesOf(ids) {
        const out = new Set();
        for (const id of ids) {
            const raw = String(id || '').trim();
            if (!raw)
                continue;
            for (const alias of this.normalize(raw))
                if (alias)
                    out.add(alias);
        }
        return out;
    }
    find(aliases) {
        for (const alias of aliases) {
            const bucket = this.byAlias.get(alias);
            if (bucket)
                return bucket;
        }
        return null;
    }
    remove(bucket) {
        for (const alias of bucket.aliases) {
            if (this.byAlias.get(alias) === bucket)
                this.byAlias.delete(alias);
        }
        this.buckets.delete(bucket);
    }
    hold(key, chatAliases = []) {
        if (!key?.remoteJid || !key?.id)
            return;
        const aliases = this.aliasesOf([key.remoteJid, ...chatAliases]);
        let bucket = this.find(aliases);
        if (!bucket) {
            if (this.buckets.size >= this.chatLimit) {
                const oldest = this.buckets.values().next().value;
                if (oldest)
                    this.remove(oldest);
            }
            bucket = { aliases: new Set(), keys: new Map() };
            this.buckets.add(bucket);
        }
        for (const alias of aliases) {
            bucket.aliases.add(alias);
            this.byAlias.set(alias, bucket);
        }
        bucket.keys.delete(key.id);
        bucket.keys.set(key.id, { remoteJid: key.remoteJid, id: key.id, participant: key.participant || undefined });
        while (bucket.keys.size > this.perChatLimit) {
            const first = bucket.keys.keys().next().value;
            if (first === undefined)
                break;
            bucket.keys.delete(first);
        }
    }
    /** Removes and returns the held keys of a chat. */
    take(chatIds) {
        const bucket = this.find(this.aliasesOf(chatIds));
        if (!bucket)
            return [];
        this.remove(bucket);
        return [...bucket.keys.values()];
    }
    count(chatIds) {
        return this.find(this.aliasesOf(chatIds))?.keys.size || 0;
    }
}
