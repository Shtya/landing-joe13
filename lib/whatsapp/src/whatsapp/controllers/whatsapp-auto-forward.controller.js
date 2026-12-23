// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-auto-forward.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateWhatsAppAutoForwardRuleDto, UpdateWhatsAppAutoForwardRuleDto, } from '../dto/whatsapp-auto-forward.dto.js';
import { WhatsAppAutoForwardService } from '../services/whatsapp-auto-forward.service.js';
export class WhatsAppAutoForwardController {
    constructor(autoForward) {
        this.autoForward = autoForward;
    }
    list(req, accountId) {
        return this.autoForward.listForAccount(req.user, accountId);
    }
    create(req, accountId, body) {
        return this.autoForward.create(req.user, accountId, body);
    }
    update(req, ruleId, body) {
        return this.autoForward.update(req.user, ruleId, body);
    }
    remove(req, ruleId) {
        return this.autoForward.remove(req.user, ruleId);
    }
}
/* Converted from the Nest decorators of WhatsAppAutoForwardController; read by lib/whatsapp/runtime. */
WhatsAppAutoForwardController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppAutoForwardService), name: "autoForward" },
    ],
    routes: [
        { verb: 'GET', path: 'accounts/:accountId/auto-forward-rules', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/auto-forward-rules', handler: 'create', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppAutoForwardRuleDto) }] },
        { verb: 'PATCH', path: 'auto-forward-rules/:ruleId', handler: 'update', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "ruleId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppAutoForwardRuleDto) }] },
        { verb: 'DELETE', path: 'auto-forward-rules/:ruleId', handler: 'remove', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "ruleId", pipes: () => [], type: 'String' }] },
    ],
};
