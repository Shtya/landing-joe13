// Converted from So7baFit backend/src/auth/guard/roles.guard.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, ForbiddenException } from '../../../runtime/nest-common.js';
import { Reflector } from '../../../runtime/nest-core.js';
export class RolesGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(ctx) {
        const request = ctx.switchToHttp().getRequest();
        if (String(request?.method || '').toUpperCase() === 'OPTIONS') {
            return true;
        }
        const required = this.reflector.getAllAndOverride('roles', [
            ctx.getHandler(),
            ctx.getClass(),
        ]);
        if (!required?.length)
            return true;
        const req = ctx.switchToHttp().getRequest();
        const user = req.user;
        if (!user)
            throw new ForbiddenException('User not authenticated');
        if (!required.includes(user.role)) {
            throw new ForbiddenException('Insufficient permissions');
        }
        return true;
    }
}
/* Converted from the Nest decorators of RolesGuard; read by lib/whatsapp/runtime. */
RolesGuard.__nest = {
    kind: 'service',
    inject: [
        { type: () => (Reflector), name: "reflector" },
    ],
};
