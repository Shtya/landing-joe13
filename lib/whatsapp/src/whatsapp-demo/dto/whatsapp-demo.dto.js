// Converted from So7baFit backend/src/whatsapp-demo/dto/whatsapp-demo.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { PartialType } from '../../../runtime/mapped-types/index.js';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsEnum, IsInt, IsLocale, IsNotEmpty, IsObject, IsOptional, IsPhoneNumber, IsString, IsUUID, Length, Max, MaxLength, Min, ValidateNested, } from 'class-validator';
import { DemoConversationSourceType, DemoDeletedMode, DemoEventType, DemoMessageDirection, DemoMessageStatus, DemoPresenceStatus, } from '../entities/whatsapp-demo.entity.js';
export class DemoFlagsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "useFakeContacts", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "useFakeTyping", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "useFakeMessages", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "overlayRealChats", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "randomTyping", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "randomDelays", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "hideDemoBadge", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DemoFlagsDto.prototype, "showcaseOnly", void 0);
export class UpdateDemoSettingsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateDemoSettingsDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateDemoSettingsDto.prototype, "activeProfileId", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => DemoFlagsDto),
    __metadata("design:type", DemoFlagsDto)
], UpdateDemoSettingsDto.prototype, "flags", void 0);
export class CreateDemoProfileDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(120),
    __metadata("design:type", String)
], CreateDemoProfileDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsLocale(),
    __metadata("design:type", String)
], CreateDemoProfileDto.prototype, "locale", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(-2147483648),
    Max(2147483647),
    __metadata("design:type", Number)
], CreateDemoProfileDto.prototype, "randomSeed", void 0);
export class UpdateDemoProfileDto extends PartialType(CreateDemoProfileDto) {
}
export class CreateDemoContactDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(160),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "photoAttachmentId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "avatarColor", void 0);
__decorate([
    IsOptional(),
    IsPhoneNumber(),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "about", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoContactDto.prototype, "verified", void 0);
__decorate([
    IsOptional(),
    IsEnum(DemoPresenceStatus),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "presenceStatus", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateDemoContactDto.prototype, "lastSeenAt", void 0);
export class UpdateDemoContactDto extends PartialType(CreateDemoContactDto) {
}
export class CreateDemoConversationDto {
}
__decorate([
    IsEnum(DemoConversationSourceType),
    __metadata("design:type", String)
], CreateDemoConversationDto.prototype, "sourceType", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateDemoConversationDto.prototype, "contactId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], CreateDemoConversationDto.prototype, "realAccountId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], CreateDemoConversationDto.prototype, "realConversationId", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoConversationDto.prototype, "pinned", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoConversationDto.prototype, "archived", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDemoConversationDto.prototype, "unreadCount", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateDemoConversationDto.prototype, "mutedUntil", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    __metadata("design:type", Number)
], CreateDemoConversationDto.prototype, "manualOrder", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], CreateDemoConversationDto.prototype, "overrides", void 0);
export class UpdateDemoConversationDto extends PartialType(CreateDemoConversationDto) {
}
export class CreateDemoReactionDto {
}
__decorate([
    IsString(),
    Length(1, 32),
    __metadata("design:type", String)
], CreateDemoReactionDto.prototype, "emoji", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(160),
    __metadata("design:type", String)
], CreateDemoReactionDto.prototype, "actorKey", void 0);
export class CreateDemoMessageDto {
}
__decorate([
    IsEnum(DemoMessageDirection),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "direction", void 0);
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(40),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100000),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "text", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "timestamp", void 0);
__decorate([
    IsOptional(),
    IsEnum(DemoMessageStatus),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoMessageDto.prototype, "showReadReceipt", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "replyToId", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoMessageDto.prototype, "forwarded", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "editedAt", void 0);
__decorate([
    IsOptional(),
    IsEnum(DemoDeletedMode),
    __metadata("design:type", String)
], CreateDemoMessageDto.prototype, "deletedMode", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], CreateDemoMessageDto.prototype, "location", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], CreateDemoMessageDto.prototype, "metadata", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], CreateDemoMessageDto.prototype, "attachmentIds", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => CreateDemoReactionDto),
    __metadata("design:type", Array)
], CreateDemoMessageDto.prototype, "reactions", void 0);
export class UpdateDemoMessageDto extends PartialType(CreateDemoMessageDto) {
}
export class CreateDemoEventDto {
}
__decorate([
    IsEnum(DemoEventType),
    __metadata("design:type", String)
], CreateDemoEventDto.prototype, "eventType", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateDemoEventDto.prototype, "conversationId", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDemoEventDto.prototype, "delayMs", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateDemoEventDto.prototype, "scheduledAt", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDemoEventDto.prototype, "durationMs", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoEventDto.prototype, "infinite", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoEventDto.prototype, "randomize", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], CreateDemoEventDto.prototype, "payload", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateDemoEventDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDemoEventDto.prototype, "sequence", void 0);
export class UpdateDemoEventDto extends PartialType(CreateDemoEventDto) {
}
