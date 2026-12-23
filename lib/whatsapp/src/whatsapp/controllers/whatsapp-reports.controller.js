// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-reports.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Controller, Get, Param, Query, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { WhatsAppAccessService } from '../services/whatsapp-access.service.js';
import { WhatsAppAuditService } from '../services/whatsapp-audit.service.js';
import { WhatsAppReportsService } from '../services/whatsapp-reports.service.js';
export class WhatsAppReportsController {
    constructor(reports, audit, access) {
        this.reports = reports;
        this.audit = audit;
        this.access = access;
    }
    async summary(req, accountId, from, to) {
        await this.access.assertAccountPermission(req.user, accountId, 'canView');
        return this.reports.summary(req.user, accountId, from, to);
    }
    async staffDetail(req, accountId, userId, from, to) {
        await this.access.assertAccountPermission(req.user, accountId, 'canView');
        return this.reports.staffDetail(req.user, accountId, userId, from, to);
    }
    async auditLogs(req, accountId, page = '1', limit = '50') {
        await this.access.assertAccountPermission(req.user, accountId, 'canManage');
        return this.audit.list(accountId, Number(page), Number(limit));
    }
}
/* Converted from the Nest decorators of WhatsAppReportsController; read by lib/whatsapp/runtime. */
WhatsAppReportsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppReportsService), name: "reports" },
        { type: () => (WhatsAppAuditService), name: "audit" },
        { type: () => (WhatsAppAccessService), name: "access" },
    ],
    routes: [
        { verb: 'GET', path: 'reports/summary', handler: 'summary', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "from", pipes: () => [], type: 'String' }, { from: 'query', name: "to", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'reports/staff/:userId', handler: 'staffDetail', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "userId", pipes: () => [], type: 'String' }, { from: 'query', name: "from", pipes: () => [], type: 'String' }, { from: 'query', name: "to", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'audit-logs', handler: 'auditLogs', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "page", pipes: () => [], type: 'Object' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }] },
    ],
};
