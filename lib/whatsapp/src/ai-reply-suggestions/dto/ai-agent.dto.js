// Converted from So7baFit backend/src/ai-reply-suggestions/dto/ai-agent.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested, } from 'class-validator';
import { AGENT_CONVERSATION_MODES, AGENT_DEFAULT_MODES, AGENT_DIALECTS, AGENT_MEDIA_POLICIES, AGENT_REPLY_LENGTHS, AGENT_SCOPES, AGENT_TONES, EXTERNAL_MODEL_KINDS, EXTERNAL_PROVIDER, KNOWLEDGE_CATEGORIES, } from '../agent/ai-agent.entities.js';
import { AI_REPLY_PROVIDERS } from '../entities/whatsapp-ai-settings.entity.js';
const AGENT_PROVIDERS = [...AI_REPLY_PROVIDERS, EXTERNAL_PROVIDER];
export class AgentPermissionsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AgentPermissionsDto.prototype, "quotePrices", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AgentPermissionsDto.prototype, "makeCommitments", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AgentPermissionsDto.prototype, "offerDiscounts", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AgentPermissionsDto.prototype, "shareLinks", void 0);
export class UpdateAiAgentSettingsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_SCOPES),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "scope", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_DEFAULT_MODES),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "defaultMode", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_PROVIDERS),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "externalModelId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "agentName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "businessName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "persona", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_DIALECTS),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "dialect", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_TONES),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "tone", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_REPLY_LENGTHS),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "replyLength", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "rules", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(30),
    IsString({ each: true }),
    MaxLength(80, { each: true }),
    __metadata("design:type", Array)
], UpdateAiAgentSettingsDto.prototype, "allowedTopics", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(30),
    IsString({ each: true }),
    MaxLength(80, { each: true }),
    __metadata("design:type", Array)
], UpdateAiAgentSettingsDto.prototype, "forbiddenTopics", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => AgentPermissionsDto),
    __metadata("design:type", AgentPermissionsDto)
], UpdateAiAgentSettingsDto.prototype, "permissions", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "useKnowledgeBase", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "knowledgeOnly", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "useContactMemory", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(4),
    Max(40),
    __metadata("design:type", Number)
], UpdateAiAgentSettingsDto.prototype, "contextMessageLimit", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "discloseAi", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(300),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "disclosureText", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(30),
    IsString({ each: true }),
    MaxLength(60, { each: true }),
    __metadata("design:type", Array)
], UpdateAiAgentSettingsDto.prototype, "handoffKeywords", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "handoffMessage", void 0);
__decorate([
    IsOptional(),
    IsIn(AGENT_MEDIA_POLICIES),
    __metadata("design:type", String)
], UpdateAiAgentSettingsDto.prototype, "mediaPolicy", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiAgentSettingsDto.prototype, "allowGroups", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(2),
    Max(120),
    __metadata("design:type", Number)
], UpdateAiAgentSettingsDto.prototype, "debounceSeconds", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(1440),
    __metadata("design:type", Number)
], UpdateAiAgentSettingsDto.prototype, "humanPauseMinutes", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(120),
    __metadata("design:type", Number)
], UpdateAiAgentSettingsDto.prototype, "maxRepliesPerHour", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber(),
    Min(0),
    Max(1),
    __metadata("design:type", Number)
], UpdateAiAgentSettingsDto.prototype, "minConfidence", void 0);
export class UpsertKnowledgeEntryDto {
}
__decorate([
    IsOptional(),
    IsIn(KNOWLEDGE_CATEGORIES),
    __metadata("design:type", String)
], UpsertKnowledgeEntryDto.prototype, "category", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(200),
    __metadata("design:type", String)
], UpsertKnowledgeEntryDto.prototype, "title", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(8000),
    __metadata("design:type", String)
], UpsertKnowledgeEntryDto.prototype, "content", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(20),
    IsString({ each: true }),
    MaxLength(40, { each: true }),
    __metadata("design:type", Array)
], UpsertKnowledgeEntryDto.prototype, "tags", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpsertKnowledgeEntryDto.prototype, "isActive", void 0);
export class SetConversationAgentModeDto {
}
__decorate([
    IsIn(AGENT_CONVERSATION_MODES),
    __metadata("design:type", String)
], SetConversationAgentModeDto.prototype, "mode", void 0);
export class SendAgentSuggestionDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", String)
], SendAgentSuggestionDto.prototype, "text", void 0);
export class AgentTestMessageDto {
}
__decorate([
    IsIn(['customer', 'agent']),
    __metadata("design:type", String)
], AgentTestMessageDto.prototype, "role", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(2000),
    __metadata("design:type", String)
], AgentTestMessageDto.prototype, "content", void 0);
export class AgentTestDto {
}
__decorate([
    IsArray(),
    ArrayMaxSize(30),
    ValidateNested({ each: true }),
    Type(() => AgentTestMessageDto),
    __metadata("design:type", Array)
], AgentTestDto.prototype, "messages", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => UpdateAiAgentSettingsDto),
    __metadata("design:type", UpdateAiAgentSettingsDto)
], AgentTestDto.prototype, "draft", void 0);
export class UpsertExternalModelDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(30),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "preset", void 0);
__decorate([
    IsOptional(),
    IsIn(EXTERNAL_MODEL_KINDS),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "kind", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(80),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "label", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(300),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "baseUrl", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(160),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(400),
    __metadata("design:type", String)
], UpsertExternalModelDto.prototype, "apiKey", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpsertExternalModelDto.prototype, "isActive", void 0);
