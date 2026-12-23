// Converted from So7baFit backend/common/cors-origin.ts for JOE13 (see WHATSAPP_PORT.md).
function normalizeOrigin(value) {
    return value.trim().replace(/\/+$/, '').toLowerCase();
}
/** `CORS_ORIGIN` (comma-separated) is the allowlist; null means none is configured. */
export function configuredCorsOrigins(env = process.env, overrideKey) {
    const raw = String((overrideKey && env[overrideKey]) || env.CORS_ORIGIN || env.FRONTEND_URL || '').trim();
    if (!raw || raw === '*')
        return null;
    const origins = raw.split(',').map(normalizeOrigin).filter(Boolean);
    return origins.length ? origins : null;
}
export function isCorsOriginAllowed(origin, env = process.env, overrideKey) {
    // No Origin header: same-origin navigation, server-to-server, or curl — CORS does not apply.
    if (!origin)
        return true;
    const allowlist = configuredCorsOrigins(env, overrideKey);
    if (allowlist)
        return allowlist.includes(normalizeOrigin(origin));
    if (env.NODE_ENV === 'production') {
        return normalizeOrigin(origin) === normalizeOrigin(env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000');
    }
    return true;
}
/**
 * Resolved per request: decorator arguments are evaluated at import time,
 * before ConfigModule has loaded `.env`.
 */
export function corsOriginDelegate(overrideKey) {
    return (origin, callback) => callback(null, isCorsOriginAllowed(origin, process.env, overrideKey));
}
export function corsAllowlistWarning(env = process.env) {
    if (configuredCorsOrigins(env) || env.NODE_ENV === 'production')
        return null;
    return 'CORS_ORIGIN is not set: every browser origin is accepted with credentials. Set CORS_ORIGIN to the dashboard origin(s), comma-separated.';
}
