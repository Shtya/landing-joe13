// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-page-lock.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Get, HttpCode, Patch, Post, Req, UseGuards } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { ChangePageLockDto, RemovePageLockDto, ResetPageLockWithAccountPasswordDto, ResetPageLockWithCodeDto, SetupPageLockDto, UpdatePageLockSettingsDto, VerifyPageLockDto, } from '../dto/whatsapp-page-lock.dto.js';
import { WhatsAppPageLockService } from '../services/whatsapp-page-lock.service.js';
export class WhatsAppPageLockController {
    constructor(pageLock) {
        this.pageLock = pageLock;
    }
    status(req) {
        return this.pageLock.status(req.user.id);
    }
    setup(req, body) {
        return this.pageLock.setup(req.user.id, body);
    }
    verify(req, body) {
        return this.pageLock.verify(req.user.id, body.passcode);
    }
    updateSettings(req, body) {
        return this.pageLock.updateSettings(req.user.id, body);
    }
    change(req, body) {
        return this.pageLock.change(req.user.id, body);
    }
    remove(req, body) {
        return this.pageLock.remove(req.user.id, body);
    }
    forgot(req) {
        return this.pageLock.sendResetCode(req.user.id);
    }
    resetWithCode(req, body) {
        return this.pageLock.resetWithCode(req.user.id, body);
    }
    resetWithAccountPassword(req, body) {
        return this.pageLock.resetWithAccountPassword(req.user.id, body);
    }
}
/* Converted from the Nest decorators of WhatsAppPageLockController; read by lib/whatsapp/runtime. */
WhatsAppPageLockController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/page-lock',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (WhatsAppPageLockService), name: "pageLock" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'status', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'setup', handler: 'setup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetupPageLockDto) }] },
        { verb: 'POST', path: 'verify', handler: 'verify', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (VerifyPageLockDto) }] },
        { verb: 'PATCH', path: 'settings', handler: 'updateSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdatePageLockSettingsDto) }] },
        { verb: 'POST', path: 'change', handler: 'change', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ChangePageLockDto) }] },
        { verb: 'POST', path: 'remove', handler: 'remove', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (RemovePageLockDto) }] },
        { verb: 'POST', path: 'forgot', handler: 'forgot', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'forgot/code', handler: 'resetWithCode', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ResetPageLockWithCodeDto) }] },
        { verb: 'POST', path: 'forgot/account-password', handler: 'resetWithAccountPassword', httpCode: 200, params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ResetPageLockWithAccountPasswordDto) }] },
    ],
};
