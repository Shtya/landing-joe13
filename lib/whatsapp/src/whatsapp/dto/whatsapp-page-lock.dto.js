// Converted from So7baFit backend/src/whatsapp/dto/whatsapp-page-lock.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsBoolean, IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { PAGE_LOCK_AUTO_MINUTES, PAGE_LOCK_MAX_LENGTH, PAGE_LOCK_MIN_LENGTH } from '../utils/whatsapp-page-lock.js';
export class SetupPageLockDto {
}
__decorate([
    IsString(),
    Length(PAGE_LOCK_MIN_LENGTH, PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], SetupPageLockDto.prototype, "passcode", void 0);
__decorate([
    IsOptional(),
    IsIn(PAGE_LOCK_AUTO_MINUTES),
    __metadata("design:type", Number)
], SetupPageLockDto.prototype, "autoLockMinutes", void 0);
export class VerifyPageLockDto {
}
__decorate([
    IsString(),
    MaxLength(PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], VerifyPageLockDto.prototype, "passcode", void 0);
export class UpdatePageLockSettingsDto {
}
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdatePageLockSettingsDto.prototype, "enabled", void 0);
__decorate([
    IsOptional(),
    IsIn(PAGE_LOCK_AUTO_MINUTES),
    __metadata("design:type", Number)
], UpdatePageLockSettingsDto.prototype, "autoLockMinutes", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdatePageLockSettingsDto.prototype, "lockOnHide", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdatePageLockSettingsDto.prototype, "lockOnOpen", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], UpdatePageLockSettingsDto.prototype, "passcode", void 0);
export class ChangePageLockDto {
}
__decorate([
    IsString(),
    MaxLength(PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], ChangePageLockDto.prototype, "currentPasscode", void 0);
__decorate([
    IsString(),
    Length(PAGE_LOCK_MIN_LENGTH, PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], ChangePageLockDto.prototype, "newPasscode", void 0);
export class RemovePageLockDto {
}
__decorate([
    IsString(),
    MaxLength(PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], RemovePageLockDto.prototype, "passcode", void 0);
export class ResetPageLockWithCodeDto {
}
__decorate([
    IsString(),
    Length(6, 6),
    __metadata("design:type", String)
], ResetPageLockWithCodeDto.prototype, "code", void 0);
__decorate([
    IsString(),
    Length(PAGE_LOCK_MIN_LENGTH, PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], ResetPageLockWithCodeDto.prototype, "newPasscode", void 0);
export class ResetPageLockWithAccountPasswordDto {
}
__decorate([
    IsString(),
    MaxLength(200),
    __metadata("design:type", String)
], ResetPageLockWithAccountPasswordDto.prototype, "accountPassword", void 0);
__decorate([
    IsString(),
    Length(PAGE_LOCK_MIN_LENGTH, PAGE_LOCK_MAX_LENGTH),
    __metadata("design:type", String)
], ResetPageLockWithAccountPasswordDto.prototype, "newPasscode", void 0);
