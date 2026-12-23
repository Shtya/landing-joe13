// Converted from So7baFit backend/entities/transcription.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn, } from 'typeorm';
let Transcription = class Transcription {
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Transcription.prototype, "id", void 0);
__decorate([
    Index(),
    Column({ type: 'uuid' }),
    __metadata("design:type", String)
], Transcription.prototype, "userId", void 0);
__decorate([
    Column({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], Transcription.prototype, "originalFileName", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'local' }),
    __metadata("design:type", String)
], Transcription.prototype, "provider", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], Transcription.prototype, "text", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Transcription.prototype, "originalText", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Transcription.prototype, "enhancedText", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Transcription.prototype, "enhancementMeta", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Transcription.prototype, "memorizePayload", void 0);
__decorate([
    Column({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Transcription.prototype, "summaryPayload", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, default: 'auto' }),
    __metadata("design:type", String)
], Transcription.prototype, "requestedLanguage", void 0);
__decorate([
    Column({ type: 'varchar', length: 16, nullable: true }),
    __metadata("design:type", String)
], Transcription.prototype, "detectedLanguage", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Transcription.prototype, "customVocabulary", void 0);
__decorate([
    Column({ type: 'double precision', default: 0 }),
    __metadata("design:type", Number)
], Transcription.prototype, "durationSeconds", void 0);
__decorate([
    Column({ type: 'double precision', default: 0 }),
    __metadata("design:type", Number)
], Transcription.prototype, "processingTimeSeconds", void 0);
__decorate([
    Column({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Transcription.prototype, "wordCount", void 0);
__decorate([
    Column({ type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Transcription.prototype, "characterCount", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], Transcription.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], Transcription.prototype, "updatedAt", void 0);
Transcription = __decorate([
    Entity('transcriptions'),
    Index(['userId', 'createdAt'])
], Transcription);
export { Transcription };
let TranscriptionProviderCredential = class TranscriptionProviderCredential {
};
__decorate([
    PrimaryColumn({ type: 'varchar', length: 32 }),
    __metadata("design:type", String)
], TranscriptionProviderCredential.prototype, "provider", void 0);
__decorate([
    Column({ type: 'text' }),
    __metadata("design:type", String)
], TranscriptionProviderCredential.prototype, "encryptedApiKey", void 0);
__decorate([
    Column({ type: 'varchar', length: 8 }),
    __metadata("design:type", String)
], TranscriptionProviderCredential.prototype, "keyLastFour", void 0);
__decorate([
    Column({ type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], TranscriptionProviderCredential.prototype, "updatedBy", void 0);
__decorate([
    CreateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], TranscriptionProviderCredential.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn({ type: 'timestamptz' }),
    __metadata("design:type", Date)
], TranscriptionProviderCredential.prototype, "updatedAt", void 0);
TranscriptionProviderCredential = __decorate([
    Entity('transcription_provider_credentials')
], TranscriptionProviderCredential);
export { TranscriptionProviderCredential };
