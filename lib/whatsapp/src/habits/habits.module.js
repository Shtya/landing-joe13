// Converted from So7baFit backend/src/habits/habits.module.ts for JOE13 (see WHATSAPP_PORT.md).
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Body, Controller, Get, Injectable, Logger, Module, Post, Put, Query, Req, UnauthorizedException, UseGuards } from '../../runtime/nest-common.js';
import { Cron, CronExpression } from '../../runtime/nest-schedule.js';
import { InjectRepository, TypeOrmModule } from '../../runtime/nest-typeorm.js';
import { IsArray, IsIn, IsNumber, IsOptional, IsString, Matches, MaxLength, ArrayMaxSize } from 'class-validator';
import { Repository } from 'typeorm';
import { HabitTracker } from '../../entities/habit-tracker.entity.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { NotificationModule } from '../notification/notification.module.js';
import { WebPushService } from '../notification/web-push.service.js';
import { CARDS_MAX, HABITS_MAX, cleanCard, cleanDay, cleanHabit, mergeById } from './habits.util.js';
import { appendFeed, dueHabitAlerts, pushText, unreadCount, validZone } from './habits-reminders.util.js';
/** Production runs with synchronize off: create the table at boot (idempotent, additive). */
const SCHEMA = [
    `CREATE TABLE IF NOT EXISTS habit_trackers (
		id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
		created_at timestamptz NOT NULL DEFAULT now(),
		updated_at timestamptz NOT NULL DEFAULT now(),
		deleted_at timestamptz NULL,
		"userId" uuid NOT NULL,
		habits jsonb NOT NULL DEFAULT '[]'::jsonb,
		cards jsonb NOT NULL DEFAULT '[]'::jsonb,
		"planStart" varchar(10) NOT NULL DEFAULT '',
		CONSTRAINT uq_habit_tracker_user UNIQUE ("userId")
	)`,
    // Habits chat (reminders): its own list, then the feed and what was sent
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS routines jsonb NOT NULL DEFAULT '[]'::jsonb`,
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS tz varchar(64) NOT NULL DEFAULT ''`,
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS lang varchar(5) NOT NULL DEFAULT ''`,
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS feed jsonb NOT NULL DEFAULT '[]'::jsonb`,
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS sent jsonb NOT NULL DEFAULT '{}'::jsonb`,
    `ALTER TABLE habit_trackers ADD COLUMN IF NOT EXISTS "readAt" bigint NOT NULL DEFAULT 0`,
];
export class HabitsQuery {
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], HabitsQuery.prototype, "lang", void 0);
/** Only what changed: the server merges habits and cards by id. */
export class PutHabitsDto {
}
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(HABITS_MAX),
    __metadata("design:type", Array)
], PutHabitsDto.prototype, "habits", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(CARDS_MAX),
    __metadata("design:type", Array)
], PutHabitsDto.prototype, "cards", void 0);
__decorate([
    IsOptional(),
    IsArray(),
    ArrayMaxSize(HABITS_MAX),
    __metadata("design:type", Array)
], PutHabitsDto.prototype, "routines", void 0);
__decorate([
    IsOptional(),
    Matches(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], PutHabitsDto.prototype, "planStart", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(64),
    __metadata("design:type", String)
], PutHabitsDto.prototype, "tz", void 0);
__decorate([
    IsOptional(),
    IsIn(['ar', 'en']),
    __metadata("design:type", String)
], PutHabitsDto.prototype, "lang", void 0);
export class ReadHabitsDto {
}
__decorate([
    IsOptional(),
    IsNumber(),
    __metadata("design:type", Number)
], ReadHabitsDto.prototype, "at", void 0);
export class HabitsService {
    constructor(repo, webPush) {
        this.repo = repo;
        this.webPush = webPush;
        this.logger = new Logger(HabitsService.name);
        this.ticking = false;
    }
    async onModuleInit() {
        try {
            for (const sql of SCHEMA)
                await this.repo.query(sql);
        }
        catch (error) {
            this.logger.warn(`habit_trackers table not ensured: ${error?.message || error}`);
        }
    }
    toClient(row) {
        return {
            habits: Array.isArray(row?.habits) ? row.habits : [],
            cards: Array.isArray(row?.cards) ? row.cards : [],
            routines: Array.isArray(row?.routines) ? row.routines : [],
            planStart: row?.planStart || '',
            ...this.inboxOf(row),
        };
    }
    inboxOf(row) {
        const feed = Array.isArray(row?.feed) ? row.feed : [];
        const readAt = Number(row?.readAt) || 0;
        return { feed, readAt, unread: unreadCount(feed, readAt), tz: row?.tz || '' };
    }
    async get(userId) {
        return this.toClient(await this.repo.findOne({ where: { userId } }));
    }
    async inbox(userId) {
        return this.inboxOf(await this.repo.findOne({ where: { userId } }));
    }
    async put(userId, dto) {
        let row = await this.repo.findOne({ where: { userId } });
        if (!row)
            row = await this.repo.save(this.repo.create({ userId, habits: [], cards: [], routines: [], planStart: '' }));
        // Only the columns this request changes, so a reminder written meanwhile is not lost.
        const patch = {};
        if (dto.habits)
            patch.habits = mergeById(row.habits, dto.habits, cleanHabit, HABITS_MAX);
        if (dto.cards)
            patch.cards = mergeById(row.cards, dto.cards, cleanCard, CARDS_MAX);
        if (dto.routines)
            patch.routines = mergeById(row.routines, dto.routines, cleanHabit, HABITS_MAX);
        if (dto.planStart && cleanDay(dto.planStart))
            patch.planStart = dto.planStart;
        if (dto.tz && validZone(dto.tz))
            patch.tz = dto.tz;
        if (dto.lang)
            patch.lang = dto.lang;
        if (Object.keys(patch).length)
            await this.repo.update({ id: row.id }, patch);
        return this.toClient({ ...row, ...patch });
    }
    async read(userId, at) {
        const row = await this.repo.findOne({ where: { userId } });
        if (!row)
            return this.inboxOf(null);
        const readAt = Math.max(Number(row.readAt) || 0, Math.min(Number(at) || Date.now(), Date.now()));
        await this.repo.update({ id: row.id }, { readAt });
        return this.inboxOf({ ...row, readAt });
    }
    /** One pass over every Habits chat list with a reminder time (see habits-reminders.util.ts). */
    async tick(now = new Date()) {
        if (this.ticking)
            return;
        this.ticking = true;
        try {
            const rows = await this.repo
                .createQueryBuilder('t')
                .where(`t.routines::text LIKE '%"time": "%' OR t.routines::text LIKE '%"time":"%'`)
                .getMany();
            for (const row of rows) {
                try {
                    await this.tickOne(row, now);
                }
                catch (error) {
                    this.logger.warn(`habit reminders for ${row.userId}: ${error?.message || error}`);
                }
            }
        }
        finally {
            this.ticking = false;
        }
    }
    async tickOne(row, now) {
        const due = dueHabitAlerts({ habits: row.routines, sent: row.sent, tz: row.tz, now });
        const sentChanged = JSON.stringify(due.sent) !== JSON.stringify(row.sent || {});
        if (!due.items.length && !sentChanged)
            return;
        const feed = appendFeed(row.feed, due.items.map(({ push, ...item }) => item), now.getTime());
        // Claim this step only if no other server process got here first (same `sent` as read).
        const result = await this.repo
            .createQueryBuilder()
            .update(HabitTracker)
            .set({ sent: due.sent, feed: feed })
            .where('id = :id AND sent = CAST(:old AS jsonb)', { id: row.id, old: JSON.stringify(row.sent || {}) })
            .execute();
        if (!result.affected)
            return;
        const ar = row.lang !== 'en';
        const byId = new Map((row.routines || []).map(h => [String(h.id), h]));
        const unread = unreadCount(feed, Number(row.readAt) || 0);
        for (const item of due.items) {
            if (!item.push)
                continue;
            const text = pushText(item, ar, byId);
            await this.webPush
                .sendToUser(row.userId, {
                ...text,
                url: '/dashboard/whatsapp?tab=chats&habits=1',
                tag: item.kind === 'digest' ? 'habits-digest' : `habit-${item.habitId}`,
                data: { kind: 'habit', habitId: item.habitId || null, feedId: item.id, unread },
            })
                .catch(error => this.logger.warn(`habit push failed: ${error?.message || error}`));
        }
    }
}
export class HabitsScheduler {
    constructor(service) {
        this.service = service;
    }
    async handleTick() {
        await this.service.tick(new Date());
    }
}
export class HabitsController {
    constructor(service) {
        this.service = service;
    }
    userId(req) {
        const id = req.user?.id;
        if (!id)
            throw new UnauthorizedException();
        return String(id);
    }
    get(req, _query) {
        return this.service.get(this.userId(req));
    }
    /** The Habits chat only (feed + unread), for the pinned row's polling. */
    inbox(req, _query) {
        return this.service.inbox(this.userId(req));
    }
    read(req, body) {
        return this.service.read(this.userId(req), body?.at);
    }
    put(req, body) {
        return this.service.put(this.userId(req), body);
    }
}
export class HabitsModule {
}
/* Converted from the Nest decorators of HabitsService; read by lib/whatsapp/runtime. */
HabitsService.__nest = {
    kind: 'service',
    inject: [
        { repo: () => (HabitTracker), name: "repo" },
        { type: () => (WebPushService), name: "webPush" },
    ],
};
/* Converted from the Nest decorators of HabitsScheduler; read by lib/whatsapp/runtime. */
HabitsScheduler.__nest = {
    kind: 'service',
    inject: [
        { type: () => (HabitsService), name: "service" },
    ],
    crons: [{ method: 'handleTick', expression: () => (CronExpression.EVERY_MINUTE), options: () => (undefined) }],
};
/* Converted from the Nest decorators of HabitsController; read by lib/whatsapp/runtime. */
HabitsController.__nest = {
    kind: 'controller',
    prefix: 'habits',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (HabitsService), name: "service" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'get', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: undefined, pipes: () => [], type: () => (HabitsQuery) }] },
        { verb: 'GET', path: 'inbox', handler: 'inbox', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: undefined, pipes: () => [], type: () => (HabitsQuery) }] },
        { verb: 'POST', path: 'read', handler: 'read', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReadHabitsDto) }] },
        { verb: 'PUT', path: '', handler: 'put', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (PutHabitsDto) }] },
    ],
};
