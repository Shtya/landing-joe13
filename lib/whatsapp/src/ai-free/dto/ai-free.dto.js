// Converted from So7baFit backend/src/ai-free/dto/ai-free.dto.ts for JOE13 (see WHATSAPP_PORT.md).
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
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength, ValidateNested, } from "class-validator";
export const AI_FREE_PROVIDERS = [
    "llm7-free",
    "browser-chatgpt",
    "pollinations-free",
];
export class AiFreeChatMessageDto {
}
__decorate([
    IsIn(["system", "user", "assistant"]),
    __metadata("design:type", String)
], AiFreeChatMessageDto.prototype, "role", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(8000),
    __metadata("design:type", String)
], AiFreeChatMessageDto.prototype, "content", void 0);
export class AiFreeChatDto {
}
__decorate([
    IsArray(),
    ArrayMinSize(1),
    ArrayMaxSize(40),
    ValidateNested({ each: true }),
    Type(() => AiFreeChatMessageDto),
    __metadata("design:type", Array)
], AiFreeChatDto.prototype, "messages", void 0);
__decorate([
    IsOptional(),
    IsIn(AI_FREE_PROVIDERS),
    __metadata("design:type", String)
], AiFreeChatDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], AiFreeChatDto.prototype, "model", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AiFreeChatDto.prototype, "allowFallback", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], AiFreeChatDto.prototype, "useProjectKnowledge", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], AiFreeChatDto.prototype, "feature", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(8),
    IsIn(AI_FREE_PROVIDERS, { each: true }),
    __metadata("design:type", Array)
], AiFreeChatDto.prototype, "excludeProviders", void 0);
__decorate([
    IsOptional(),
    __metadata("design:type", Number)
], AiFreeChatDto.prototype, "maxTokens", void 0);
__decorate([
    IsOptional(),
    __metadata("design:type", Number)
], AiFreeChatDto.prototype, "httpTimeoutMs", void 0);
export class AiFreeTitleDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(2000),
    __metadata("design:type", String)
], AiFreeTitleDto.prototype, "message", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(8),
    __metadata("design:type", String)
], AiFreeTitleDto.prototype, "locale", void 0);
__decorate([
    IsOptional(),
    IsIn(AI_FREE_PROVIDERS),
    __metadata("design:type", String)
], AiFreeTitleDto.prototype, "provider", void 0);
