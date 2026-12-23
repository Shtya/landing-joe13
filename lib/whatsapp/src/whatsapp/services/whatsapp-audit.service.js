// Converted from So7baFit backend/src/whatsapp/services/whatsapp-audit.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, Logger } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { Repository } from 'typeorm';
import { WhatsAppAuditLog } from '../entities/whatsapp.entity.js';
export class WhatsAppAuditService {
    constructor(repo) {
        this.repo = repo;
        this.logger = new Logger(WhatsAppAuditService.name);
    }
    async write(input) {
        try {
            return await this.repo.save(this.repo.create({
                actorUserId: input.actorUserId ?? null,
                accountId: input.accountId ?? null,
                action: input.action,
                targetType: input.targetType ?? null,
                targetId: input.targetId ?? null,
                metadata: input.metadata ?? null,
            }));
        }
        catch (error) {
            this.logger.error(`Failed to persist WhatsApp audit event ${input.action}`, error instanceof Error ? error.stack : String(error));
            return null;
        }
    }
    async list(accountId, page = 1, limit = 50) {
        const take = Math.min(Math.max(Number(limit) || 50, 1), 200);
        const skip = (Math.max(Number(page) || 1, 1) - 1) * take;
        const [items, total] = await this.repo.findAndCount({
            where: { accountId },
            relations: ['actor'],
            order: { created_at: 'DESC' },
            take,
            skip,
        });
        return { items, total, page: Math.floor(skip / take) + 1, limit: take };
    }
}
/* Converted from the Nest decorators of WhatsAppAuditService; read by lib/whatsapp/runtime. */
WhatsAppAuditService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppAuditLog), name: "repo" },
    ],
};
