// Converted from So7baFit backend/src/meta-whatsapp/dto/meta-whatsapp.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsArray, IsBoolean, IsInt, IsObject, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested, } from 'class-validator';
import { Type } from 'class-transformer';
export class SaveMetaWhatsAppConfigDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(10),
    __metadata("design:type", String)
], SaveMetaWhatsAppConfigDto.prototype, "accessToken", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], SaveMetaWhatsAppConfigDto.prototype, "phoneNumberId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SaveMetaWhatsAppConfigDto.prototype, "wabaId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(8),
    __metadata("design:type", String)
], SaveMetaWhatsAppConfigDto.prototype, "verifyToken", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(8),
    __metadata("design:type", String)
], SaveMetaWhatsAppConfigDto.prototype, "appSecret", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], SaveMetaWhatsAppConfigDto.prototype, "enabled", void 0);
export class SendMetaTextDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SendMetaTextDto.prototype, "leadId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendMetaTextDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SendMetaTextDto.prototype, "conversationId", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], SendMetaTextDto.prototype, "text", void 0);
export class SendMetaTemplateDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SendMetaTemplateDto.prototype, "leadId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendMetaTemplateDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], SendMetaTemplateDto.prototype, "conversationId", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], SendMetaTemplateDto.prototype, "templateName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], SendMetaTemplateDto.prototype, "language", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], SendMetaTemplateDto.prototype, "components", void 0);
export class CreateMetaTemplateButtonDto {
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateMetaTemplateButtonDto.prototype, "type", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(25),
    __metadata("design:type", String)
], CreateMetaTemplateButtonDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateMetaTemplateButtonDto.prototype, "url", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(20),
    __metadata("design:type", String)
], CreateMetaTemplateButtonDto.prototype, "phone_number", void 0);
export class CreateMetaTemplateDto {
}
__decorate([
    IsString(),
    MinLength(3),
    MaxLength(512),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "name", void 0);
__decorate([
    IsString(),
    MinLength(2),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "language", void 0);
__decorate([
    IsString(),
    MinLength(3),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "category", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "bodyText", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "headerFormat", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "headerText", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "headerHandle", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateMetaTemplateDto.prototype, "footerText", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => CreateMetaTemplateButtonDto),
    __metadata("design:type", Array)
], CreateMetaTemplateDto.prototype, "buttons", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateMetaTemplateDto.prototype, "exampleBodyParams", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CreateMetaTemplateDto.prototype, "exampleHeaderParams", void 0);
export class EditMetaTemplateDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(3),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "category", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "bodyText", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "headerFormat", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "headerText", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "headerHandle", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], EditMetaTemplateDto.prototype, "existingHeaderComponent", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], EditMetaTemplateDto.prototype, "footerText", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => CreateMetaTemplateButtonDto),
    __metadata("design:type", Array)
], EditMetaTemplateDto.prototype, "buttons", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], EditMetaTemplateDto.prototype, "exampleBodyParams", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], EditMetaTemplateDto.prototype, "exampleHeaderParams", void 0);
export class CloneMetaTemplatesDto {
}
__decorate([
    IsOptional(),
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CloneMetaTemplatesDto.prototype, "names", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CloneMetaTemplatesDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CloneMetaTemplatesDto.prototype, "nameSuffix", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], CloneMetaTemplatesDto.prototype, "nameMap", void 0);
export class CreateFromMetaLibraryDto {
}
__decorate([
    IsString(),
    MinLength(3),
    MaxLength(512),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "name", void 0);
__decorate([
    IsString(),
    MinLength(2),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "language", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "libraryTemplateName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], CreateFromMetaLibraryDto.prototype, "libraryTemplateButtonInputs", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], CreateFromMetaLibraryDto.prototype, "buttons", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "buttonUrl", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateFromMetaLibraryDto.prototype, "buttonPhone", void 0);
export class MetaBulkLeadRefDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], MetaBulkLeadRefDto.prototype, "leadId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], MetaBulkLeadRefDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], MetaBulkLeadRefDto.prototype, "displayName", void 0);
export class CheckMetaBulkPhonesDto {
}
__decorate([
    IsArray(),
    IsString({ each: true }),
    __metadata("design:type", Array)
], CheckMetaBulkPhonesDto.prototype, "phones", void 0);
export class StartMetaBulkDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], StartMetaBulkDto.prototype, "jobId", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => MetaBulkLeadRefDto),
    __metadata("design:type", Array)
], StartMetaBulkDto.prototype, "recipients", void 0);
__decorate([
    IsString(),
    MinLength(1),
    __metadata("design:type", String)
], StartMetaBulkDto.prototype, "templateName", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], StartMetaBulkDto.prototype, "language", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], StartMetaBulkDto.prototype, "components", void 0);
__decorate([
    IsOptional(),
    IsObject(),
    __metadata("design:type", Object)
], StartMetaBulkDto.prototype, "variableMap", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(60),
    __metadata("design:type", Number)
], StartMetaBulkDto.prototype, "rateLimitPerMinute", void 0);
export class OpenLeadConversationDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], OpenLeadConversationDto.prototype, "leadId", void 0);
export class OpenMetaPhoneDto {
}
__decorate([
    IsString(),
    MinLength(8),
    MaxLength(32),
    __metadata("design:type", String)
], OpenMetaPhoneDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], OpenMetaPhoneDto.prototype, "displayName", void 0);
export class SetMetaConversationFavoriteDto {
}
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], SetMetaConversationFavoriteDto.prototype, "isFavorite", void 0);
export class CreateMetaQuickReplyDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], CreateMetaQuickReplyDto.prototype, "title", void 0);
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], CreateMetaQuickReplyDto.prototype, "body", void 0);
export class UpdateMetaQuickReplyDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(120),
    __metadata("design:type", String)
], UpdateMetaQuickReplyDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(4000),
    __metadata("design:type", String)
], UpdateMetaQuickReplyDto.prototype, "body", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    Max(9999),
    __metadata("design:type", Number)
], UpdateMetaQuickReplyDto.prototype, "sortOrder", void 0);
export class TranslateMetaTextDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(4500),
    __metadata("design:type", String)
], TranslateMetaTextDto.prototype, "text", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TranslateMetaTextDto.prototype, "targetLang", void 0);
