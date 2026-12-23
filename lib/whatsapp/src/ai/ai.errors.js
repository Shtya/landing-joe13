// Converted from So7baFit backend/src/ai/ai.errors.ts for JOE13 (see WHATSAPP_PORT.md).
import { HttpException, HttpStatus } from '../../runtime/nest-common.js';
export class AiException extends HttpException {
    constructor(aiCode, message, status = HttpStatus.BAD_REQUEST) {
        super({ statusCode: status, message, code: aiCode }, status);
        this.aiCode = aiCode;
    }
}
export function aiNotConfigured(provider = 'gemini') {
    return new AiException('AI_NOT_CONFIGURED', `No API key is saved for ${provider}. Add it from AI Settings.`, HttpStatus.BAD_REQUEST);
}
export function aiLimitReached(kind) {
    return new AiException('AI_LIMIT_REACHED', kind === 'provider'
        ? 'Monthly limit for this AI provider was reached. The request was not sent.'
        : `Monthly AI ${kind} limit reached. The request was not sent to the provider.`, HttpStatus.TOO_MANY_REQUESTS);
}
export function sanitizeProviderMessage(raw) {
    const text = String(raw || 'AI provider error');
    return text
        .replace(/key=[^&\s]+/gi, 'key=REDACTED')
        .replace(/AIza[0-9A-Za-z_-]{20,}/g, 'REDACTED')
        .replace(/sk-[A-Za-z0-9_-]{10,}/g, 'REDACTED')
        .slice(0, 400);
}
