// Converted from So7baFit backend/src/whatsapp/utils/whatsapp-phone-request-gate.ts for JOE13 (see WHATSAPP_PORT.md).
const DEFAULTS = {
    perMinute: 6,
    keyCooldownMs: 10 * 60_000,
    unresponsivePauseMs: 5 * 60_000,
    unresponsiveAfter: 2,
};
const KEY_HISTORY_MAX = 2000;
function shortKey(key) {
    const value = String(key || '');
    return value.length > 16 ? `${value.slice(0, 16)}…` : value;
}
export class PhoneRequestGate {
    constructor(accountId, options = {}) {
        this.accountId = accountId;
        this.sentAt = [];
        this.lastByKey = new Map();
        this.inFlight = new Map();
        this.unanswered = 0;
        this.pausedUntil = 0;
        this.now = options.now || Date.now;
        this.perMinute = options.perMinute ?? DEFAULTS.perMinute;
        this.keyCooldownMs = options.keyCooldownMs ?? DEFAULTS.keyCooldownMs;
        this.unresponsivePauseMs = options.unresponsivePauseMs ?? DEFAULTS.unresponsivePauseMs;
        this.unresponsiveAfter = options.unresponsiveAfter ?? DEFAULTS.unresponsiveAfter;
        this.log = options.log || (() => undefined);
    }
    /**
     * Runs `task` when policy allows. The task resolves `true` when the phone
     * answered and `false` when it did not; a throw counts as a failure.
     * Resolves the outcome — callers never see a skipped request as success.
     */
    async run(kind, key, task, options = {}) {
        const dedupeKey = `${kind}:${key}`;
        const skip = this.skipReason(dedupeKey, options.background === true);
        if (skip) {
            this.record(kind, key, skip);
            return skip;
        }
        const pending = this.inFlight.get(dedupeKey);
        if (pending) {
            this.record(kind, key, 'skipped_duplicate');
            return 'skipped_duplicate';
        }
        const started = this.now();
        this.sentAt.push(started);
        this.lastByKey.delete(dedupeKey);
        this.lastByKey.set(dedupeKey, started);
        while (this.lastByKey.size > KEY_HISTORY_MAX) {
            this.lastByKey.delete(this.lastByKey.keys().next().value);
        }
        const attempt = (async () => {
            try {
                const answered = await task();
                if (answered) {
                    this.unanswered = 0;
                    return 'ok';
                }
                this.noteUnanswered();
                return 'no_response';
            }
            catch {
                this.noteUnanswered();
                return 'failed';
            }
        })();
        this.inFlight.set(dedupeKey, attempt);
        try {
            const outcome = await attempt;
            this.record(kind, key, outcome, this.now() - started);
            return outcome;
        }
        finally {
            this.inFlight.delete(dedupeKey);
        }
    }
    isPaused() {
        return this.now() < this.pausedUntil;
    }
    skipReason(dedupeKey, background) {
        if (background)
            return 'skipped_background';
        const now = this.now();
        if (now < this.pausedUntil)
            return 'skipped_phone_unresponsive';
        const last = this.lastByKey.get(dedupeKey);
        if (last !== undefined && now - last < this.keyCooldownMs)
            return 'skipped_duplicate';
        while (this.sentAt.length && now - this.sentAt[0] >= 60_000)
            this.sentAt.shift();
        if (this.sentAt.length >= this.perMinute)
            return 'skipped_rate_limit';
        return null;
    }
    noteUnanswered() {
        this.unanswered += 1;
        if (this.unanswered >= this.unresponsiveAfter) {
            this.pausedUntil = this.now() + this.unresponsivePauseMs;
            this.unanswered = 0;
            this.log(`[WA] phone_request account=${this.accountId} event=paused reason=phone_unresponsive pauseMs=${this.unresponsivePauseMs}`);
        }
    }
    record(kind, key, outcome, ms) {
        this.log(`[WA] phone_request account=${this.accountId} kind=${kind} key=${shortKey(key)} outcome=${outcome}${ms === undefined ? '' : ` ms=${ms}`}`);
    }
}
