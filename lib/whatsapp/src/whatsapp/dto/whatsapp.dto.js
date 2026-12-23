// Converted from So7baFit backend/src/whatsapp/dto/whatsapp.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsArray, ArrayMaxSize, ArrayNotEmpty, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUrl, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateIf, ValidateNested, } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateWhatsAppAccountDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], CreateWhatsAppAccountDto.prototype, "label", void 0);
__decorate([
    IsOptional(),
    IsIn(['baileys', 'wppconnect']),
    __metadata("design:type", String)
], CreateWhatsAppAccountDto.prototype, "providerName", void 0);
export class ConnectWhatsAppAccountDto {
}
__decorate([
    IsOptional(),
    IsString(),
    Matches(/^\+?[1-9]\d{6,14}$/, {
        message: 'phoneNumber must be a valid international number, e.g. +201234567890',
    }),
    __metadata("design:type", String)
], ConnectWhatsAppAccountDto.prototype, "phoneNumber", void 0);
__decorate([
    IsOptional(),
    IsIn(['qr', 'pairing_code']),
    __metadata("design:type", String)
], ConnectWhatsAppAccountDto.prototype, "mode", void 0);
export class WhatsAppAccountAccessItemDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], WhatsAppAccountAccessItemDto.prototype, "userId", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccessItemDto.prototype, "canView", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccessItemDto.prototype, "canUse", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccessItemDto.prototype, "canManage", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccessItemDto.prototype, "canAssign", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppAccountAccessItemDto.prototype, "canTransfer", void 0);
export class UpdateWhatsAppAccountAccessDto {
}
__decorate([
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => WhatsAppAccountAccessItemDto),
    __metadata("design:type", Array)
], UpdateWhatsAppAccountAccessDto.prototype, "access", void 0);
export class UpdateWhatsAppPrivacySettingsDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateWhatsAppPrivacySettingsDto.prototype, "hideStatusViewReceipts", void 0);
__decorate([
    IsIn(['on_open', 'on_reply', 'manual', 'never']),
    __metadata("design:type", String)
], UpdateWhatsAppPrivacySettingsDto.prototype, "readReceiptMode", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateWhatsAppPrivacySettingsDto.prototype, "holdDeliveryReceipts", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateWhatsAppPrivacySettingsDto.prototype, "hideTypingIndicator", void 0);
export class UpdateWhatsAppNotificationPreferencesDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateWhatsAppNotificationPreferencesDto.prototype, "notificationsEnabled", void 0);
/** Must be declared before SendWhatsAppMessageDto — emitDecoratorMetadata reads the type eagerly. */
export class WhatsAppContactPayloadDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], WhatsAppContactPayloadDto.prototype, "displayName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], WhatsAppContactPayloadDto.prototype, "phoneNumber", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], WhatsAppContactPayloadDto.prototype, "waId", void 0);
export class SendWhatsAppMessageDto {
}
__decorate([
    IsIn(['text', 'image', 'video', 'audio', 'voice', 'document', 'sticker', 'contact']),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "fileId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "fileName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "caption", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "quotedProviderMessageId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendWhatsAppMessageDto.prototype, "clientMessageId", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(256),
    IsString({ each: true }),
    MaxLength(160, { each: true }),
    __metadata("design:type", Array)
], SendWhatsAppMessageDto.prototype, "mentions", void 0);
__decorate([
    IsOptional(),
    ValidateNested(),
    Type(() => WhatsAppContactPayloadDto),
    __metadata("design:type", WhatsAppContactPayloadDto)
], SendWhatsAppMessageDto.prototype, "contact", void 0);
export class EditWhatsAppMessageDto {
}
__decorate([
    IsString(),
    MaxLength(4096),
    __metadata("design:type", String)
], EditWhatsAppMessageDto.prototype, "text", void 0);
export class ReactWhatsAppMessageDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(16),
    __metadata("design:type", String)
], ReactWhatsAppMessageDto.prototype, "emoji", void 0);
export class ForwardWhatsAppMessageDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], ForwardWhatsAppMessageDto.prototype, "targetConversationId", void 0);
/** Re-send message content as a fresh outbound message (no WhatsApp "Forwarded" label). */
export class ShareWhatsAppMessagesAsOriginalDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], ShareWhatsAppMessagesAsOriginalDto.prototype, "targetConversationId", void 0);
__decorate([
    IsArray(),
    ArrayNotEmpty(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], ShareWhatsAppMessagesAsOriginalDto.prototype, "messageIds", void 0);
export class ToggleWhatsAppMessageDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], ToggleWhatsAppMessageDto.prototype, "enabled", void 0);
export class DeleteWhatsAppMessageDto {
}
__decorate([
    IsIn(['local', 'everyone']),
    __metadata("design:type", String)
], DeleteWhatsAppMessageDto.prototype, "mode", void 0);
export class AssignWhatsAppConversationDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], AssignWhatsAppConversationDto.prototype, "userId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], AssignWhatsAppConversationDto.prototype, "note", void 0);
export class CreateWhatsAppConversationNoteDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateWhatsAppConversationNoteDto.prototype, "text", void 0);
export class CreateWhatsAppMessageGroupDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], CreateWhatsAppMessageGroupDto.prototype, "name", void 0);
export class RenameWhatsAppMessageGroupDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], RenameWhatsAppMessageGroupDto.prototype, "name", void 0);
export class WhatsAppMessageGroupMessagesDto {
}
__decorate([
    IsArray(),
    ArrayNotEmpty(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], WhatsAppMessageGroupMessagesDto.prototype, "messageIds", void 0);
export class PublishWhatsAppStatusDto {
}
__decorate([
    IsIn(['text', 'image', 'video']),
    __metadata("design:type", String)
], PublishWhatsAppStatusDto.prototype, "type", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], PublishWhatsAppStatusDto.prototype, "content", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], PublishWhatsAppStatusDto.prototype, "caption", void 0);
export class UpdateWhatsAppStoryAudienceDto {
}
__decorate([
    IsIn(['contacts', 'saved', 'except', 'only']),
    __metadata("design:type", String)
], UpdateWhatsAppStoryAudienceDto.prototype, "mode", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(800),
    IsString({ each: true }),
    MaxLength(80, { each: true }),
    __metadata("design:type", Array)
], UpdateWhatsAppStoryAudienceDto.prototype, "waIds", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(800),
    IsString({ each: true }),
    MaxLength(80, { each: true }),
    __metadata("design:type", Array)
], UpdateWhatsAppStoryAudienceDto.prototype, "extraWaIds", void 0);
export class RepostWhatsAppStatusDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(700),
    __metadata("design:type", String)
], RepostWhatsAppStatusDto.prototype, "text", void 0);
export class SaveWhatsAppVoiceChangerSettingsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "configured", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "preset", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    __metadata("design:type", Number)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "pitchSemitones", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], SaveWhatsAppVoiceChangerSettingsDto.prototype, "voiceId", void 0);
export class SaveWhatsAppVoiceChangerCredentialDto {
}
__decorate([
    IsString(),
    MinLength(8),
    MaxLength(500),
    __metadata("design:type", String)
], SaveWhatsAppVoiceChangerCredentialDto.prototype, "apiKey", void 0);
export class CloneWhatsAppVoiceDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], CloneWhatsAppVoiceDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(16),
    __metadata("design:type", String)
], CloneWhatsAppVoiceDto.prototype, "consent", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], CloneWhatsAppVoiceDto.prototype, "cloneProvider", void 0);
export class TransformWhatsAppVoiceDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], TransformWhatsAppVoiceDto.prototype, "provider", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], TransformWhatsAppVoiceDto.prototype, "preset", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(16),
    __metadata("design:type", String)
], TransformWhatsAppVoiceDto.prototype, "pitchSemitones", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], TransformWhatsAppVoiceDto.prototype, "voiceId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], TransformWhatsAppVoiceDto.prototype, "apiKey", void 0);
/*
 * Conversation-flag and presence bodies. These endpoints previously declared
 * inline object types, which makes Nest skip the global ValidationPipe entirely
 * (no metatype to validate against). Field sets match exactly what the dashboard
 * sends, so `forbidNonWhitelisted` cannot reject a legitimate request.
 */
export class OpenWhatsAppConversationDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(140),
    __metadata("design:type", String)
], OpenWhatsAppConversationDto.prototype, "chatId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], OpenWhatsAppConversationDto.prototype, "title", void 0);
export class SetWhatsAppConversationFavoriteDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetWhatsAppConversationFavoriteDto.prototype, "isFavorite", void 0);
export class SetWhatsAppConversationKeepInTouchDto {
}
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    Max(365),
    __metadata("design:type", Number)
], SetWhatsAppConversationKeepInTouchDto.prototype, "days", void 0);
__decorate([
    IsOptional(),
    IsIn(['friends', 'family', 'football', 'acquaintances', 'unknown']),
    __metadata("design:type", String)
], SetWhatsAppConversationKeepInTouchDto.prototype, "group", void 0);
export class SetWhatsAppConversationPinnedDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetWhatsAppConversationPinnedDto.prototype, "isPinned", void 0);
export class SetWhatsAppConversationArchivedDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetWhatsAppConversationArchivedDto.prototype, "isArchived", void 0);
export class SetWhatsAppConversationMutedDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetWhatsAppConversationMutedDto.prototype, "isMuted", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(40),
    __metadata("design:type", String)
], SetWhatsAppConversationMutedDto.prototype, "mutedUntil", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], SetWhatsAppConversationMutedDto.prototype, "durationMinutes", void 0);
export class SendWhatsAppPresenceDto {
}
__decorate([
    IsOptional(),
    IsIn(['composing', 'recording', 'paused', 'available']),
    __metadata("design:type", String)
], SendWhatsAppPresenceDto.prototype, "state", void 0);
export class DeleteWhatsAppPendingUploadDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(400),
    __metadata("design:type", String)
], DeleteWhatsAppPendingUploadDto.prototype, "fileId", void 0);
/**
 * Mini audio editor options for turning a video attachment into a voice note.
 * The service clamps these against the real source duration; the bounds here
 * only reject obvious junk before any FFmpeg work starts.
 */
export class WhatsAppVoiceEditDto {
}
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(86_400),
    __metadata("design:type", Number)
], WhatsAppVoiceEditDto.prototype, "startSeconds", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0),
    Max(86_400),
    __metadata("design:type", Number)
], WhatsAppVoiceEditDto.prototype, "endSeconds", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0.25),
    Max(3),
    __metadata("design:type", Number)
], WhatsAppVoiceEditDto.prototype, "gain", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppVoiceEditDto.prototype, "noiseReduction", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppVoiceEditDto.prototype, "voiceEnhancement", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], WhatsAppVoiceEditDto.prototype, "removeBackgroundMusic", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], WhatsAppVoiceEditDto.prototype, "clientMessageId", void 0);
export class CreateWhatsAppLibraryFolderDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], CreateWhatsAppLibraryFolderDto.prototype, "name", void 0);
export class RenameWhatsAppLibraryFolderDto extends CreateWhatsAppLibraryFolderDto {
}
export class SaveWhatsAppLibraryAttachmentDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], SaveWhatsAppLibraryAttachmentDto.prototype, "attachmentId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SaveWhatsAppLibraryAttachmentDto.prototype, "folderId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], SaveWhatsAppLibraryAttachmentDto.prototype, "title", void 0);
/** Voice edit options plus where to file the result. */
export class SaveWhatsAppLibraryVoiceEditDto extends WhatsAppVoiceEditDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], SaveWhatsAppLibraryVoiceEditDto.prototype, "attachmentId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SaveWhatsAppLibraryVoiceEditDto.prototype, "folderId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], SaveWhatsAppLibraryVoiceEditDto.prototype, "title", void 0);
export class UpdateWhatsAppLibraryItemDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], UpdateWhatsAppLibraryItemDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    ValidateIf((_, value) => value !== null),
    IsUUID(),
    __metadata("design:type", String)
], UpdateWhatsAppLibraryItemDto.prototype, "folderId", void 0);
export class SendWhatsAppLibraryItemDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], SendWhatsAppLibraryItemDto.prototype, "conversationId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], SendWhatsAppLibraryItemDto.prototype, "clientMessageId", void 0);
export class StartWhatsAppSocialDownloadDto {
}
__decorate([
    IsUrl({ protocols: ['http', 'https'], require_protocol: true }),
    MaxLength(1024),
    __metadata("design:type", String)
], StartWhatsAppSocialDownloadDto.prototype, "url", void 0);
export class PrepareWhatsAppStoryDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], PrepareWhatsAppStoryDto.prototype, "attachmentId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], PrepareWhatsAppStoryDto.prototype, "socialDownloadId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(700),
    __metadata("design:type", String)
], PrepareWhatsAppStoryDto.prototype, "caption", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(5),
    Max(180),
    __metadata("design:type", Number)
], PrepareWhatsAppStoryDto.prototype, "maxPartSeconds", void 0);
export class ViewWhatsAppStatusDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(60),
    __metadata("design:type", String)
], ViewWhatsAppStatusDto.prototype, "senderWaId", void 0);
export class ReplyWhatsAppStatusDto {
}
__decorate([
    IsString(),
    MaxLength(4096),
    __metadata("design:type", String)
], ReplyWhatsAppStatusDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], ReplyWhatsAppStatusDto.prototype, "clientMessageId", void 0);
export class ReactWhatsAppStatusDto {
}
__decorate([
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], ReactWhatsAppStatusDto.prototype, "emoji", void 0);
export class LikeWhatsAppStatusDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], LikeWhatsAppStatusDto.prototype, "liked", void 0);
