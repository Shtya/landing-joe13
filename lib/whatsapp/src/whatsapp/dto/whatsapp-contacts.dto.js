// Converted from So7baFit backend/src/whatsapp/dto/whatsapp-contacts.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsBoolean, IsIn, IsOptional, IsString, IsUUID, Length, Matches, MaxLength, } from 'class-validator';
/** ISO 3166-1 alpha-2, used only when the number has no `+`/`00` prefix. */
const COUNTRY = /^[A-Za-z]{2}$/;
const COUNTRY_MESSAGE = 'defaultCountry must be a two-letter country code';
export class LookupWhatsAppNumberDto {
}
__decorate([
    IsString(),
    Length(3, 40),
    __metadata("design:type", String)
], LookupWhatsAppNumberDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    Matches(COUNTRY, { message: COUNTRY_MESSAGE }),
    __metadata("design:type", String)
], LookupWhatsAppNumberDto.prototype, "defaultCountry", void 0);
export class CreateWhatsAppContactDto {
}
__decorate([
    IsString(),
    Length(3, 40),
    __metadata("design:type", String)
], CreateWhatsAppContactDto.prototype, "phone", void 0);
__decorate([
    IsString(),
    Length(1, 200),
    __metadata("design:type", String)
], CreateWhatsAppContactDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], CreateWhatsAppContactDto.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    Matches(COUNTRY, { message: COUNTRY_MESSAGE }),
    __metadata("design:type", String)
], CreateWhatsAppContactDto.prototype, "defaultCountry", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], CreateWhatsAppContactDto.prototype, "syncToWhatsApp", void 0);
__decorate([
    IsOptional(),
    IsIn(['manual', 'lookup']),
    __metadata("design:type", String)
], CreateWhatsAppContactDto.prototype, "source", void 0);
export class UpdateWhatsAppContactDto {
}
__decorate([
    IsOptional(),
    IsString(),
    Length(1, 200),
    __metadata("design:type", String)
], UpdateWhatsAppContactDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000),
    __metadata("design:type", String)
], UpdateWhatsAppContactDto.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateWhatsAppContactDto.prototype, "syncToWhatsApp", void 0);
export class MergeWhatsAppContactsDto {
}
__decorate([
    IsArray(),
    ArrayNotEmpty(),
    ArrayMaxSize(20),
    IsUUID('all', { each: true }),
    __metadata("design:type", Array)
], MergeWhatsAppContactsDto.prototype, "duplicateIds", void 0);
export class StartWhatsAppContactChatDto {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], StartWhatsAppContactChatDto.prototype, "contactId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Length(3, 40),
    __metadata("design:type", String)
], StartWhatsAppContactChatDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    Matches(COUNTRY, { message: COUNTRY_MESSAGE }),
    __metadata("design:type", String)
], StartWhatsAppContactChatDto.prototype, "defaultCountry", void 0);
