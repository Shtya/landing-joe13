// Converted from So7baFit backend/src/ai-reply-suggestions/agent/ai-agent.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, NotFoundException, Optional, } from '../../../runtime/nest-common.js';
import { ConfigService } from '../../../runtime/nest-config.js';
import { InjectRepository } from '../../../runtime/nest-typeorm.js';
import { In, Repository } from 'typeorm';
import { WhatsAppAccount, WhatsAppConversation } from '../../whatsapp/entities/whatsapp.entity.js';
import { WhatsAppAccessService } from '../../whatsapp/services/whatsapp-access.service.js';
import { WhatsAppAuditService } from '../../whatsapp/services/whatsapp-audit.service.js';
import { WhatsAppSyncService } from '../../whatsapp/services/whatsapp-sync.service.js';
import { EXTERNAL_PROVIDER, WhatsAppAiAgentConversation, WhatsAppAiAgentRun, WhatsAppAiAgentSettings, WhatsAppAiContactMemory, WhatsAppAiExternalModel, WhatsAppAiKnowledgeEntry, } from './ai-agent.entities.js';
import { BUILT_IN_AGENT_PROVIDERS, EXTERNAL_MODEL_PRESETS, decryptAgentSecret, encryptAgentSecret, generateOpenAiCompatible, last4, normalizeExternalBaseUrl, } from './ai-agent-models.js';
import { resolvePermissions } from './ai-agent.policy.js';
import { FILLABLE_AGENT_FIELDS, recommendedAgentSettings, starterKnowledge, } from './ai-agent-defaults.js';
import { AiAgentRuntimeService, mergeAgentSettings, serializeAgentState, } from './ai-agent-runtime.service.js';
import { AiAgentSchemaService } from './ai-agent-schema.service.js';
const MAX_KNOWLEDGE_PER_ACCOUNT = 1_000;
const TEST_RATE_LIMIT_PER_MINUTE = 12;
function cleanList(values) {
    if (!Array.isArray(values))
        return undefined;
    return [...new Set(values.map(value => String(value || '').trim()).filter(Boolean))];
}
function cleanText(value) {
    if (value === undefined)
        return undefined;
    const text = String(value ?? '').trim();
    return text || null;
}
export function serializeAgentSettings(settings) {
    const { actorUserId, updatedBy, ...rest } = settings;
    return {
        ...rest,
        permissions: resolvePermissions(settings.permissions),
        actorConfigured: Boolean(actorUserId),
        configured: Boolean(settings.updated_at),
    };
}
function serializeKnowledge(row) {
    return {
        id: row.id,
        category: row.category,
        title: row.title,
        content: row.content,
        tags: Array.isArray(row.tags) ? row.tags : [],
        isActive: row.isActive,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
export class AiAgentService {
    constructor(settingsRepo, stateRepo, knowledgeRepo, memoryRepo, runRepo, conversationRepo, access, sync, runtime, externalRepo, config, audit, schema, accountRepo) {
        this.settingsRepo = settingsRepo;
        this.stateRepo = stateRepo;
        this.knowledgeRepo = knowledgeRepo;
        this.memoryRepo = memoryRepo;
        this.runRepo = runRepo;
        this.conversationRepo = conversationRepo;
        this.access = access;
        this.sync = sync;
        this.runtime = runtime;
        this.externalRepo = externalRepo;
        this.config = config;
        this.audit = audit;
        this.schema = schema;
        this.accountRepo = accountRepo;
        this.testBuckets = new Map();
    }
    /* ------------------------------------------------------------ settings */
    async getSettings(user, accountId) {
        await this.access.assertAccountPermission(user, accountId, 'canView');
        return this.presentSettings(accountId, await this.runtime.getSettings(accountId, { fresh: true }));
    }
    async updateSettings(user, accountId, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        await this.schema?.ensure();
        const current = await this.settingsRepo.findOne({ where: { accountId } });
        const patch = this.settingsPatch(dto);
        const merged = mergeAgentSettings(accountId, { ...(current || {}), ...patch });
        if (merged.provider === EXTERNAL_PROVIDER && !merged.externalModelId) {
            throw new BadRequestException('Select an external model before switching the agent to it');
        }
        const row = this.settingsRepo.create({
            ...merged,
            created_at: current?.created_at,
            updated_at: undefined,
            accountId,
            // Autonomous replies go out as the manager who last configured the agent,
            // so sends keep normal WhatsApp permission checks and audit attribution.
            actorUserId: user.id,
            updatedBy: user.id,
            lastError: dto.enabled === true ? null : merged.lastError,
        });
        await this.settingsRepo.save(row);
        this.runtime.invalidateSettings(accountId);
        await this.audit
            ?.write({
            actorUserId: user.id,
            accountId,
            action: 'whatsapp.ai_agent.settings_updated',
            targetType: 'WhatsAppAccount',
            targetId: accountId,
            metadata: { fields: Object.keys(patch), enabled: merged.enabled, scope: merged.scope },
        })
            .catch(() => undefined);
        return this.presentSettings(accountId, await this.runtime.getSettings(accountId, { fresh: true }));
    }
    async recommendedFor(accountId) {
        const account = await this.accountRepo
            ?.findOne({ where: { id: accountId }, select: ['id', 'label'] })
            .catch(() => null);
        return recommendedAgentSettings({ accountLabel: account?.label });
    }
    /**
     * Unsaved accounts start from the full recommended setup; saved ones only get
     * their empty text fields pre-filled. Nothing is persisted until the owner saves.
     */
    async presentSettings(accountId, settings) {
        const recommended = await this.recommendedFor(accountId);
        const serialized = serializeAgentSettings(settings);
        const prefilled = [];
        if (!settings.updated_at) {
            for (const [key, value] of Object.entries(recommended)) {
                if (JSON.stringify(serialized[key]) !== JSON.stringify(value))
                    prefilled.push(key);
                serialized[key] = value;
            }
        }
        else {
            for (const key of FILLABLE_AGENT_FIELDS) {
                const current = serialized[key];
                const empty = Array.isArray(current) ? current.length === 0 : !String(current ?? '').trim();
                if (!empty)
                    continue;
                serialized[key] = recommended[key];
                prefilled.push(key);
            }
        }
        return {
            ...serialized,
            recommended,
            prefilled,
            providerAlerts: this.runtime.getProviderAlerts(accountId),
        };
    }
    settingsPatch(dto) {
        const patch = {};
        const assign = (key, value) => {
            if (value !== undefined)
                patch[key] = value;
        };
        assign('enabled', dto.enabled);
        assign('scope', dto.scope);
        assign('defaultMode', dto.defaultMode);
        assign('provider', dto.provider);
        assign('model', dto.model === undefined ? undefined : String(dto.model || '').trim() || 'auto');
        assign('externalModelId', dto.externalModelId === undefined
            ? undefined
            : dto.externalModelId || null);
        assign('agentName', cleanText(dto.agentName));
        assign('businessName', cleanText(dto.businessName));
        assign('persona', cleanText(dto.persona));
        assign('dialect', dto.dialect);
        assign('tone', dto.tone);
        assign('replyLength', dto.replyLength);
        assign('rules', cleanText(dto.rules));
        assign('allowedTopics', cleanList(dto.allowedTopics));
        assign('forbiddenTopics', cleanList(dto.forbiddenTopics));
        assign('permissions', dto.permissions ? resolvePermissions(dto.permissions) : undefined);
        assign('useKnowledgeBase', dto.useKnowledgeBase);
        assign('knowledgeOnly', dto.knowledgeOnly);
        assign('useContactMemory', dto.useContactMemory);
        assign('contextMessageLimit', dto.contextMessageLimit);
        assign('discloseAi', dto.discloseAi);
        assign('disclosureText', cleanText(dto.disclosureText));
        assign('handoffKeywords', cleanList(dto.handoffKeywords));
        assign('handoffMessage', cleanText(dto.handoffMessage));
        assign('mediaPolicy', dto.mediaPolicy);
        assign('allowGroups', dto.allowGroups);
        assign('debounceSeconds', dto.debounceSeconds);
        assign('humanPauseMinutes', dto.humanPauseMinutes);
        assign('maxRepliesPerHour', dto.maxRepliesPerHour);
        assign('minConfidence', dto.minConfidence);
        return patch;
    }
    catalog() {
        return {
            providers: BUILT_IN_AGENT_PROVIDERS,
            externalPresets: Object.entries(EXTERNAL_MODEL_PRESETS).map(([id, preset]) => ({
                id,
                ...preset,
            })),
        };
    }
    async listExternalModels(user, accountId) {
        await this.access.assertAccountPermission(user, accountId, 'canView');
        await this.schema?.ensure();
        const rows = await this.externalRepo.find({
            where: { accountId },
            order: { updated_at: 'DESC' },
            take: 40,
        });
        return rows.map(row => this.serializeExternal(row));
    }
    async createExternalModel(user, accountId, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        await this.schema?.ensure();
        const count = await this.externalRepo.count({ where: { accountId } });
        if (count >= 20)
            throw new BadRequestException('You can add at most 20 external models');
        const row = this.externalRepo.create(this.externalPatch(accountId, user.id, dto, null));
        const saved = await this.externalRepo.save(row);
        return this.serializeExternal(saved);
    }
    async updateExternalModel(user, accountId, id, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        const row = await this.externalRepo.findOne({ where: { id, accountId } });
        if (!row)
            throw new NotFoundException('External model not found');
        Object.assign(row, this.externalPatch(accountId, user.id, dto, row));
        return this.serializeExternal(await this.externalRepo.save(row));
    }
    async deleteExternalModel(user, accountId, id) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        const result = await this.externalRepo.delete({ id, accountId });
        if (!result.affected)
            throw new NotFoundException('External model not found');
        await this.settingsRepo
            .update({ accountId, externalModelId: id }, {
            externalModelId: null,
            provider: 'ai-free',
        })
            .catch(() => undefined);
        this.runtime.invalidateSettings(accountId);
        return { ok: true };
    }
    async testExternalModel(user, accountId, id) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        const row = await this.externalRepo
            .createQueryBuilder('model')
            .addSelect('model.encryptedApiKey')
            .where('model.id = :id AND model.accountId = :accountId', { id, accountId })
            .getOne();
        if (!row)
            throw new NotFoundException('External model not found');
        const secret = this.config.get('JWT_SECRET') || 'so7bafit-dev-secret';
        const apiKey = row.encryptedApiKey ? decryptAgentSecret(row.encryptedApiKey, secret) : null;
        try {
            const result = await generateOpenAiCompatible({
                baseUrl: row.baseUrl,
                model: row.model,
                apiKey,
                prompt: 'Reply with the single word OK.',
                timeoutMs: 20_000,
            });
            row.lastTestAt = new Date();
            row.lastTestOk = true;
            row.lastTestMessage = (result.actualModel || 'ok').slice(0, 300);
            await this.externalRepo.save(row);
            return { ok: true, model: result.actualModel };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            row.lastTestAt = new Date();
            row.lastTestOk = false;
            row.lastTestMessage = message.slice(0, 300);
            await this.externalRepo.save(row);
            throw new HttpException(message.slice(0, 300), HttpStatus.BAD_GATEWAY);
        }
    }
    externalPatch(accountId, userId, dto, current) {
        const preset = String(dto.preset || current?.preset || 'custom');
        const known = EXTERNAL_MODEL_PRESETS[preset] || EXTERNAL_MODEL_PRESETS.custom;
        const secret = this.config.get('JWT_SECRET') || 'so7bafit-dev-secret';
        const apiKey = String(dto.apiKey || '').trim();
        const patch = {
            accountId,
            label: dto.label.trim(),
            kind: dto.kind || known.kind,
            preset,
            baseUrl: normalizeExternalBaseUrl(dto.baseUrl || known.baseUrl || current?.baseUrl || ''),
            model: dto.model.trim(),
            isActive: dto.isActive ?? current?.isActive ?? true,
            createdBy: current?.createdBy || userId,
            updatedBy: userId,
        };
        if (apiKey) {
            patch.encryptedApiKey = encryptAgentSecret(apiKey, secret);
            patch.keyLast4 = last4(apiKey);
        }
        return patch;
    }
    serializeExternal(row) {
        return {
            id: row.id,
            label: row.label,
            kind: row.kind,
            preset: row.preset,
            baseUrl: row.baseUrl,
            model: row.model,
            hasKey: Boolean(row.keyLast4),
            keyLast4: row.keyLast4,
            isActive: row.isActive,
            lastTestAt: row.lastTestAt,
            lastTestOk: row.lastTestOk,
            lastTestMessage: row.lastTestMessage,
            updatedAt: row.updated_at,
        };
    }
    /* ----------------------------------------------------------- knowledge */
    async listKnowledge(user, accountId) {
        await this.access.assertAccountPermission(user, accountId, 'canView');
        await this.schema?.ensure();
        const rows = await this.knowledgeRepo.find({
            where: { accountId },
            order: { category: 'ASC', updated_at: 'DESC' },
            take: MAX_KNOWLEDGE_PER_ACCOUNT,
        });
        return rows.map(serializeKnowledge);
    }
    async createKnowledge(user, accountId, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        await this.schema?.ensure();
        const count = await this.knowledgeRepo.count({ where: { accountId } });
        if (count >= MAX_KNOWLEDGE_PER_ACCOUNT) {
            throw new BadRequestException(`Knowledge base is limited to ${MAX_KNOWLEDGE_PER_ACCOUNT} entries`);
        }
        const saved = await this.knowledgeRepo.save(this.knowledgeRepo.create({
            accountId,
            category: dto.category || 'faq',
            title: dto.title.trim(),
            content: dto.content.trim(),
            tags: cleanList(dto.tags) || [],
            isActive: dto.isActive ?? true,
            createdBy: user.id,
            updatedBy: user.id,
        }));
        await this.auditKnowledge(user, accountId, 'created', saved.id);
        return serializeKnowledge(saved);
    }
    /** Adds the starter entries whose titles are not in the knowledge base yet. */
    async addStarterKnowledge(user, accountId) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        await this.schema?.ensure();
        const existing = await this.knowledgeRepo.find({ where: { accountId }, select: ['id', 'title'] });
        if (existing.length >= MAX_KNOWLEDGE_PER_ACCOUNT) {
            throw new BadRequestException(`Knowledge base is limited to ${MAX_KNOWLEDGE_PER_ACCOUNT} entries`);
        }
        const account = await this.accountRepo
            ?.findOne({ where: { id: accountId }, select: ['id', 'label'] })
            .catch(() => null);
        const titles = new Set(existing.map(row => row.title.trim()));
        const missing = starterKnowledge({ accountLabel: account?.label })
            .filter(entry => !titles.has(entry.title))
            .slice(0, MAX_KNOWLEDGE_PER_ACCOUNT - existing.length);
        if (!missing.length)
            return [];
        const saved = await this.knowledgeRepo.save(missing.map(entry => this.knowledgeRepo.create({
            accountId,
            ...entry,
            isActive: true,
            createdBy: user.id,
            updatedBy: user.id,
        })));
        await Promise.all(saved.map(row => this.auditKnowledge(user, accountId, 'created', row.id)));
        return saved.map(serializeKnowledge);
    }
    async updateKnowledge(user, accountId, id, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        const row = await this.knowledgeRepo.findOne({ where: { id, accountId } });
        if (!row)
            throw new NotFoundException('Knowledge entry not found');
        row.category = dto.category || row.category;
        row.title = dto.title.trim();
        row.content = dto.content.trim();
        row.tags = cleanList(dto.tags) ?? row.tags;
        row.isActive = dto.isActive ?? row.isActive;
        row.updatedBy = user.id;
        const saved = await this.knowledgeRepo.save(row);
        await this.auditKnowledge(user, accountId, 'updated', id);
        return serializeKnowledge(saved);
    }
    async deleteKnowledge(user, accountId, id) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        const result = await this.knowledgeRepo.delete({ id, accountId });
        if (!result.affected)
            throw new NotFoundException('Knowledge entry not found');
        await this.auditKnowledge(user, accountId, 'deleted', id);
        return { ok: true };
    }
    auditKnowledge(user, accountId, verb, id) {
        return (this.audit
            ?.write({
            actorUserId: user.id,
            accountId,
            action: `whatsapp.ai_agent.knowledge_${verb}`,
            targetType: 'WhatsAppAiKnowledgeEntry',
            targetId: id,
            metadata: {},
        })
            .catch(() => undefined) ?? Promise.resolve(undefined));
    }
    /* ------------------------------------------------------- conversations */
    async listConversationStates(user, accountId) {
        const accountAccess = await this.access.getAccountAccess(user, accountId);
        if (!accountAccess.canView)
            throw new NotFoundException('WhatsApp account not found');
        await this.schema?.ensure();
        const settings = await this.runtime.getSettings(accountId);
        let states = await this.stateRepo.find({
            where: { accountId },
            order: { updated_at: 'DESC' },
            take: 2_000,
        });
        if (!this.access.canSeeAllConversations(user, accountAccess) && states.length) {
            const assigned = await this.conversationRepo.find({
                where: { accountId, assignedUserId: user.id, id: In(states.map(state => state.conversationId)) },
                select: ['id'],
            });
            const allowed = new Set(assigned.map(row => row.id));
            states = states.filter(state => allowed.has(state.conversationId));
        }
        return {
            settings: {
                enabled: settings.enabled,
                scope: settings.scope,
                defaultMode: settings.defaultMode,
            },
            conversations: states.map(state => serializeAgentState(state, settings)),
        };
    }
    async getConversation(user, conversationId) {
        const { conversation } = await this.access.assertConversationVisible(user, conversationId);
        await this.schema?.ensure();
        return this.conversationPayload(conversation);
    }
    async conversationPayload(conversation) {
        const settings = await this.runtime.getSettings(conversation.accountId);
        const [state, memory] = await Promise.all([
            this.runtime.loadState(conversation),
            this.memoryRepo.findOne({ where: { conversationId: conversation.id } }),
        ]);
        return {
            settings: {
                enabled: settings.enabled,
                scope: settings.scope,
                defaultMode: settings.defaultMode,
            },
            state: serializeAgentState(state, settings),
            busy: this.runtime.isBusy(conversation.id),
            memory: {
                facts: memory?.facts || [],
                commitments: memory?.commitments || [],
            },
        };
    }
    async setConversationMode(user, conversationId, dto) {
        const { conversation } = await this.visibleWithPermission(user, conversationId, 'canUse');
        const patch = { mode: dto.mode, updatedBy: user.id };
        if (dto.mode === 'off') {
            this.runtime.cancel(conversationId);
            Object.assign(patch, { pendingSuggestion: null, status: 'idle', statusReason: null });
        }
        await this.runtime.updateState(conversation, patch);
        await this.audit
            ?.write({
            actorUserId: user.id,
            accountId: conversation.accountId,
            action: 'whatsapp.ai_agent.mode_changed',
            targetType: 'WhatsAppConversation',
            targetId: conversationId,
            metadata: { mode: dto.mode },
        })
            .catch(() => undefined);
        return this.conversationPayload(conversation);
    }
    async resume(user, conversationId) {
        const { conversation } = await this.visibleWithPermission(user, conversationId, 'canUse');
        await this.runtime.updateState(conversation, {
            pausedUntil: null,
            status: 'idle',
            statusReason: null,
            lastError: null,
            updatedBy: user.id,
        });
        const settings = await this.runtime.getSettings(conversation.accountId, { fresh: true });
        if (settings.enabled)
            this.runtime.schedule(conversation.accountId, conversationId, 1_000);
        return this.conversationPayload(conversation);
    }
    async sendSuggestion(user, conversationId, dto) {
        const { conversation } = await this.visibleWithPermission(user, conversationId, 'canUse');
        const state = await this.runtime.loadState(conversation);
        const suggestion = state.pendingSuggestion;
        if (!suggestion)
            throw new ConflictException('There is no pending AI suggestion');
        const text = String(dto.text ?? suggestion.text ?? '').trim();
        if (!text)
            throw new BadRequestException('Reply text is empty');
        const result = await this.sync.sendText(user, conversationId, text, undefined, `ai-agent-${suggestion.runId}-approved`);
        const messageId = String(result?.message?.id || '') || null;
        if (messageId)
            this.runtime.rememberOwnMessage(messageId);
        await this.runRepo
            .update(suggestion.runId, {
            outcome: 'approved',
            replyMessageId: messageId,
            reply: text,
        })
            .catch(() => undefined);
        await this.runtime.updateState(conversation, {
            pendingSuggestion: null,
            status: 'replied',
            statusReason: text === suggestion.text ? null : 'edited',
            lastReplyAt: new Date(),
            updatedBy: user.id,
        });
        await this.audit
            ?.write({
            actorUserId: user.id,
            accountId: conversation.accountId,
            action: 'whatsapp.ai_agent.suggestion_sent',
            targetType: 'WhatsAppMessage',
            targetId: messageId,
            metadata: { conversationId, runId: suggestion.runId, edited: text !== suggestion.text },
        })
            .catch(() => undefined);
        return { ok: true, message: result?.message ?? null, agent: await this.conversationPayload(conversation) };
    }
    async dismissSuggestion(user, conversationId) {
        const { conversation } = await this.visibleWithPermission(user, conversationId, 'canUse');
        const state = await this.runtime.loadState(conversation);
        if (state.pendingSuggestion?.runId) {
            await this.runRepo
                .update(state.pendingSuggestion.runId, { outcome: 'dismissed' })
                .catch(() => undefined);
        }
        await this.runtime.updateState(conversation, {
            pendingSuggestion: null,
            status: 'idle',
            statusReason: 'dismissed',
            updatedBy: user.id,
        });
        return this.conversationPayload(conversation);
    }
    async clearMemory(user, conversationId) {
        const { conversation } = await this.visibleWithPermission(user, conversationId, 'canUse');
        await this.memoryRepo.delete({ conversationId });
        await this.audit
            ?.write({
            actorUserId: user.id,
            accountId: conversation.accountId,
            action: 'whatsapp.ai_agent.memory_cleared',
            targetType: 'WhatsAppConversation',
            targetId: conversationId,
            metadata: {},
        })
            .catch(() => undefined);
        return this.conversationPayload(conversation);
    }
    async visibleWithPermission(user, conversationId, permission) {
        const visible = await this.access.assertConversationVisible(user, conversationId);
        if (!visible.accountAccess?.[permission]) {
            throw new HttpException(`WhatsApp account permission denied: ${permission}`, HttpStatus.FORBIDDEN);
        }
        await this.schema?.ensure();
        return visible;
    }
    /* ---------------------------------------------------------------- runs */
    async listRuns(user, accountId, limit = 50) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        await this.schema?.ensure();
        const rows = await this.runRepo.find({
            where: { accountId },
            order: { created_at: 'DESC' },
            take: Math.min(Math.max(Number(limit) || 50, 1), 200),
        });
        return rows.map(row => ({
            id: row.id,
            conversationId: row.conversationId,
            outcome: row.outcome,
            reasons: row.reasons || [],
            reply: row.reply,
            sources: row.sources || [],
            provider: row.provider,
            model: row.model,
            latencyMs: row.latencyMs,
            promptTokens: row.promptTokens,
            completionTokens: row.completionTokens,
            totalTokens: row.totalTokens,
            estimatedCostUsd: row.estimatedCostUsd == null ? null : Number(row.estimatedCostUsd),
            costSource: row.costSource,
            error: row.error,
            createdAt: row.created_at,
        }));
    }
    /* ---------------------------------------------------------------- test */
    async test(user, accountId, dto) {
        await this.access.assertAccountPermission(user, accountId, 'canManage');
        this.assertTestRate(user.id);
        const stored = await this.runtime.getSettings(accountId, { fresh: true });
        const settings = dto.draft
            ? mergeAgentSettings(accountId, { ...stored, ...this.settingsPatch(dto.draft) })
            : stored;
        const messages = (dto.messages || [])
            .map(item => ({ role: item.role, content: String(item.content || '').trim() }))
            .filter(item => item.content);
        if (!messages.length || messages[messages.length - 1].role !== 'customer') {
            throw new BadRequestException('The last test message must come from the customer');
        }
        let trailingStart = messages.length - 1;
        while (trailingStart > 0 && messages[trailingStart - 1].role === 'customer')
            trailingStart -= 1;
        const query = messages
            .slice(trailingStart)
            .map(item => item.content)
            .join('\n');
        const agentReplies = messages.filter(item => item.role === 'agent').map(item => item.content);
        let generated;
        try {
            generated = await this.runtime.generate({
                settings,
                recent: messages.slice(-settings.contextMessageLimit),
                relevantHistory: [],
                knowledgeDocs: settings.useKnowledgeBase ? await this.runtime.knowledgeDocs(accountId) : [],
                memory: null,
                isFirstAgentReply: agentReplies.length === 0,
                mediaNote: null,
                query,
                previousAgentReplies: agentReplies.slice(-5),
            });
        }
        catch (error) {
            throw new HttpException({
                statusCode: HttpStatus.BAD_GATEWAY,
                message: error instanceof Error ? error.message : 'AI provider failed',
                providerAlerts: this.runtime.getProviderAlerts(accountId),
            }, HttpStatus.BAD_GATEWAY);
        }
        const mode = settings.defaultMode;
        const delivery = generated.decision === 'send'
            ? mode === 'auto'
                ? 'would_send'
                : 'would_suggest'
            : generated.decision === 'suggest'
                ? 'would_suggest'
                : generated.decision === 'handoff'
                    ? 'would_handoff'
                    : 'would_skip';
        return {
            reply: generated.result.reply,
            decision: generated.decision,
            delivery,
            reasons: generated.reasons,
            confidence: generated.result.confidence,
            reasoning: generated.result.reasoning,
            memory: generated.result.memory,
            sources: generated.sources,
            provider: generated.provider,
            model: generated.actualModel || generated.model,
            latencyMs: generated.latencyMs,
            fallbacks: generated.fallbacks,
            usage: generated.usage,
            promptTokens: generated.usage.promptTokens,
            completionTokens: generated.usage.completionTokens,
            totalTokens: generated.usage.totalTokens,
            estimatedCostUsd: generated.usage.estimatedCostUsd,
            costSource: generated.usage.costSource,
            providerAlerts: this.runtime.getProviderAlerts(accountId),
        };
    }
    assertTestRate(userId) {
        const now = Date.now();
        const bucket = (this.testBuckets.get(userId) || []).filter(at => now - at < 60_000);
        if (bucket.length >= TEST_RATE_LIMIT_PER_MINUTE) {
            throw new HttpException('Too many test requests, try again in a minute', HttpStatus.TOO_MANY_REQUESTS);
        }
        bucket.push(now);
        this.testBuckets.set(userId, bucket);
    }
}
/* Converted from the Nest decorators of AiAgentService; read by lib/whatsapp/runtime. */
AiAgentService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (WhatsAppAiAgentSettings), name: "settingsRepo" },
        { repo: () => (WhatsAppAiAgentConversation), name: "stateRepo" },
        { repo: () => (WhatsAppAiKnowledgeEntry), name: "knowledgeRepo" },
        { repo: () => (WhatsAppAiContactMemory), name: "memoryRepo" },
        { repo: () => (WhatsAppAiAgentRun), name: "runRepo" },
        { repo: () => (WhatsAppConversation), name: "conversationRepo" },
        { type: () => (WhatsAppAccessService), name: "access" },
        { type: () => (WhatsAppSyncService), name: "sync" },
        { type: () => (AiAgentRuntimeService), name: "runtime" },
        { repo: () => (WhatsAppAiExternalModel), name: "externalRepo" },
        { type: () => (ConfigService), name: "config" },
        { type: () => (WhatsAppAuditService), optional: true, name: "audit" },
        { type: () => (AiAgentSchemaService), optional: true, name: "schema" },
        { repo: () => (WhatsAppAccount), optional: true, name: "accountRepo" },
    ],
};
