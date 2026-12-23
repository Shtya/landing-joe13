// Converted from So7baFit backend/src/whatsapp/services/whatsapp-auto-forward.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, } from '../../../runtime/nest-common.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { Repository } from 'typeorm';
import { User } from '../../../entities/global.entity.js';
import { WhatsAppAutoForwardRule, } from '../entities/whatsapp.entity.js';
import { WhatsAppAccessService } from './whatsapp-access.service.js';
import { WhatsAppAuditService } from './whatsapp-audit.service.js';
import { WhatsAppSyncService } from './whatsapp-sync.service.js';
const RULE_RELATIONS = [
    'sourceConversation',
    'sourceConversation.contact',
    'sourceConversation.group',
    'targetConversation',
    'targetConversation.contact',
    'targetConversation.group',
];
function conversationLabel(conversation) {
    if (!conversation)
        return null;
    return (conversation.group?.subject ||
        conversation.contact?.name ||
        conversation.contact?.phoneNumber ||
        conversation.providerChatId ||
        null);
}
export class WhatsAppAutoForwardService {
    constructor(ruleRepo, userRepo, access, sync, audit) {
        this.ruleRepo = ruleRepo;
        this.userRepo = userRepo;
        this.access = access;
        this.sync = sync;
        this.audit = audit;
        this.logger = new Logger(WhatsAppAutoForwardService.name);
        /** Per-rule chain so bursts are forwarded in arrival order. */
        this.ruleChains = new Map();
    }
    onModuleInit() {
        this.unsubscribe = this.sync.onInboundMessagePersisted((accountId, message) => this.handleInbound(accountId, message));
    }
    onModuleDestroy() {
        this.unsubscribe?.();
    }
    async listForAccount(user, accountId) {
        const accountAccess = await this.access.getAccountAccess(user, accountId);
        if (!accountAccess.canView)
            throw new ForbiddenException('WhatsApp access denied');
        const rules = await this.ruleRepo.find({
            where: { accountId },
            relations: RULE_RELATIONS,
            order: { created_at: 'DESC' },
        });
        return rules.map(rule => this.serialize(rule));
    }
    async create(user, accountId, dto) {
        const accountAccess = await this.access.getAccountAccess(user, accountId);
        if (!accountAccess.canUse)
            throw new ForbiddenException('WhatsApp send access denied');
        if (dto.sourceConversationId === dto.targetConversationId) {
            throw new BadRequestException('Source and target chats must be different');
        }
        for (const conversationId of [dto.sourceConversationId, dto.targetConversationId]) {
            const visible = await this.access.assertConversationVisible(user, conversationId);
            if (visible.conversation.accountId !== accountId) {
                throw new BadRequestException('Both chats must belong to this WhatsApp account');
            }
        }
        const mode = dto.mode === 'copy' ? 'copy' : 'forward';
        const pairs = [[dto.sourceConversationId, dto.targetConversationId]];
        if (dto.bidirectional)
            pairs.push([dto.targetConversationId, dto.sourceConversationId]);
        const savedIds = [];
        for (const [sourceConversationId, targetConversationId] of pairs) {
            const existing = await this.ruleRepo.findOne({
                where: { sourceConversationId, targetConversationId },
            });
            if (existing) {
                await this.ruleRepo.update(existing.id, { mode, isActive: true, lastError: null });
                savedIds.push(existing.id);
                continue;
            }
            const saved = await this.ruleRepo.save(this.ruleRepo.create({
                accountId,
                createdByUserId: user.id,
                sourceConversationId,
                targetConversationId,
                mode,
                isActive: true,
            }));
            savedIds.push(saved.id);
        }
        await this.audit.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.auto_forward.created',
            targetType: 'WhatsAppAutoForwardRule',
            targetId: savedIds[0],
            metadata: {
                sourceConversationId: dto.sourceConversationId,
                targetConversationId: dto.targetConversationId,
                mode,
                bidirectional: Boolean(dto.bidirectional),
            },
        });
        const rules = await this.ruleRepo.find({
            where: savedIds.map(id => ({ id })),
            relations: RULE_RELATIONS,
        });
        return rules.map(rule => this.serialize(rule));
    }
    async update(user, ruleId, dto) {
        const rule = await this.getManageableRule(user, ruleId);
        const changes = {};
        if (typeof dto.isActive === 'boolean')
            changes.isActive = dto.isActive;
        if (dto.mode)
            changes.mode = dto.mode === 'copy' ? 'copy' : 'forward';
        if (!Object.keys(changes).length)
            return this.serialize(rule);
        if (changes.isActive)
            changes.lastError = null;
        await this.ruleRepo.update(rule.id, changes);
        await this.audit.write({
            actorUserId: user.id,
            accountId: rule.accountId,
            action: 'whatsapp.auto_forward.updated',
            targetType: 'WhatsAppAutoForwardRule',
            targetId: rule.id,
            metadata: changes,
        });
        const fresh = await this.ruleRepo.findOneOrFail({
            where: { id: rule.id },
            relations: RULE_RELATIONS,
        });
        return this.serialize(fresh);
    }
    async remove(user, ruleId) {
        const rule = await this.getManageableRule(user, ruleId);
        await this.ruleRepo.delete(rule.id);
        await this.audit.write({
            actorUserId: user.id,
            accountId: rule.accountId,
            action: 'whatsapp.auto_forward.deleted',
            targetType: 'WhatsAppAutoForwardRule',
            targetId: rule.id,
            metadata: {
                sourceConversationId: rule.sourceConversationId,
                targetConversationId: rule.targetConversationId,
            },
        });
        return { ok: true, id: rule.id };
    }
    async getManageableRule(user, ruleId) {
        const rule = await this.ruleRepo.findOne({ where: { id: ruleId }, relations: RULE_RELATIONS });
        if (!rule)
            throw new NotFoundException('Auto-forward rule not found');
        const accountAccess = await this.access.getAccountAccess(user, rule.accountId);
        if (!accountAccess.canUse)
            throw new ForbiddenException('WhatsApp send access denied');
        return rule;
    }
    async handleInbound(accountId, message) {
        const rules = await this.ruleRepo.find({
            where: { accountId, sourceConversationId: message.conversationId, isActive: true },
        });
        for (const rule of rules) {
            const previous = this.ruleChains.get(rule.id) || Promise.resolve();
            const next = previous.then(() => this.forwardOne(rule, message));
            this.ruleChains.set(rule.id, next);
            void next.finally(() => {
                if (this.ruleChains.get(rule.id) === next)
                    this.ruleChains.delete(rule.id);
            });
        }
    }
    async forwardOne(rule, message) {
        try {
            const actor = await this.userRepo.findOne({ where: { id: rule.createdByUserId } });
            if (!actor) {
                await this.ruleRepo.update(rule.id, {
                    isActive: false,
                    lastError: 'Rule creator no longer exists',
                });
                return;
            }
            if (rule.mode === 'copy') {
                await this.sync.shareMessagesAsOriginal(actor, rule.sourceConversationId, [message.id], rule.targetConversationId);
            }
            else {
                await this.sync.forwardMessage(actor, rule.sourceConversationId, message.id, rule.targetConversationId);
            }
            await this.ruleRepo
                .createQueryBuilder()
                .update()
                .set({
                forwardedCount: () => 'forwarded_count + 1',
                lastForwardedAt: new Date(),
                lastError: null,
            })
                .where('id = :id', { id: rule.id })
                .execute();
        }
        catch (error) {
            const detail = error instanceof Error ? error.message : String(error || 'Failed');
            this.logger.warn(`Auto-forward rule ${rule.id} failed for message ${message.id}: ${detail}`);
            await this.ruleRepo
                .update(rule.id, { lastError: detail.slice(0, 500) })
                .catch(() => undefined);
        }
    }
    serialize(rule) {
        return {
            id: rule.id,
            accountId: rule.accountId,
            sourceConversationId: rule.sourceConversationId,
            targetConversationId: rule.targetConversationId,
            sourceTitle: conversationLabel(rule.sourceConversation),
            targetTitle: conversationLabel(rule.targetConversation),
            mode: rule.mode,
            isActive: rule.isActive,
            forwardedCount: rule.forwardedCount,
            lastForwardedAt: rule.lastForwardedAt,
            lastError: rule.lastError,
            createdAt: rule.created_at,
        };
    }
}
/* Converted from the Nest decorators of WhatsAppAutoForwardService; read by lib/whatsapp/runtime. */
WhatsAppAutoForwardService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppAutoForwardRule), name: "ruleRepo" },
        { repo: () => (User), name: "userRepo" },
        { type: () => (WhatsAppAccessService), name: "access" },
        { type: () => (WhatsAppSyncService), name: "sync" },
        { type: () => (WhatsAppAuditService), name: "audit" },
    ],
};
