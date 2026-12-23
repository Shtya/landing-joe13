// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-typing-attempts.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Get, Put, Query, Req, UseGuards } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { WhatsAppTypingAttemptsService } from '../services/whatsapp-typing-attempts.service.js';
export class WhatsAppTypingAttemptsController {
    constructor(typingAttempts) {
        this.typingAttempts = typingAttempts;
    }
    /** Scoped like the inbox: account `canView`, and only assigned chats for restricted members. */
    list(req, query) {
        return this.typingAttempts.list(req.user, query);
    }
    /** Chats with typing attempts in the range, same scope as the list. */
    chats(req, query) {
        return this.typingAttempts.chats(req.user, query);
    }
    /** Account `canManage`: minutes without a message before an attempt closes as `no_message`. */
    updateSettings(req, body) {
        return this.typingAttempts.updateSettings(req.user, body);
    }
}
/* Converted from the Nest decorators of WhatsAppTypingAttemptsController; read by lib/whatsapp/runtime. */
WhatsAppTypingAttemptsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/typing-attempts',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (WhatsAppTypingAttemptsService), name: "typingAttempts" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'chats', handler: 'chats', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'PUT', path: 'settings', handler: 'updateSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: 'Object' }] },
    ],
};
