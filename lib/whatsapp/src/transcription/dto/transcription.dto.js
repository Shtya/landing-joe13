// Converted from So7baFit backend/src/transcription/dto/transcription.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength, } from 'class-validator';
const AI_FREE_ENHANCE_PROVIDERS = [
    'llm7-free',
    'pollinations-free',
    'browser-chatgpt',
];
export class CreateTranscriptionDto {
}
__decorate([
    IsOptional(),
    IsIn(['local', 'groq', 'deepgram', 'assemblyai']),
    __metadata("design:type", String)
], CreateTranscriptionDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsIn(['auto', 'ar', 'en']),
    __metadata("design:type", String)
], CreateTranscriptionDto.prototype, "language", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(4000),
    __metadata("design:type", String)
], CreateTranscriptionDto.prototype, "customVocabulary", void 0);
export class UpdateTranscriptionDto {
}
__decorate([
    IsString(),
    MaxLength(2_000_000),
    __metadata("design:type", String)
], UpdateTranscriptionDto.prototype, "text", void 0);
export class CreateTextTranscriptionDto {
}
__decorate([
    IsString(),
    MaxLength(2_000_000),
    __metadata("design:type", String)
], CreateTextTranscriptionDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], CreateTextTranscriptionDto.prototype, "originalFileName", void 0);
__decorate([
    IsOptional(),
    IsIn(['auto', 'ar', 'en']),
    __metadata("design:type", String)
], CreateTextTranscriptionDto.prototype, "language", void 0);
export class SaveProviderCredentialDto {
}
__decorate([
    IsString(),
    MinLength(20),
    MaxLength(512),
    __metadata("design:type", String)
], SaveProviderCredentialDto.prototype, "apiKey", void 0);
export class EnhanceTranscriptionDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2_000_000),
    __metadata("design:type", String)
], EnhanceTranscriptionDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsIn(['ar', 'en', 'auto']),
    __metadata("design:type", String)
], EnhanceTranscriptionDto.prototype, "locale", void 0);
__decorate([
    IsOptional(),
    IsIn(['clarity', 'punctuation', 'full']),
    __metadata("design:type", String)
], EnhanceTranscriptionDto.prototype, "mode", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], EnhanceTranscriptionDto.prototype, "apply", void 0);
__decorate([
    IsOptional(),
    IsIn(AI_FREE_ENHANCE_PROVIDERS),
    __metadata("design:type", Object)
], EnhanceTranscriptionDto.prototype, "provider", void 0);
export class MemorizeTranscriptionDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2_000_000),
    __metadata("design:type", String)
], MemorizeTranscriptionDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsIn(['ar', 'en', 'auto']),
    __metadata("design:type", String)
], MemorizeTranscriptionDto.prototype, "locale", void 0);
__decorate([
    IsOptional(),
    IsIn(['short', 'detailed']),
    __metadata("design:type", String)
], MemorizeTranscriptionDto.prototype, "depth", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], MemorizeTranscriptionDto.prototype, "includeFlashcards", void 0);
export class SummarizeTranscriptionDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2_000_000),
    __metadata("design:type", String)
], SummarizeTranscriptionDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsIn(['ar', 'en', 'auto']),
    __metadata("design:type", String)
], SummarizeTranscriptionDto.prototype, "locale", void 0);
