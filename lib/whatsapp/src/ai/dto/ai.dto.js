// Converted from So7baFit backend/src/ai/dto/ai.dto.ts for JOE13 (see WHATSAPP_PORT.md).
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
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested, } from 'class-validator';
export class AiGenerateTextDto {
}
__decorate([
    IsString(),
    MaxLength(32000),
    __metadata("design:type", String)
], AiGenerateTextDto.prototype, "prompt", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], AiGenerateTextDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(8000),
    __metadata("design:type", String)
], AiGenerateTextDto.prototype, "system", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(1),
    Max(8192),
    __metadata("design:type", Number)
], AiGenerateTextDto.prototype, "maxTokens", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(2),
    __metadata("design:type", Number)
], AiGenerateTextDto.prototype, "temperature", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], AiGenerateTextDto.prototype, "feature", void 0);
export class AiGenerateImageDto {
}
__decorate([
    IsString(),
    MaxLength(8000),
    __metadata("design:type", String)
], AiGenerateImageDto.prototype, "prompt", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], AiGenerateImageDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(16),
    __metadata("design:type", String)
], AiGenerateImageDto.prototype, "aspectRatio", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], AiGenerateImageDto.prototype, "feature", void 0);
export class SaveAiCredentialDto {
}
__decorate([
    IsString(),
    MaxLength(512),
    __metadata("design:type", String)
], SaveAiCredentialDto.prototype, "apiKey", void 0);
export class AiModelPricingDto {
}
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(100000),
    __metadata("design:type", Number)
], AiModelPricingDto.prototype, "inputPerMillion", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(100000),
    __metadata("design:type", Number)
], AiModelPricingDto.prototype, "outputPerMillion", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1000),
    __metadata("design:type", Number)
], AiModelPricingDto.prototype, "imagePerUnit", void 0);
export class UpsertAiModelDto {
}
__decorate([
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], UpsertAiModelDto.prototype, "modelKey", void 0);
__decorate([
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], UpsertAiModelDto.prototype, "name", void 0);
__decorate([
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], UpsertAiModelDto.prototype, "provider", void 0);
__decorate([
    IsIn(['text', 'image', 'audio']),
    __metadata("design:type", String)
], UpsertAiModelDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => AiModelPricingDto),
    __metadata("design:type", AiModelPricingDto)
], UpsertAiModelDto.prototype, "pricing", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpsertAiModelDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpsertAiModelDto.prototype, "isDefault", void 0);
__decorate([
    IsOptional(),
    IsIn(['default', 'premium', 'custom']),
    __metadata("design:type", String)
], UpsertAiModelDto.prototype, "tier", void 0);
export class UpdateAiModelDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], UpdateAiModelDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => AiModelPricingDto),
    __metadata("design:type", AiModelPricingDto)
], UpdateAiModelDto.prototype, "pricing", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiModelDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiModelDto.prototype, "isDefault", void 0);
export class UpdateAiLimitsDto {
}
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1_000_000),
    __metadata("design:type", Number)
], UpdateAiLimitsDto.prototype, "monthlyCostLimit", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1_000_000),
    __metadata("design:type", Number)
], UpdateAiLimitsDto.prototype, "monthlyRequestLimit", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1_000_000),
    __metadata("design:type", Number)
], UpdateAiLimitsDto.prototype, "monthlyImageLimit", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(50),
    __metadata("design:type", Number)
], UpdateAiLimitsDto.prototype, "safetyBufferPercent", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateAiLimitsDto.prototype, "warningsEnabled", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], UpdateAiLimitsDto.prototype, "timezone", void 0);
export class UpdateAiFeatureDto {
}
__decorate([
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], UpdateAiFeatureDto.prototype, "feature", void 0);
__decorate([
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], UpdateAiFeatureDto.prototype, "modelKey", void 0);
export class UpdateAiProviderLimitsDto {
}
__decorate([
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], UpdateAiProviderLimitsDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1_000_000),
    __metadata("design:type", Number)
], UpdateAiProviderLimitsDto.prototype, "monthlyCostLimit", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(1_000_000),
    __metadata("design:type", Number)
], UpdateAiProviderLimitsDto.prototype, "monthlyRequestLimit", void 0);
