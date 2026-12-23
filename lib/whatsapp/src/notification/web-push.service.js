// Converted from So7baFit backend/src/notification/web-push.service.ts for JOE13 (see WHATSAPP_PORT.md).
// JOE13 stand-in for So7baFit's WebPushService (browser push when the tab is closed).
// Push needs VAPID keys and a subscriptions table; until those are added, pushes are skipped.
import { Injectable } from '../../runtime/nest-common.js';
export class WebPushService {
    async sendToUser(_userId, _payload) {
        return;
    }
}
/* Converted from the Nest decorators of WebPushService; read by lib/whatsapp/runtime. */
WebPushService.__nest = {
    kind: 'service',
};
