// Converted from So7baFit backend/src/phone-intelligence/dto/phone-intelligence.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength, MinLength, } from 'class-validator';
import { Transform } from 'class-transformer';
import { PhoneReportCategory } from '../entities/phone-intelligence.entity.js';
export class LookupPhoneDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MinLength(4),
    MaxLength(32),
    __metadata("design:type", String)
], LookupPhoneDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(8),
    __metadata("design:type", String)
], LookupPhoneDto.prototype, "countryCode", void 0);
__decorate([
    IsOptional(),
    IsString(),
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    MaxLength(120),
    __metadata("design:type", String)
], LookupPhoneDto.prototype, "nameHint", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    Transform(({ value }) => value === true || value === 'true' || value === 1 || value === '1'),
    __metadata("design:type", Boolean)
], LookupPhoneDto.prototype, "refresh", void 0);
export class CreatePhoneReportDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MinLength(4),
    MaxLength(32),
    __metadata("design:type", String)
], CreatePhoneReportDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(8),
    __metadata("design:type", String)
], CreatePhoneReportDto.prototype, "countryCode", void 0);
__decorate([
    IsEnum(PhoneReportCategory),
    __metadata("design:type", String)
], CreatePhoneReportDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], CreatePhoneReportDto.prototype, "comment", void 0);
export class DisputeMatchDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    __metadata("design:type", String)
], DisputeMatchDto.prototype, "matchId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], DisputeMatchDto.prototype, "reason", void 0);
export class SavePhoneProviderCredentialDto {
}
__decorate([
    IsObject(),
    __metadata("design:type", Object)
], SavePhoneProviderCredentialDto.prototype, "fields", void 0);
export class AnalyzePhoneReportDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(8),
    __metadata("design:type", String)
], AnalyzePhoneReportDto.prototype, "locale", void 0);
__decorate([
    IsObject(),
    __metadata("design:type", Object)
], AnalyzePhoneReportDto.prototype, "report", void 0);
export class UpsertPhoneSearchSiteDto {
}
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(120),
    __metadata("design:type", String)
], UpsertPhoneSearchSiteDto.prototype, "name", void 0);
__decorate([
    IsString(),
    IsNotEmpty(),
    MaxLength(1024),
    __metadata("design:type", String)
], UpsertPhoneSearchSiteDto.prototype, "urlTemplate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(255),
    __metadata("design:type", String)
], UpsertPhoneSearchSiteDto.prototype, "domain", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpsertPhoneSearchSiteDto.prototype, "mode", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    Transform(({ value }) => value === true || value === 'true' || value === 1 || value === '1'),
    __metadata("design:type", Boolean)
], UpsertPhoneSearchSiteDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    Transform(({ value }) => value === true || value === 'true' || value === 1 || value === '1'),
    __metadata("design:type", Boolean)
], UpsertPhoneSearchSiteDto.prototype, "needsLogin", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000),
    __metadata("design:type", String)
], UpsertPhoneSearchSiteDto.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    __metadata("design:type", Number)
], UpsertPhoneSearchSiteDto.prototype, "sortOrder", void 0);
