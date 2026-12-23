// Converted from So7baFit backend/entities/daily-ticket.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index } from 'typeorm';
import { CoreEntity } from './global.entity.js';
export const DAILY_TICKET_STATUSES = ['todo', 'doing', 'done'];
export const DAILY_TICKET_PRIORITIES = ['high', 'medium', 'low'];
export const DAILY_TICKET_MAX_TITLE = 120;
export const DAILY_TICKET_MAX_STEPS = 20;
export const DAILY_TICKET_MAX_NOTES = 5000;
export const DAILY_TICKET_MAX_ITEMS = 50;
export const DAILY_TICKET_MAX_ITEM_TEXT = 200;
export const DAILY_TICKET_REPEATS = ['none', 'daily'];
/** Days of completion history kept for a repeating ticket. */
export const DAILY_TICKET_MAX_HISTORY = 120;
/**
 * A personal daily task ticket (WhatsApp idle pane). A ticket can be split into `steps`;
 * `progress` counts the finished ones and the ticket is done when progress reaches steps.
 * `day` is the owner's local calendar day (YYYY-MM-DD) the ticket belongs to.
 */
let DailyTicket = class DailyTicket extends CoreEntity {
};
__decorate([
    Column({ type: 'uuid' }),
    __metadata("design:type", String)
], DailyTicket.prototype, "userId", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], DailyTicket.prototype, "no", void 0);
__decorate([
    Column({ type: 'varchar', length: DAILY_TICKET_MAX_TITLE }),
    __metadata("design:type", String)
], DailyTicket.prototype, "title", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'todo' }),
    __metadata("design:type", String)
], DailyTicket.prototype, "status", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'medium' }),
    __metadata("design:type", String)
], DailyTicket.prototype, "priority", void 0);
__decorate([
    Column({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], DailyTicket.prototype, "pinned", void 0);
__decorate([
    Column({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], DailyTicket.prototype, "steps", void 0);
__decorate([
    Column({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], DailyTicket.prototype, "progress", void 0);
__decorate([
    Column({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], DailyTicket.prototype, "day", void 0);
__decorate([
    Column({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], DailyTicket.prototype, "doneAt", void 0);
__decorate([
    Column({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], DailyTicket.prototype, "orderIndex", void 0);
__decorate([
    Column({ type: 'text', default: '' }),
    __metadata("design:type", String)
], DailyTicket.prototype, "notes", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], DailyTicket.prototype, "items", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: 'none' }),
    __metadata("design:type", Object)
], DailyTicket.prototype, "repeat", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], DailyTicket.prototype, "history", void 0);
DailyTicket = __decorate([
    Entity('daily_tickets'),
    Index(['userId', 'orderIndex'])
], DailyTicket);
export { DailyTicket };
