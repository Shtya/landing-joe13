// Converted from So7baFit backend/src/daily-tickets/daily-tickets.dto.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { DAILY_TICKET_MAX_ITEM_TEXT, DAILY_TICKET_MAX_ITEMS, DAILY_TICKET_MAX_NOTES, DAILY_TICKET_MAX_STEPS, DAILY_TICKET_MAX_TITLE, DAILY_TICKET_PRIORITIES, DAILY_TICKET_REPEATS, DAILY_TICKET_STATUSES, } from '../../entities/daily-ticket.entity.js';
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export class ListDailyTicketsQuery {
}
__decorate([
    IsOptional(),
    Matches(DAY),
    __metadata("design:type", String)
], ListDailyTicketsQuery.prototype, "today", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ListDailyTicketsQuery.prototype, "lang", void 0);
export class DailyTicketItemDto {
}
__decorate([
    IsString(),
    MinLength(1),
    MaxLength(40),
    __metadata("design:type", String)
], DailyTicketItemDto.prototype, "id", void 0);
__decorate([
    IsString(),
    MaxLength(DAILY_TICKET_MAX_ITEM_TEXT),
    __metadata("design:type", String)
], DailyTicketItemDto.prototype, "text", void 0);
__decorate([
    IsBoolean(),
    __metadata("design:type", Boolean)
], DailyTicketItemDto.prototype, "done", void 0);
class DailyTicketFields {
}
__decorate([
    IsOptional(),
    IsString(),
    MinLength(1),
    MaxLength(DAILY_TICKET_MAX_TITLE),
    __metadata("design:type", String)
], DailyTicketFields.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsIn(DAILY_TICKET_STATUSES),
    __metadata("design:type", Object)
], DailyTicketFields.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsIn(DAILY_TICKET_PRIORITIES),
    __metadata("design:type", Object)
], DailyTicketFields.prototype, "priority", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], DailyTicketFields.prototype, "pinned", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(DAILY_TICKET_MAX_STEPS),
    __metadata("design:type", Number)
], DailyTicketFields.prototype, "steps", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    Max(DAILY_TICKET_MAX_STEPS),
    __metadata("design:type", Number)
], DailyTicketFields.prototype, "progress", void 0);
__decorate([
    IsOptional(),
    Matches(DAY),
    __metadata("design:type", String)
], DailyTicketFields.prototype, "day", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], DailyTicketFields.prototype, "doneAt", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(DAILY_TICKET_MAX_NOTES),
    __metadata("design:type", String)
], DailyTicketFields.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    IsIn(DAILY_TICKET_REPEATS),
    __metadata("design:type", Object)
], DailyTicketFields.prototype, "repeat", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(DAILY_TICKET_MAX_ITEMS),
    ValidateNested({ each: true }),
    Type(() => DailyTicketItemDto),
    __metadata("design:type", Array)
], DailyTicketFields.prototype, "items", void 0);
export class UpdateDailyTicketDto extends DailyTicketFields {
}
export class CreateDailyTicketDto extends DailyTicketFields {
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateDailyTicketDto.prototype, "id", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateDailyTicketDto.prototype, "no", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDailyTicketDto.prototype, "index", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], CreateDailyTicketDto.prototype, "createdAt", void 0);
export class ReorderDailyTicketsDto {
}
__decorate([
    IsArray(),
    ArrayMaxSize(500),
    IsUUID('all', { each: true }),
    __metadata("design:type", Array)
], ReorderDailyTicketsDto.prototype, "ids", void 0);
export class ImportDailyTicketsDto {
}
__decorate([
    IsArray(),
    ArrayMaxSize(200),
    ValidateNested({ each: true }),
    Type(() => CreateDailyTicketDto),
    __metadata("design:type", Array)
], ImportDailyTicketsDto.prototype, "items", void 0);
