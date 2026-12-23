// Converted from So7baFit backend/src/whatsapp/dto/whatsapp-schedule.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ArrayMaxSize, ArrayMinSize, ArrayNotEmpty, IsArray, IsDateString, IsIn, IsInt, IsOptional, IsString, IsUUID, Matches, MaxLength, } from 'class-validator';
export class CreateWhatsAppMessageScheduleDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "title", void 0);
__decorate([
    IsIn(['text', 'image', 'video', 'audio', 'voice', 'document', 'sticker']),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(5000),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(5000),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "caption", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1024),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "fileId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "fileName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(128),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "quotedProviderMessageId", void 0);
__decorate([
    ArrayNotEmpty(),
    ArrayMinSize(1),
    ArrayMaxSize(50),
    IsArray(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], CreateWhatsAppMessageScheduleDto.prototype, "conversationIds", void 0);
__decorate([
    IsIn(['once', 'recurring']),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "scheduleKind", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "scheduledAt", void 0);
__decorate([
    IsOptional(),
    Matches(/^([01]\d|2[0-3]):[0-5]\d$/),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "timeOfDay", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsInt({ each: true }),
    __metadata("design:type", Array)
], CreateWhatsAppMessageScheduleDto.prototype, "daysOfWeek", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "recurrenceStartDate", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "recurrenceEndDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "timezone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], CreateWhatsAppMessageScheduleDto.prototype, "clientMessageId", void 0);
export class UpdateWhatsAppMessageScheduleDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(5000),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "scheduledAt", void 0);
__decorate([
    IsOptional(),
    Matches(/^([01]\d|2[0-3]):[0-5]\d$/),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "timeOfDay", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsInt({ each: true }),
    __metadata("design:type", Array)
], UpdateWhatsAppMessageScheduleDto.prototype, "daysOfWeek", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "recurrenceEndDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], UpdateWhatsAppMessageScheduleDto.prototype, "timezone", void 0);
