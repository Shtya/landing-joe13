// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-connection.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Body, Controller, Get, HttpException, Param, Post, Query, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { ConnectWhatsAppAccountDto } from '../dto/whatsapp.dto.js';
import { WhatsAppConnectionLog } from '../entities/whatsapp.entity.js';
import { resolveWhatsAppSyncPhase } from '../services/whatsapp-accounts.service.js';
import { WhatsAppAccessService } from '../services/whatsapp-access.service.js';
import { WhatsAppAuditService } from '../services/whatsapp-audit.service.js';
import { WhatsAppProviderManagerService } from '../services/whatsapp-provider-manager.service.js';
import { assertPairingCodeRateLimit } from '../utils/whatsapp-pairing-rate-limit.js';
export class WhatsAppConnectionController {
    constructor(access, providers, audit, logs) {
        this.access = access;
        this.providers = providers;
        this.audit = audit;
        this.logs = logs;
    }
    async connect(req, accountId, body) {
        await this.access.assertAccountPermission(req.user, accountId, 'canManage');
        try {
            if (body?.phoneNumber) {
                assertPairingCodeRateLimit(`${req.user.id}:${accountId}`);
            }
            const provider = await this.providers.connect(accountId, body?.phoneNumber, {
                connectionMethod: body?.phoneNumber
                    ? 'pairing_code'
                    : body?.mode === 'qr'
                        ? 'qr'
                        : undefined,
            });
            await this.audit.write({
                actorUserId: req.user.id,
                accountId,
                action: 'whatsapp.account.connect_requested',
                targetType: 'WhatsAppAccount',
                targetId: accountId,
                metadata: body?.phoneNumber
                    ? { mode: 'pairing_code' }
                    : { mode: body?.mode || 'restore' },
            });
            const account = await this.access.assertAccountPermission(req.user, accountId, 'canManage');
            const storedMethod = account.providerCapabilities?.connectionMethod;
            return {
                ok: true,
                status: provider.getState(),
                qr: provider.getQr(),
                pairingCode: provider.getPairingCode(),
                connectionMethod: storedMethod === 'pairing_code' || storedMethod === 'qr'
                    ? storedMethod
                    : body?.phoneNumber
                        ? 'pairing_code'
                        : body?.mode || null,
                restore: {
                    hasLocalHistory: Boolean(account.initialHydratedAt),
                    syncPhase: resolveWhatsAppSyncPhase(account),
                },
            };
        }
        catch (error) {
            if (error instanceof HttpException)
                throw error;
            const message = error instanceof Error ? error.message : String(error);
            throw new BadRequestException(message);
        }
    }
    async qr(req, accountId) {
        const account = await this.access.assertAccountPermission(req.user, accountId, 'canManage');
        return {
            qr: this.providers.getQr(accountId),
            pairingCode: this.providers.getPairingCode(accountId),
            status: account.status,
        };
    }
    async disconnect(req, accountId) {
        await this.access.assertAccountPermission(req.user, accountId, 'canManage');
        const result = await this.providers.disconnect(accountId, false);
        await this.audit.write({
            actorUserId: req.user.id,
            accountId,
            action: 'whatsapp.account.disconnected',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
        });
        return result;
    }
    async logout(req, accountId) {
        await this.access.assertAccountPermission(req.user, accountId, 'canManage');
        const result = await this.providers.disconnect(accountId, true);
        await this.audit.write({
            actorUserId: req.user.id,
            accountId,
            action: 'whatsapp.account.logged_out',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
        });
        return result;
    }
    async connectionLogs(req, accountId, limit = '50') {
        await this.access.assertAccountPermission(req.user, accountId, 'canView');
        return this.logs.find({
            where: { accountId },
            order: { created_at: 'DESC' },
            take: Math.min(Math.max(Number(limit) || 50, 1), 200),
        });
    }
}
/* Converted from the Nest decorators of WhatsAppConnectionController; read by lib/whatsapp/runtime. */
WhatsAppConnectionController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppAccessService), name: "access" },
        { type: () => (WhatsAppProviderManagerService), name: "providers" },
        { type: () => (WhatsAppAuditService), name: "audit" },
        { repo: () => (WhatsAppConnectionLog), name: "logs" },
    ],
    routes: [
        { verb: 'POST', path: 'connect', handler: 'connect', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ConnectWhatsAppAccountDto) }] },
        { verb: 'GET', path: 'qr', handler: 'qr', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'disconnect', handler: 'disconnect', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'logout', handler: 'logout', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'logs', handler: 'connectionLogs', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'Object' }] },
    ],
};
