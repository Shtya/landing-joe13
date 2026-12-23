// Converted from So7baFit backend/src/ai/services/ai-provider-registry.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { Inject, Injectable } from '../../../runtime/nest-common.js';
import { AiException } from '../ai.errors.js';
import { HttpStatus } from '../../../runtime/nest-common.js';
import { AI_PROVIDERS_TOKEN } from '../ai.constants.js';
export class AiProviderRegistryService {
    constructor(providers) {
        this.byId = new Map();
        for (const provider of providers || []) {
            this.byId.set(provider.id, provider);
        }
    }
    list() {
        return Array.from(this.byId.values());
    }
    get(id) {
        const provider = this.byId.get(String(id || '').trim());
        if (!provider) {
            throw new AiException('AI_PROVIDER_UNAVAILABLE', `Provider "${id}" is not implemented yet. Add it to the AI module provider registry.`, HttpStatus.BAD_REQUEST);
        }
        return provider;
    }
    requireCapability(id, type) {
        const provider = this.get(id);
        if (!provider.supports(type)) {
            throw new AiException('AI_PROVIDER_UNAVAILABLE', `Provider "${id}" does not support ${type} generation.`, HttpStatus.BAD_REQUEST);
        }
        return provider;
    }
}
/* Converted from the Nest decorators of AiProviderRegistryService; read by lib/whatsapp/runtime. */
AiProviderRegistryService.__nest = {
    kind: 'service',
    inject: [
        { token: () => (AI_PROVIDERS_TOKEN), name: "providers" },
    ],
};
