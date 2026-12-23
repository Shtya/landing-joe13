// Converted from So7baFit backend/entities/habit-tracker.entity.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, Index, Unique } from 'typeorm';
import { CoreEntity } from './global.entity.js';
/**
 * The "Habits" tab of Today's tickets (WhatsApp page): one row per user with every habit
 * (schedule, daily log, subtasks…), the motivation cards and the start of the 14-day plan.
 * Edits are merged by id (newest `updatedAt` wins), so a phone and a laptop never overwrite
 * each other's other habits.
 */
let HabitTracker = class HabitTracker extends CoreEntity {
};
__decorate([
    Column({ type: 'uuid' }),
    __metadata("design:type", String)
], HabitTracker.prototype, "userId", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], HabitTracker.prototype, "habits", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], HabitTracker.prototype, "cards", void 0);
__decorate([
    Column({ type: 'varchar', length: 10, default: '' }),
    __metadata("design:type", String)
], HabitTracker.prototype, "planStart", void 0);
__decorate([
    Column({ type: 'varchar', length: 64, default: '' }),
    __metadata("design:type", String)
], HabitTracker.prototype, "tz", void 0);
__decorate([
    Column({ type: 'varchar', length: 5, default: '' }),
    __metadata("design:type", String)
], HabitTracker.prototype, "lang", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], HabitTracker.prototype, "routines", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'[]'::jsonb" }),
    __metadata("design:type", Array)
], HabitTracker.prototype, "feed", void 0);
__decorate([
    Column({ type: 'jsonb', default: () => "'{}'::jsonb" }),
    __metadata("design:type", Object)
], HabitTracker.prototype, "sent", void 0);
__decorate([
    Column({ type: 'bigint', default: 0, transformer: { to: (v) => v, from: (v) => Number(v) || 0 } }),
    __metadata("design:type", Number)
], HabitTracker.prototype, "readAt", void 0);
HabitTracker = __decorate([
    Entity('habit_trackers'),
    Unique('uq_habit_tracker_user', ['userId']),
    Index(['userId'])
], HabitTracker);
export { HabitTracker };
