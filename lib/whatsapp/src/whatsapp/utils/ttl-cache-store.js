// Converted from So7baFit backend/src/whatsapp/utils/ttl-cache-store.ts for JOE13 (see WHATSAPP_PORT.md).
/**
 * Bounded in-memory TTL cache implementing Baileys' `CacheStore` contract
 * (`get` / `set` / `del` / `flushAll`). Oldest entries are evicted first.
 */
export class TtlCacheStore {
    constructor(ttlMs, maxEntries, now = Date.now) {
        this.ttlMs = ttlMs;
        this.maxEntries = maxEntries;
        this.now = now;
        this.entries = new Map();
    }
    get(key) {
        const entry = this.entries.get(key);
        if (!entry)
            return undefined;
        if (entry.expiresAt <= this.now()) {
            this.entries.delete(key);
            return undefined;
        }
        return entry.value;
    }
    set(key, value) {
        this.entries.delete(key);
        this.entries.set(key, { value, expiresAt: this.now() + this.ttlMs });
        while (this.entries.size > this.maxEntries) {
            const oldest = this.entries.keys().next().value;
            if (oldest === undefined)
                break;
            this.entries.delete(oldest);
        }
        return true;
    }
    del(key) {
        return this.entries.delete(key);
    }
    flushAll() {
        this.entries.clear();
    }
    get size() {
        return this.entries.size;
    }
}
