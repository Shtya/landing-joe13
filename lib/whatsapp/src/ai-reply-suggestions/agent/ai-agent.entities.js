// Converted from So7baFit backend/src/ai-reply-suggestions/agent/ai-agent.entities.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, UpdateDateColumn, } from 'typeorm';
export const AGENT_SCOPES = ['all', 'selected'];
export const AGENT_DEFAULT_MODES = ['auto', 'suggest'];
export const AGENT_CONVERSATION_MODES = ['inherit', 'auto', 'suggest', 'off'];
export const AGENT_DIALECTS = ['auto', 'msa', 'egyptian', 'gulf', 'levantine', 'english'];
export const AGENT_TONES = ['professional', 'friendly', 'sales', 'support', 'formal', 'concise'];
export const AGENT_REPLY_LENGTHS = ['short', 'medium', 'detailed'];
export const AGENT_MEDIA_POLICIES = ['handoff', 'acknowledge', 'ignore'];
export const KNOWLEDGE_CATEGORIES = ['project', 'service', 'price', 'policy', 'faq', 'other'];
export const AGENT_STATUSES = [
    'idle',
    'waiting',
    'generating',
    'replied',
    'suggested',
    'handoff',
    'paused',
    'error',
];
export const EXTERNAL_PROVIDER = 'external';
export const EXTERNAL_MODEL_KINDS = ['openai_compatible', 'gemini', 'anthropic'];
export const DEFAULT_AGENT_PERMISSIONS = {
    quotePrices: true,
    makeCommitments: false,
    offerDiscounts: false,
    shareLinks: true,
};
let WhatsAppAiAgentSettings = class WhatsAppAiAgentSettings {
};
__decorate([
    PrimaryColumn({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "accountId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentSettings.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentSettings.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "enabled", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'selected' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "scope", void 0);
__decorate([
    Column({ name: 'default_mode', type: 'varchar', length: 20, default: 'suggest' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "defaultMode", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, default: 'ai-free' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "provider", void 0);
__decorate([
    Column({ type: 'varchar', length: 80, default: 'auto' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "model", void 0);
__decorate([
    Column({ name: 'external_model_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "externalModelId", void 0);
__decorate([
    Column({ name: 'agent_name', type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "agentName", void 0);
__decorate([
    Column({ name: 'business_name', type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "businessName", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "persona", void 0);
__decorate([
    Column({ type: 'varchar', length: 30, default: 'auto' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "dialect", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'professional' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "tone", void 0);
__decorate([
    Column({ name: 'reply_length', type: 'varchar', length: 20, default: 'short' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "replyLength", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "rules", void 0);
__decorate([
    Column({ name: 'allowed_topics', type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiAgentSettings.prototype, "allowedTopics", void 0);
__decorate([
    Column({ name: 'forbidden_topics', type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiAgentSettings.prototype, "forbiddenTopics", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], WhatsAppAiAgentSettings.prototype, "permissions", void 0);
__decorate([
    Column({ name: 'use_knowledge_base', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "useKnowledgeBase", void 0);
__decorate([
    Column({ name: 'knowledge_only', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "knowledgeOnly", void 0);
__decorate([
    Column({ name: 'use_contact_memory', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "useContactMemory", void 0);
__decorate([
    Column({ name: 'context_message_limit', type: 'smallint', default: 12 }),
    __metadata("design:type", Number)
], WhatsAppAiAgentSettings.prototype, "contextMessageLimit", void 0);
__decorate([
    Column({ name: 'disclose_ai', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "discloseAi", void 0);
__decorate([
    Column({ name: 'disclosure_text', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "disclosureText", void 0);
__decorate([
    Column({ name: 'handoff_keywords', type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiAgentSettings.prototype, "handoffKeywords", void 0);
__decorate([
    Column({ name: 'handoff_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "handoffMessage", void 0);
__decorate([
    Column({ name: 'media_policy', type: 'varchar', length: 20, default: 'handoff' }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "mediaPolicy", void 0);
__decorate([
    Column({ name: 'allow_groups', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], WhatsAppAiAgentSettings.prototype, "allowGroups", void 0);
__decorate([
    Column({ name: 'debounce_seconds', type: 'smallint', default: 8 }),
    __metadata("design:type", Number)
], WhatsAppAiAgentSettings.prototype, "debounceSeconds", void 0);
__decorate([
    Column({ name: 'human_pause_minutes', type: 'smallint', default: 30 }),
    __metadata("design:type", Number)
], WhatsAppAiAgentSettings.prototype, "humanPauseMinutes", void 0);
__decorate([
    Column({ name: 'max_replies_per_hour', type: 'smallint', default: 12 }),
    __metadata("design:type", Number)
], WhatsAppAiAgentSettings.prototype, "maxRepliesPerHour", void 0);
__decorate([
    Column({ name: 'min_confidence', type: 'real', default: 0.55 }),
    __metadata("design:type", Number)
], WhatsAppAiAgentSettings.prototype, "minConfidence", void 0);
__decorate([
    Column({ name: 'actor_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "actorUserId", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "updatedBy", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentSettings.prototype, "lastError", void 0);
WhatsAppAiAgentSettings = __decorate([
    Entity('whatsapp_ai_agent_settings')
], WhatsAppAiAgentSettings);
export { WhatsAppAiAgentSettings };
let WhatsAppAiAgentConversation = class WhatsAppAiAgentConversation {
};
__decorate([
    PrimaryColumn({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "conversationId", void 0);
__decorate([
    Index('idx_whatsapp_ai_agent_conversations_account'),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "accountId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentConversation.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentConversation.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'inherit' }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "mode", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'idle' }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "status", void 0);
__decorate([
    Column({ name: 'status_reason', type: 'varchar', length: 60, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "statusReason", void 0);
__decorate([
    Column({ name: 'paused_until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAiAgentConversation.prototype, "pausedUntil", void 0);
__decorate([
    Column({ name: 'last_reply_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAiAgentConversation.prototype, "lastReplyAt", void 0);
__decorate([
    Column({ name: 'last_error', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "lastError", void 0);
__decorate([
    Column({ name: 'pending_suggestion', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WhatsAppAiAgentConversation.prototype, "pendingSuggestion", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentConversation.prototype, "updatedBy", void 0);
WhatsAppAiAgentConversation = __decorate([
    Entity('whatsapp_ai_agent_conversations')
], WhatsAppAiAgentConversation);
export { WhatsAppAiAgentConversation };
let WhatsAppAiKnowledgeEntry = class WhatsAppAiKnowledgeEntry {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "id", void 0);
__decorate([
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "accountId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiKnowledgeEntry.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiKnowledgeEntry.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'faq' }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "category", void 0);
__decorate([
    Column({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "title", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "content", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiKnowledgeEntry.prototype, "tags", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiKnowledgeEntry.prototype, "isActive", void 0);
__decorate([
    Column({ name: 'created_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "createdBy", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiKnowledgeEntry.prototype, "updatedBy", void 0);
WhatsAppAiKnowledgeEntry = __decorate([
    Entity('whatsapp_ai_knowledge_entries')
], WhatsAppAiKnowledgeEntry);
export { WhatsAppAiKnowledgeEntry };
let WhatsAppAiContactMemory = class WhatsAppAiContactMemory {
};
__decorate([
    PrimaryColumn({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiContactMemory.prototype, "conversationId", void 0);
__decorate([
    Index('idx_whatsapp_ai_contact_memory_account'),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiContactMemory.prototype, "accountId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiContactMemory.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiContactMemory.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiContactMemory.prototype, "facts", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiContactMemory.prototype, "commitments", void 0);
WhatsAppAiContactMemory = __decorate([
    Entity('whatsapp_ai_contact_memory')
], WhatsAppAiContactMemory);
export { WhatsAppAiContactMemory };
let WhatsAppAiAgentRun = class WhatsAppAiAgentRun {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "id", void 0);
__decorate([
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "accountId", void 0);
__decorate([
    Column({ name: 'conversation_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "conversationId", void 0);
__decorate([
    Column({ name: 'trigger_message_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "triggerMessageId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentRun.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiAgentRun.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'varchar', length: 20, default: 'running' }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "outcome", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiAgentRun.prototype, "reasons", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "reply", void 0);
__decorate([
    Column({ name: 'reply_message_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "replyMessageId", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], WhatsAppAiAgentRun.prototype, "sources", void 0);
__decorate([
    Column({ type: 'varchar', length: 40, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "provider", void 0);
__decorate([
    Column({ type: 'varchar', length: 120, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "model", void 0);
__decorate([
    Column({ name: 'latency_ms', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppAiAgentRun.prototype, "latencyMs", void 0);
__decorate([
    Column({ name: 'prompt_tokens', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppAiAgentRun.prototype, "promptTokens", void 0);
__decorate([
    Column({ name: 'completion_tokens', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppAiAgentRun.prototype, "completionTokens", void 0);
__decorate([
    Column({ name: 'total_tokens', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], WhatsAppAiAgentRun.prototype, "totalTokens", void 0);
__decorate([
    Column({
        name: 'estimated_cost_usd',
        type: 'numeric',
        precision: 12,
        scale: 6,
        nullable: true,
        transformer: {
            to: (value) => value,
            from: (value) => value == null || value === '' ? null : Number(value),
        },
    }),
    __metadata("design:type", Number)
], WhatsAppAiAgentRun.prototype, "estimatedCostUsd", void 0);
__decorate([
    Column({ name: 'cost_source', type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "costSource", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiAgentRun.prototype, "error", void 0);
WhatsAppAiAgentRun = __decorate([
    Entity('whatsapp_ai_agent_runs'),
    Unique('uq_whatsapp_ai_agent_run_trigger', ['conversationId', 'triggerMessageId'])
], WhatsAppAiAgentRun);
export { WhatsAppAiAgentRun };
let WhatsAppAiExternalModel = class WhatsAppAiExternalModel {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "id", void 0);
__decorate([
    Index('idx_whatsapp_ai_external_models_account'),
    Column({ name: 'account_id', type: 'uuid' }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "accountId", void 0);
__decorate([
    CreateDateColumn({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiExternalModel.prototype, "created_at", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], WhatsAppAiExternalModel.prototype, "updated_at", void 0);
__decorate([
    Column({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "label", void 0);
__decorate([
    Column({ type: 'varchar', length: 30, default: 'openai_compatible' }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "kind", void 0);
__decorate([
    Column({ type: 'varchar', length: 30, default: 'custom' }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "preset", void 0);
__decorate([
    Column({ name: 'base_url', type: 'varchar', length: 300 }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "baseUrl", void 0);
__decorate([
    Column({ type: 'varchar', length: 160 }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "model", void 0);
__decorate([
    Column({ name: 'encrypted_api_key', type: 'text', nullable: true, select: false }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "encryptedApiKey", void 0);
__decorate([
    Column({ name: 'key_last4', type: 'varchar', length: 4, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "keyLast4", void 0);
__decorate([
    Column({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiExternalModel.prototype, "isActive", void 0);
__decorate([
    Column({ name: 'last_test_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WhatsAppAiExternalModel.prototype, "lastTestAt", void 0);
__decorate([
    Column({ name: 'last_test_ok', type: 'boolean', nullable: true }),
    __metadata("design:type", Boolean)
], WhatsAppAiExternalModel.prototype, "lastTestOk", void 0);
__decorate([
    Column({ name: 'last_test_message', type: 'varchar', length: 300, nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "lastTestMessage", void 0);
__decorate([
    Column({ name: 'created_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "createdBy", void 0);
__decorate([
    Column({ name: 'updated_by', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], WhatsAppAiExternalModel.prototype, "updatedBy", void 0);
WhatsAppAiExternalModel = __decorate([
    Entity('whatsapp_ai_external_models')
], WhatsAppAiExternalModel);
export { WhatsAppAiExternalModel };
export const AI_AGENT_ENTITIES = [
    WhatsAppAiExternalModel,
    WhatsAppAiAgentSettings,
    WhatsAppAiAgentConversation,
    WhatsAppAiKnowledgeEntry,
    WhatsAppAiContactMemory,
    WhatsAppAiAgentRun,
];
