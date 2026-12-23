// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-accounts.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { UserRole } from '../../../entities/global.entity.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateWhatsAppAccountDto, UpdateWhatsAppAccountAccessDto, UpdateWhatsAppNotificationPreferencesDto, UpdateWhatsAppPrivacySettingsDto, } from '../dto/whatsapp.dto.js';
import { WhatsAppAccountsService } from '../services/whatsapp-accounts.service.js';
export class WhatsAppAccountsController {
    constructor(accounts) {
        this.accounts = accounts;
    }
    list(req) {
        return this.accounts.list(req.user);
    }
    listStaff(req) {
        return this.accounts.listEligibleStaff(req.user);
    }
    create(req, body) {
        return this.accounts.create(req.user, body);
    }
    remove(req, accountId) {
        return this.accounts.remove(req.user, accountId);
    }
    resetData(req, accountId) {
        return this.accounts.resetData(req.user, accountId);
    }
    getAccess(req, accountId) {
        return this.accounts.getAccess(req.user, accountId);
    }
    listAssignableStaff(req, accountId) {
        return this.accounts.listAssignableStaff(req.user, accountId);
    }
    replaceAccess(req, accountId, body) {
        return this.accounts.replaceAccess(req.user, accountId, body.access);
    }
    getPrivacySettings(req, accountId) {
        return this.accounts.getPrivacySettings(req.user, accountId);
    }
    updatePrivacySettings(req, accountId, body) {
        return this.accounts.updatePrivacySettings(req.user, accountId, body);
    }
    getNotificationPreferences(req, accountId) {
        return this.accounts.getNotificationPreferences(req.user, accountId);
    }
    updateNotificationPreferences(req, accountId, body) {
        return this.accounts.updateNotificationPreferences(req.user, accountId, body);
    }
}
/* Converted from the Nest decorators of WhatsAppAccountsController; read by lib/whatsapp/runtime. */
WhatsAppAccountsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppAccountsService), name: "accounts" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'GET', path: 'staff', handler: 'listStaff', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: '', handler: 'create', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppAccountDto) }] },
        { verb: 'DELETE', path: ':accountId', handler: 'remove', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: ':accountId/reset-data', handler: 'resetData', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: ':accountId/access', handler: 'getAccess', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: ':accountId/assignable-staff', handler: 'listAssignableStaff', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: ':accountId/access', handler: 'replaceAccess', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppAccountAccessDto) }] },
        { verb: 'GET', path: ':accountId/privacy', handler: 'getPrivacySettings', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: ':accountId/privacy', handler: 'updatePrivacySettings', roles: () => [UserRole.ADMIN, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppPrivacySettingsDto) }] },
        { verb: 'GET', path: ':accountId/notification-preferences', handler: 'getNotificationPreferences', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: ':accountId/notification-preferences', handler: 'updateNotificationPreferences', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppNotificationPreferencesDto) }] },
    ],
};
