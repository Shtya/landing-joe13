// Converted from So7baFit backend/src/ai-reply-suggestions/dto/ai-reply-suggestions.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested, } from "class-validator";
import { AI_REPLY_LANGUAGES, AI_REPLY_PROVIDERS, AI_REPLY_TONES, } from "../entities/whatsapp-ai-settings.entity.js";
export class AiReplyPromptPresetDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], AiReplyPromptPresetDto.prototype, "id", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(80),
    __metadata("design:type", String)
], AiReplyPromptPresetDto.prototype, "name", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], AiReplyPromptPresetDto.prototype, "prompt", void 0);
export class UpdateAiReplySettingsDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiReplySettingsDto.prototype, "enabled", void 0);
__decorate([
    IsIn(AI_REPLY_PROVIDERS),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "provider", void 0);
__decorate([
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "systemPrompt", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(20),
    ValidateNested({ each: true }),
    Type(() => AiReplyPromptPresetDto),
    __metadata("design:type", Array)
], UpdateAiReplySettingsDto.prototype, "promptPresets", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "activePromptId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "persona", void 0);
__decorate([
    IsIn(AI_REPLY_LANGUAGES),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "language", void 0);
__decorate([
    IsIn(AI_REPLY_TONES),
    __metadata("design:type", String)
], UpdateAiReplySettingsDto.prototype, "tone", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], UpdateAiReplySettingsDto.prototype, "suggestionCount", void 0);
__decorate([
    Type(() => Number),
    IsInt(),
    Min(5),
    Max(50),
    __metadata("design:type", Number)
], UpdateAiReplySettingsDto.prototype, "contextMessageLimit", void 0);
export class GenerateAiReplySuggestionsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], GenerateAiReplySuggestionsDto.prototype, "regenerate", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], GenerateAiReplySuggestionsDto.prototype, "contextThroughMessageId", void 0);
export const WRITING_ASSIST_MODES = [
    "dictate_to_en",
    "ar_to_en",
    "en_polish",
    "en_stronger",
];
export class WritingAssistDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], WritingAssistDto.prototype, "text", void 0);
__decorate([
    IsIn(WRITING_ASSIST_MODES),
    __metadata("design:type", String)
], WritingAssistDto.prototype, "mode", void 0);
export class TestAiReplyMessageDto {
}
__decorate([
    IsIn(["customer", "agent"]),
    __metadata("design:type", String)
], TestAiReplyMessageDto.prototype, "role", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], TestAiReplyMessageDto.prototype, "content", void 0);
export class TestAiReplyProviderDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], TestAiReplyProviderDto.prototype, "customerMessage", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(20),
    ValidateNested({ each: true }),
    Type(() => TestAiReplyMessageDto),
    __metadata("design:type", Array)
], TestAiReplyProviderDto.prototype, "messages", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], TestAiReplyProviderDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(5),
    __metadata("design:type", Number)
], TestAiReplyProviderDto.prototype, "suggestionCount", void 0);
