// Converted from So7baFit backend/src/ai-reply-suggestions/providers/ai-free-reply.adapters.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, Logger } from "../../../runtime/nest-common.js";
import { BrowserChatgptProvider } from "../../ai-free/providers/browser-chatgpt.provider.js";
import { Llm7FreeProvider } from "../../ai-free/providers/llm7-free.provider.js";
import { PollinationsFreeProvider } from "../../ai-free/providers/pollinations-free.provider.js";
function normalizeModel(model) {
    const value = String(model || "").trim();
    if (!value || value.toLowerCase() === "auto")
        return undefined;
    return value;
}
async function generateFromFreeProvider(inner, request) {
    const result = await inner.generate({
        messages: [{ role: "user", content: request.prompt }],
        model: normalizeModel(request.model),
    });
    return {
        text: result.text,
        actualModel: result.actualModel,
    };
}
async function generateWithFallback(providers, request, logger) {
    const errors = [];
    for (const provider of providers) {
        try {
            return await generateFromFreeProvider(provider, request);
        }
        catch (error) {
            const detail = error instanceof Error ? error.message : "Unknown provider error";
            logger.warn(`WhatsApp AI free provider failed: ${detail}`);
            errors.push(detail);
        }
    }
    throw new Error(errors[0]
        ? `All free AI providers failed: ${errors[0]}`
        : "All free AI providers failed");
}
/** Same free stack as FitCoach /ai-free (LLM7 → Pollinations → Browser). */
export class AiFreeChainAiReplyProvider {
    constructor(llm7, pollinations, browser) {
        this.llm7 = llm7;
        this.pollinations = pollinations;
        this.browser = browser;
        this.name = "ai-free";
        this.logger = new Logger(AiFreeChainAiReplyProvider.name);
    }
    generate(request) {
        return generateWithFallback([this.llm7, this.pollinations, this.browser], request, this.logger);
    }
}
/** Backward-compatible alias for existing whatsapp_ai_settings.provider = dragify-free */
export class DragifyFreeCompatAiReplyProvider {
    constructor(chain) {
        this.chain = chain;
        this.name = "dragify-free";
    }
    generate(request) {
        return this.chain.generate(request);
    }
}
export class Llm7AiReplyProvider {
    constructor(llm7) {
        this.llm7 = llm7;
        this.name = "llm7-free";
    }
    generate(request) {
        return generateFromFreeProvider(this.llm7, request);
    }
}
export class PollinationsAiReplyProvider {
    constructor(pollinations) {
        this.pollinations = pollinations;
        this.name = "pollinations-free";
    }
    generate(request) {
        return generateFromFreeProvider(this.pollinations, request);
    }
}
export class BrowserChatgptAiReplyProvider {
    constructor(browser) {
        this.browser = browser;
        this.name = "browser-chatgpt";
    }
    generate(request) {
        return generateFromFreeProvider(this.browser, request);
    }
}
export const AI_FREE_REPLY_PROVIDER_NAMES = [
    "ai-free",
    "llm7-free",
    "pollinations-free",
    "browser-chatgpt",
    "dragify-free",
];
/* Converted from the Nest decorators of AiFreeChainAiReplyProvider; read by lib/whatsapp/runtime. */
AiFreeChainAiReplyProvider.__nest = {
    kind: 'service',
    inject: [
        { type: () => (Llm7FreeProvider), name: "llm7" },
        { type: () => (PollinationsFreeProvider), name: "pollinations" },
        { type: () => (BrowserChatgptProvider), name: "browser" },
    ],
};
/* Converted from the Nest decorators of DragifyFreeCompatAiReplyProvider; read by lib/whatsapp/runtime. */
DragifyFreeCompatAiReplyProvider.__nest = {
    kind: 'service',
    inject: [
        { type: () => (AiFreeChainAiReplyProvider), name: "chain" },
    ],
};
/* Converted from the Nest decorators of Llm7AiReplyProvider; read by lib/whatsapp/runtime. */
Llm7AiReplyProvider.__nest = {
    kind: 'service',
    inject: [
        { type: () => (Llm7FreeProvider), name: "llm7" },
    ],
};
/* Converted from the Nest decorators of PollinationsAiReplyProvider; read by lib/whatsapp/runtime. */
PollinationsAiReplyProvider.__nest = {
    kind: 'service',
    inject: [
        { type: () => (PollinationsFreeProvider), name: "pollinations" },
    ],
};
/* Converted from the Nest decorators of BrowserChatgptAiReplyProvider; read by lib/whatsapp/runtime. */
BrowserChatgptAiReplyProvider.__nest = {
    kind: 'service',
    inject: [
        { type: () => (BrowserChatgptProvider), name: "browser" },
    ],
};
