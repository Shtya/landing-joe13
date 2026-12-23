// Converted from So7baFit backend/src/ai/ai.util.ts for JOE13 (see WHATSAPP_PORT.md).
export function toNumber(value, fallback = 0) {
    const n = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(n) ? n : fallback;
}
export function roundCost(value) {
    if (!Number.isFinite(value) || value <= 0)
        return 0;
    return Math.round(value * 1e8) / 1e8;
}
export function estimatePromptTokens(prompt, system) {
    const chars = `${system || ''}${prompt || ''}`.length;
    return Math.max(1, Math.ceil(chars / 4));
}
export function estimateUsageCost(params) {
    const pricing = params.pricing || {};
    const promptTokens = Math.max(0, Number(params.promptTokens || 0));
    const completionTokens = Math.max(0, Number(params.completionTokens || 0));
    const imageCount = Math.max(0, Number(params.imageCount || 0));
    const tokenCost = (promptTokens / 1_000_000) * toNumber(pricing.inputPerMillion) +
        (completionTokens / 1_000_000) * toNumber(pricing.outputPerMillion);
    const imageCost = imageCount * toNumber(pricing.imagePerUnit);
    return roundCost(tokenCost + imageCost);
}
export function currentPeriodKey(timeZone = 'Africa/Cairo') {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
    }).formatToParts(new Date());
    const year = parts.find((p) => p.type === 'year')?.value || '1970';
    const month = parts.find((p) => p.type === 'month')?.value || '01';
    return `${year}-${month}`;
}
export function effectiveLimit(limit, safetyBufferPercent) {
    const buffer = Math.min(50, Math.max(0, safetyBufferPercent || 0));
    return roundCost(limit * (1 - buffer / 100));
}
export function usagePercent(used, limit) {
    if (!limit || limit <= 0)
        return 0;
    return Math.min(999, Math.round((used / limit) * 1000) / 10);
}
export function warningLevel(percent, enabled) {
    if (!enabled)
        return null;
    if (percent >= 100)
        return 100;
    if (percent >= 90)
        return 90;
    if (percent >= 80)
        return 80;
    return null;
}
export function resolveWorkspaceId(user) {
    return user?.tenantId || user?.tokenTenantId || user?.adminId || user?.id || null;
}
