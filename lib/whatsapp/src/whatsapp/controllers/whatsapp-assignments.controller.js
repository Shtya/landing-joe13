// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-assignments.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Get, Param, Put, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { AssignWhatsAppConversationDto } from '../dto/whatsapp.dto.js';
import { WhatsAppAssignmentService } from '../services/whatsapp-assignment.service.js';
export class WhatsAppAssignmentsController {
    constructor(assignments) {
        this.assignments = assignments;
    }
    change(req, conversationId, body) {
        return this.assignments.changeAssignment(req.user, conversationId, body.userId, body.note);
    }
    history(req, conversationId) {
        return this.assignments.history(req.user, conversationId);
    }
}
/* Converted from the Nest decorators of WhatsAppAssignmentsController; read by lib/whatsapp/runtime. */
WhatsAppAssignmentsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/conversations/:conversationId/assignment',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppAssignmentService), name: "assignments" },
    ],
    routes: [
        { verb: 'PUT', path: '', handler: 'change', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AssignWhatsAppConversationDto) }] },
        { verb: 'GET', path: 'history', handler: 'history', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }] },
    ],
};
