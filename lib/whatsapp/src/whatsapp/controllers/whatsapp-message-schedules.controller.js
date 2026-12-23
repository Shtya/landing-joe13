// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-message-schedules.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateWhatsAppMessageScheduleDto, UpdateWhatsAppMessageScheduleDto, } from '../dto/whatsapp-schedule.dto.js';
import { WhatsAppMessageSchedulesService } from '../services/whatsapp-message-schedules.service.js';
export class WhatsAppMessageSchedulesController {
    constructor(schedules) {
        this.schedules = schedules;
    }
    create(req, accountId, body) {
        return this.schedules.create(req.user, accountId, body);
    }
    listForAccount(req, accountId) {
        return this.schedules.listForAccount(req.user, accountId);
    }
    listForConversation(req, conversationId) {
        return this.schedules.listForConversation(req.user, conversationId);
    }
    replyGap(req, conversationId) {
        return this.schedules.replyGap(req.user, conversationId);
    }
    getOne(req, scheduleId) {
        return this.schedules.getOne(req.user, scheduleId);
    }
    update(req, scheduleId, body) {
        return this.schedules.update(req.user, scheduleId, body);
    }
    pause(req, scheduleId) {
        return this.schedules.pause(req.user, scheduleId);
    }
    resume(req, scheduleId) {
        return this.schedules.resume(req.user, scheduleId);
    }
    sendNow(req, scheduleId) {
        return this.schedules.sendNow(req.user, scheduleId);
    }
    cancel(req, scheduleId) {
        return this.schedules.cancel(req.user, scheduleId);
    }
}
/* Converted from the Nest decorators of WhatsAppMessageSchedulesController; read by lib/whatsapp/runtime. */
WhatsAppMessageSchedulesController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppMessageSchedulesService), name: "schedules" },
    ],
    routes: [
        { verb: 'POST', path: 'accounts/:accountId/message-schedules', handler: 'create', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppMessageScheduleDto) }] },
        { verb: 'GET', path: 'accounts/:accountId/message-schedules', handler: 'listForAccount', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/message-schedules', handler: 'listForConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/reply-gap', handler: 'replyGap', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'message-schedules/:scheduleId', handler: 'getOne', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }] },
        { verb: 'PATCH', path: 'message-schedules/:scheduleId', handler: 'update', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppMessageScheduleDto) }] },
        { verb: 'POST', path: 'message-schedules/:scheduleId/pause', handler: 'pause', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'message-schedules/:scheduleId/resume', handler: 'resume', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'message-schedules/:scheduleId/send-now', handler: 'sendNow', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }] },
        { verb: 'DELETE', path: 'message-schedules/:scheduleId', handler: 'cancel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "scheduleId", pipes: () => [], type: 'String' }] },
    ],
};
