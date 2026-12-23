// Converted from So7baFit backend/src/whatsapp/dto/whatsapp-board.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsArray, IsBoolean, IsISO8601, IsOptional, IsString, IsUUID, MaxLength, ValidateNested, } from 'class-validator';
import { Type } from 'class-transformer';
export class BoardLabelDto {
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], BoardLabelDto.prototype, "id", void 0);
__decorate([
    IsString(),
    MaxLength(80),
    __metadata("design:type", String)
], BoardLabelDto.prototype, "name", void 0);
__decorate([
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], BoardLabelDto.prototype, "color", void 0);
export class BoardChecklistItemDto {
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], BoardChecklistItemDto.prototype, "id", void 0);
__decorate([
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], BoardChecklistItemDto.prototype, "text", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], BoardChecklistItemDto.prototype, "completed", void 0);
export class CreateBoardColumnDto {
}
__decorate([
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], CreateBoardColumnDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], CreateBoardColumnDto.prototype, "color", void 0);
export class UpdateBoardColumnDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(120),
    __metadata("design:type", String)
], UpdateBoardColumnDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(32),
    __metadata("design:type", String)
], UpdateBoardColumnDto.prototype, "color", void 0);
__decorate([
    IsOptional(),
    __metadata("design:type", Number)
], UpdateBoardColumnDto.prototype, "orderIndex", void 0);
export class ReorderBoardColumnsDto {
}
__decorate([
    IsArray(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], ReorderBoardColumnsDto.prototype, "columnIds", void 0);
export class CreateBoardCardDto {
}
__decorate([
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "description", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "columnId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "conversationId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "assignedUserId", void 0);
__decorate([
    IsOptional(),
    IsISO8601(),
    __metadata("design:type", String)
], CreateBoardCardDto.prototype, "dueAt", void 0);
export class UpdateBoardCardDto {
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "description", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "columnId", void 0);
__decorate([
    IsOptional(),
    __metadata("design:type", Number)
], UpdateBoardCardDto.prototype, "orderIndex", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "conversationId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "assignedUserId", void 0);
__decorate([
    IsOptional(),
    IsISO8601(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "dueAt", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateBoardCardDto.prototype, "isStarred", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(16),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "priority", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateBoardCardDto.prototype, "isCompleted", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => BoardLabelDto),
    __metadata("design:type", Array)
], UpdateBoardCardDto.prototype, "labels", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ValidateNested({ each: true }),
    Type(() => BoardChecklistItemDto),
    __metadata("design:type", Array)
], UpdateBoardCardDto.prototype, "checklist", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], UpdateBoardCardDto.prototype, "comments", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    __metadata("design:type", Array)
], UpdateBoardCardDto.prototype, "attachments", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateBoardCardDto.prototype, "coverImageUrl", void 0);
export class MoveBoardCardDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], MoveBoardCardDto.prototype, "columnId", void 0);
__decorate([
    IsOptional(),
    __metadata("design:type", Number)
], MoveBoardCardDto.prototype, "orderIndex", void 0);
export class ReorderBoardCardsDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], ReorderBoardCardsDto.prototype, "columnId", void 0);
__decorate([
    IsArray(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], ReorderBoardCardsDto.prototype, "cardIds", void 0);
export class CreateBoardCardFromMessagesDto {
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateBoardCardFromMessagesDto.prototype, "conversationId", void 0);
__decorate([
    IsArray(),
    IsUUID('4', { each: true }),
    __metadata("design:type", Array)
], CreateBoardCardFromMessagesDto.prototype, "messageIds", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateBoardCardFromMessagesDto.prototype, "columnId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500),
    __metadata("design:type", String)
], CreateBoardCardFromMessagesDto.prototype, "title", void 0);
