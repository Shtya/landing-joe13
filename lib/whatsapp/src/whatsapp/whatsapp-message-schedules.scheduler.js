// Converted from So7baFit backend/src/whatsapp/whatsapp-message-schedules.scheduler.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, Logger } from '../../runtime/nest-common.js';
import { Cron, CronExpression } from '../../runtime/nest-schedule.js';
import { WhatsAppMessageSchedulesService } from './services/whatsapp-message-schedules.service.js';
export class WhatsAppMessageSchedulesScheduler {
    constructor(schedules) {
        this.schedules = schedules;
        this.logger = new Logger(WhatsAppMessageSchedulesScheduler.name);
    }
    // Every 30s so a delayed reply goes out close to the minute it was set for.
    async handleDueSchedules() {
        try {
            const result = await this.schedules.processDue(new Date());
            if (result.processed > 0) {
                this.logger.log(`Processed ${result.processed} WhatsApp scheduled message run(s)`);
            }
        }
        catch (error) {
            this.logger.warn(`WhatsApp schedule tick failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
}
/* Converted from the Nest decorators of WhatsAppMessageSchedulesScheduler; read by lib/whatsapp/runtime. */
WhatsAppMessageSchedulesScheduler.__nest = {
    kind: 'service',
    inject: [
        { type: () => (WhatsAppMessageSchedulesService), name: "schedules" },
    ],
    crons: [{ method: 'handleDueSchedules', expression: () => (CronExpression.EVERY_30_SECONDS), options: () => (undefined) }],
};
