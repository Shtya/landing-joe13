// Converted from So7baFit backend/src/ai-reply-suggestions/providers/ai-reply-provider.registry.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, Inject, Injectable } from "../../../runtime/nest-common.js";
import { AI_REPLY_PROVIDER_LIST } from "./ai-reply-provider.js";
export class AiReplyProviderRegistry {
    constructor(providers) {
        this.providers = new Map(providers.map((provider) => [provider.name, provider]));
    }
    get(name) {
        const provider = this.providers.get(name);
        if (!provider) {
            throw new BadRequestException("Configured AI reply provider is not available");
        }
        return provider;
    }
    tryGet(name) {
        return this.providers.get(name) || null;
    }
}
/* Converted from the Nest decorators of AiReplyProviderRegistry; read by lib/whatsapp/runtime. */
AiReplyProviderRegistry.__nest = {
    kind: 'service',
    inject: [
        { token: () => (AI_REPLY_PROVIDER_LIST), name: "providers" },
    ],
};
