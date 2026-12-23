// Converted from So7baFit backend/src/ai-free/ai-free.service.ts for JOE13 (see WHATSAPP_PORT.md).
import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, Logger, Optional, } from "../../runtime/nest-common.js";
import { ConfigService } from "../../runtime/nest-config.js";
import { AiService } from "../ai/ai.service.js";
import { AiFreeKnowledgeService } from "./ai-free-knowledge.service.js";
import { AI_FREE_PROVIDER_LIST, } from "./providers/ai-free-provider.js";
export class AiFreeService {
    constructor(providers, config, knowledge, ai) {
        this.config = config;
        this.knowledge = knowledge;
        this.ai = ai;
        this.logger = new Logger(AiFreeService.name);
        this.rateBuckets = new Map();
        this.providers = new Map(providers.map((provider) => [provider.name, provider]));
    }
    listProviders() {
        return {
            defaultProvider: this.defaultProviderName(),
            providers: [...this.providers.values()].map((provider) => ({
                name: provider.name,
                label: provider.label,
                description: provider.description,
            })),
            knowledge: this.knowledge.getStatus(),
        };
    }
    knowledgeStatus() {
        return this.knowledge.getStatus();
    }
    async generateTitle(user, dto) {
        if (!user?.id) {
            throw new BadRequestException("Authentication required");
        }
        this.assertRateLimit(`${user.id}:title`);
        const message = String(dto.message || "").trim();
        if (!message) {
            throw new BadRequestException("Message is required");
        }
        const locale = String(dto.locale || "en").toLowerCase().startsWith("ar")
            ? "ar"
            : "en";
        const system = locale === "ar"
            ? 'اكتب عنواناً قصيراً ومعبّراً للمحادثة (3 إلى 6 كلمات) بناءً على أول رسالة من المستخدم فقط. أعد العنوان فقط بدون علامات اقتباس أو شرح.'
            : 'Write a short expressive chat title (3 to 6 words) based only on the user\'s first message. Return the title only, with no quotes or explanation.';
        const fromSettings = await this.resolveWorkspaceChoice(user, undefined, dto.provider);
        const preferred = fromSettings.provider;
        const order = this.buildProviderOrder(preferred, true);
        let lastError;
        for (const name of order) {
            const provider = this.providers.get(name);
            if (!provider)
                continue;
            try {
                const result = await provider.generate({
                    messages: [
                        { role: "system", content: system },
                        { role: "user", content: message.slice(0, 800) },
                    ],
                    model: fromSettings.model,
                });
                const title = String(result.text || "")
                    .replace(/^["'«»]+|["'«»]+$/g, "")
                    .replace(/\s+/g, " ")
                    .trim()
                    .slice(0, 60);
                if (!title)
                    continue;
                return {
                    ok: true,
                    title,
                    provider: result.provider,
                    actualModel: result.actualModel,
                };
            }
            catch (error) {
                lastError = error;
                this.logger.warn(`AI Free title provider ${name} failed: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
        throw new HttpException({
            statusCode: HttpStatus.BAD_GATEWAY,
            message: lastError instanceof Error
                ? lastError.message
                : "Could not generate chat title",
        }, HttpStatus.BAD_GATEWAY);
    }
    async chat(user, dto) {
        if (!user?.id) {
            throw new BadRequestException("Authentication required");
        }
        this.assertRateLimit(String(user.id));
        const messages = dto.messages.map((message) => ({
            role: message.role,
            content: message.content.trim(),
        }));
        if (!messages.some((message) => message.role === "user")) {
            throw new BadRequestException("At least one user message is required");
        }
        const knowledgeDefault = String(this.config.get("AI_FREE_PROJECT_KNOWLEDGE") ?? "true") !== "false";
        const useProjectKnowledge = dto.useProjectKnowledge === undefined
            ? knowledgeDefault
            : Boolean(dto.useProjectKnowledge);
        let usedKnowledge = false;
        if (useProjectKnowledge) {
            const context = this.knowledge.buildSystemContext();
            if (context) {
                usedKnowledge = true;
                const existingSystem = messages
                    .filter((message) => message.role === "system")
                    .map((message) => message.content)
                    .join("\n\n")
                    .trim();
                const withoutSystem = messages.filter((message) => message.role !== "system");
                messages.splice(0, messages.length, {
                    role: "system",
                    content: existingSystem
                        ? `${context}\n\nAdditional instructions:\n${existingSystem}`
                        : context,
                }, ...withoutSystem);
            }
        }
        const preferredChoice = await this.resolveWorkspaceChoice(user, dto.feature, dto.provider, dto.model);
        const preferred = preferredChoice.provider;
        const allowFallback = dto.allowFallback !== false;
        const excluded = new Set((Array.isArray(dto.excludeProviders)
            ? dto.excludeProviders
            : [])
            .map((name) => String(name || "").trim())
            .filter(Boolean));
        const order = this.buildProviderOrder(preferred, allowFallback).filter((name) => !excluded.has(name));
        const errors = [];
        const startedAt = Date.now();
        const maxTokens = Number.isFinite(Number(dto.maxTokens)) &&
            Number(dto.maxTokens) > 0
            ? Number(dto.maxTokens)
            : undefined;
        for (const name of order) {
            const provider = this.providers.get(name);
            if (!provider)
                continue;
            try {
                const result = await provider.generate({
                    messages,
                    model: preferredChoice.model,
                    maxTokens,
                    httpTimeoutMs: Number.isFinite(Number(dto.httpTimeoutMs)) &&
                        Number(dto.httpTimeoutMs) > 0
                        ? Number(dto.httpTimeoutMs)
                        : undefined,
                });
                return {
                    ok: true,
                    reply: result.text,
                    provider: result.provider,
                    requestedProvider: preferred,
                    actualModel: result.actualModel,
                    elapsedMs: Date.now() - startedAt,
                    usedFallback: result.provider !== preferred,
                    usedKnowledge,
                    generatedAt: new Date().toISOString(),
                };
            }
            catch (error) {
                const detail = error instanceof Error ? error.message : "Unknown provider error";
                this.logger.warn(`AI Free provider ${name} failed: ${detail}`);
                errors.push(`${name}: ${detail}`);
                if (!allowFallback)
                    throw error;
            }
        }
        throw new HttpException({
            statusCode: HttpStatus.BAD_GATEWAY,
            message: errors[0] ||
                "All free AI providers failed. Try again in a minute.",
            errors: errors.slice(0, 5),
        }, HttpStatus.BAD_GATEWAY);
    }
    defaultProviderName() {
        const configured = String(this.config.get("AI_FREE_DEFAULT_PROVIDER") || "llm7-free").trim();
        if (this.providers.has(configured))
            return configured;
        return "llm7-free";
    }
    async resolveWorkspaceChoice(user, feature, explicitProvider, explicitModel) {
        if (explicitProvider && explicitModel) {
            return { provider: explicitProvider, model: explicitModel };
        }
        if (this.ai && user && feature) {
            try {
                const choice = await this.ai.resolveFeatureChoice(user, feature);
                const mapped = this.mapFreeProvider(choice.provider);
                return {
                    provider: explicitProvider || mapped || this.defaultProviderName(),
                    model: explicitModel ||
                        (choice.modelKey && choice.modelKey !== "auto" ? choice.modelKey : undefined),
                };
            }
            catch {
                // Settings lookup is best-effort; free providers still run with env defaults.
            }
        }
        return {
            provider: explicitProvider || this.defaultProviderName(),
            model: explicitModel,
        };
    }
    mapFreeProvider(provider) {
        if (provider === "ai-free")
            return this.defaultProviderName();
        if (this.providers.has(provider))
            return provider;
        return undefined;
    }
    buildProviderOrder(preferred, allowFallback) {
        const fallbackOrder = [
            "llm7-free",
            "pollinations-free",
            "browser-chatgpt",
        ];
        if (!allowFallback)
            return [preferred];
        return [
            preferred,
            ...fallbackOrder.filter((name) => name !== preferred),
        ].filter((name) => this.providers.has(name));
    }
    assertRateLimit(userId) {
        const now = Date.now();
        const windowStart = now - 60000;
        const maximum = Math.min(Math.max(Number(this.config.get("AI_FREE_RATE_LIMIT_PER_MINUTE")) || 12, 1), 60);
        const recent = (this.rateBuckets.get(userId) || []).filter((value) => value > windowStart);
        if (recent.length >= maximum) {
            throw new HttpException("Too many AI Free requests", HttpStatus.TOO_MANY_REQUESTS);
        }
        recent.push(now);
        this.rateBuckets.set(userId, recent);
    }
}
/* Converted from the Nest decorators of AiFreeService; read by lib/whatsapp/runtime. */
AiFreeService.__nest = {
    kind: 'service',
    inject: [
        { token: () => (AI_FREE_PROVIDER_LIST), name: "providers" },
        { type: () => (ConfigService), name: "config" },
        { type: () => (AiFreeKnowledgeService), name: "knowledge" },
        { type: () => (AiService), optional: true, name: "ai" },
    ],
};
