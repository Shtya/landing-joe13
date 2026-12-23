// Converted from So7baFit backend/src/ai/services/ai-router.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable } from '../../../runtime/nest-common.js';
import { AiModelRegistryService } from './ai-model-registry.service.js';
import { AiProviderRegistryService } from './ai-provider-registry.service.js';
export class AiRouterService {
    constructor(models, providers) {
        this.models = models;
        this.providers = providers;
    }
    async route(workspaceId, type, modelKey) {
        const model = await this.models.resolve(workspaceId, type, modelKey);
        const provider = this.providers.requireCapability(model.provider, type);
        return { model, provider };
    }
}
/* Converted from the Nest decorators of AiRouterService; read by lib/whatsapp/runtime. */
AiRouterService.__nest = {
    kind: 'service',
    inject: [
        { type: () => (AiModelRegistryService), name: "models" },
        { type: () => (AiProviderRegistryService), name: "providers" },
    ],
};
