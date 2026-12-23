// Converted from So7baFit backend/src/auth/guard/jwt-auth.guard.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, UnauthorizedException } from '../../../runtime/nest-common.js';
import { AuthGuard } from '../../../runtime/nest-passport.js';
export class JwtAuthGuard extends AuthGuard('jwt') {
    canActivate(ctx) {
        // Browser CORS preflight must not require a JWT.
        const request = ctx.switchToHttp().getRequest();
        if (String(request?.method || '').toUpperCase() === 'OPTIONS') {
            return true;
        }
        return super.canActivate(ctx);
    }
    handleRequest(err, user) {
        if (err || !user)
            throw err || new UnauthorizedException('Authentication failed');
        return user;
    }
}
/* Converted from the Nest decorators of JwtAuthGuard; read by lib/whatsapp/runtime. */
JwtAuthGuard.__nest = {
    kind: 'service',
};
