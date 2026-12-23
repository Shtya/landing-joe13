// Converted from So7baFit backend/src/meta-whatsapp/controllers/meta-whatsapp.controller.ts for JOE13 (see WHATSAPP_PORT.md).
// JOE13: only the route the WhatsApp chats screen calls (POST /meta-whatsapp/translate),
// copied from So7baFit's MetaWhatsAppController. The rest of Meta WhatsApp was not moved.
import { Body, Controller, Post, UseGuards } from '../../../runtime/nest-common.js';
import { UserRole } from '../../../entities/global.entity.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { TranslateMetaTextDto } from '../dto/meta-whatsapp.dto.js';
import { MetaWhatsAppTranslateService } from '../services/meta-whatsapp-translate.service.js';
export class MetaWhatsAppController {
    constructor(translateService) {
        this.translateService = translateService;
    }
    translateText(dto) {
        const target = dto.targetLang === 'ar' || dto.targetLang === 'en' ? dto.targetLang : undefined;
        return this.translateService.translate(dto.text, target);
    }
}
/* Converted from the Nest decorators of MetaWhatsAppController; read by lib/whatsapp/runtime. */
MetaWhatsAppController.__nest = {
    kind: 'controller',
    prefix: 'meta-whatsapp',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (MetaWhatsAppTranslateService), name: "translateService" },
    ],
    routes: [
        { verb: 'POST', path: 'translate', handler: 'translateText', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'body', name: undefined, pipes: () => [], type: () => (TranslateMetaTextDto) }] },
    ],
};
