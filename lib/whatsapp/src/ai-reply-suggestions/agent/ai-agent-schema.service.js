// Converted from So7baFit backend/src/ai-reply-suggestions/agent/ai-agent-schema.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, Logger } from '../../../runtime/nest-common.js';
import { InjectDataSource } from '../../../runtime/nest-typeorm.js';
import { DataSource } from 'typeorm';
import { AI_AGENT_SCHEMA_STATEMENTS } from './ai-agent.schema.js';
/** Ensures the AI agent tables exist (production runs with synchronize off). */
export class AiAgentSchemaService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new Logger(AiAgentSchemaService.name);
        this.ready = null;
    }
    onModuleInit() {
        return this.ensure();
    }
    ensure() {
        if (!this.ready) {
            this.ready = (async () => {
                for (const statement of AI_AGENT_SCHEMA_STATEMENTS) {
                    try {
                        await this.dataSource.query(statement);
                    }
                    catch (error) {
                        this.logger.error(`Could not ensure AI agent table: ${error instanceof Error ? error.message : error}`);
                    }
                }
            })();
        }
        return this.ready;
    }
}
/* Converted from the Nest decorators of AiAgentSchemaService; read by lib/whatsapp/runtime. */
AiAgentSchemaService.__nest = {
    kind: 'service',
    inject: [
        { dataSource: true, name: "dataSource" },
    ],
};
