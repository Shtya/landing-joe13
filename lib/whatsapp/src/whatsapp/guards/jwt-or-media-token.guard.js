// Converted from So7baFit backend/src/whatsapp/guards/jwt-or-media-token.guard.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, UnauthorizedException, } from '../../../runtime/nest-common.js';
import { AuthGuard } from '../../../runtime/nest-passport.js';
import { statusMediaResourceId, verifyMediaToken } from '../utils/whatsapp-media-signed-url.js';
/**
 * The resource a signed token must be bound to, derived from the route.
 *
 * One story draft holds several clips, so the draft id alone is not specific enough:
 * a token for part 1 must not read part 2. Every other signed route addresses a
 * single object and uses its id as-is.
 */
function signedResourceId(params) {
    const draftId = String(params?.draftId || '');
    if (draftId)
        return `${draftId}:${String(params?.index ?? '')}`;
    const statusId = String(params?.statusId || '');
    if (statusId) {
        return statusMediaResourceId(String(params?.scope || ''), String(params?.accountId || ''), statusId);
    }
    return String(params?.attachmentId || params?.downloadId || '');
}
export class JwtOrMediaTokenGuard extends AuthGuard('jwt') {
    canActivate(ctx) {
        const request = ctx.switchToHttp().getRequest();
        if (String(request?.method || '').toUpperCase() === 'OPTIONS') {
            return true;
        }
        const token = String(request?.query?.token || '');
        if (token) {
            const parsed = verifyMediaToken(token, signedResourceId(request?.params));
            if (!parsed) {
                throw new UnauthorizedException('Invalid or expired media token');
            }
            request.user = { id: parsed.userId };
            request.waMediaToken = true;
            return true;
        }
        return super.canActivate(ctx);
    }
    handleRequest(err, user) {
        if (err || !user) {
            throw err || new UnauthorizedException('Authentication failed');
        }
        return user;
    }
}
/* Converted from the Nest decorators of JwtOrMediaTokenGuard; read by lib/whatsapp/runtime. */
JwtOrMediaTokenGuard.__nest = {
    kind: 'service',
};
