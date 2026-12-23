// Converted from So7baFit backend/common/cors-origins.ts for JOE13 (see WHATSAPP_PORT.md).
/**
 * CORS is open to any origin (`origin: true` in main.ts / gateways).
 * Kept only for any legacy imports that expect a list helper.
 */
export function resolveCorsOrigins() {
    return true;
}
export function isCorsOriginAllowed(_origin) {
    return true;
}
export function createCorsOriginDelegate() {
    return (_origin, callback) => {
        callback(null, true);
    };
}
