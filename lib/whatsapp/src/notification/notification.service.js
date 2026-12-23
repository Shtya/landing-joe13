// Converted from So7baFit backend/src/notification/notification.service.ts for JOE13 (see WHATSAPP_PORT.md).
// JOE13 stand-in for So7baFit's NotificationService (the in-app bell). JOE13 has no
// notification centre yet, so saved notifications are skipped. Incoming-message alerts in the
// WhatsApp screen do not depend on this: they come over the WhatsApp socket.
import { Injectable, Logger } from '../../runtime/nest-common.js';
export class NotificationService {
    constructor() {
        this.logger = new Logger('Notifications');
    }
    async create(dto) {
        this.logger.debug(`Skipped in-app notification "${dto?.title || dto?.type || ''}" for ${dto?.userId || 'all'}`);
        return null;
    }
}
/* Converted from the Nest decorators of NotificationService; read by lib/whatsapp/runtime. */
NotificationService.__nest = {
    kind: 'service',
};
