// Converted from So7baFit backend/src/whatsapp/ai-media/gemini-whatsapp-image.provider.ts for JOE13 (see WHATSAPP_PORT.md).
import { Injectable, ServiceUnavailableException } from '../../../runtime/nest-common.js';
import { buildWhatsAppAiPrompt } from './whatsapp-ai-prompt.js';
export class GeminiWhatsAppImageProvider {
    constructor() {
        this.id = 'gemini';
    }
    apiKey() {
        return String(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '').trim();
    }
    listModels() {
        const model = process.env.WHATSAPP_AI_GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
        const available = Boolean(this.apiKey());
        return [
            {
                id: `gemini:${model}`,
                provider: 'gemini',
                model,
                label: 'Gemini Flash Image (Nano Banana)',
                free: false,
                available,
                supportsReference: true,
                hint: available
                    ? 'Paid Gemini image API'
                    : 'Not free. Needs GEMINI_API_KEY and Google billing',
            },
        ];
    }
    async generate(request) {
        const apiKey = this.apiKey();
        if (!apiKey) {
            throw new ServiceUnavailableException('Gemini image generation is not free on the API. Set GEMINI_API_KEY with billing enabled, or keep using Pollinations.');
        }
        const prompt = buildWhatsAppAiPrompt(request.kind, request.prompt, Boolean(request.reference?.buffer?.length));
        const model = String(request.model || '').trim() ||
            process.env.WHATSAPP_AI_GEMINI_IMAGE_MODEL ||
            'gemini-2.5-flash-image';
        const parts = [{ text: prompt }];
        if (request.reference?.buffer?.length) {
            parts.unshift({
                inlineData: {
                    mimeType: request.reference.mimeType || 'image/png',
                    data: request.reference.buffer.toString('base64'),
                },
            });
        }
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts }],
                generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
            }),
            signal: request.signal,
        });
        const raw = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new ServiceUnavailableException(raw?.error?.message || `Gemini image failed (${response.status})`);
        }
        const inline = raw?.candidates?.[0]?.content?.parts?.find((part) => part?.inlineData?.data)
            ?.inlineData;
        if (!inline?.data) {
            throw new ServiceUnavailableException('Gemini returned no image data');
        }
        return {
            buffer: Buffer.from(inline.data, 'base64'),
            mimeType: inline.mimeType || 'image/png',
            provider: this.id,
            model,
            seed: request.seed,
        };
    }
}
/* Converted from the Nest decorators of GeminiWhatsAppImageProvider; read by lib/whatsapp/runtime. */
GeminiWhatsAppImageProvider.__nest = {
    kind: 'service',
};
