// Converted from So7baFit backend/src/ai-reply-suggestions/ai-reply-suggestions.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Get, Param, Post, Put, Req, UseGuards, } from "../../runtime/nest-common.js";
import { JwtAuthGuard } from "../auth/guard/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guard/roles.guard.js";
import { GenerateAiReplySuggestionsDto, TestAiReplyProviderDto, UpdateAiReplySettingsDto, WritingAssistDto, } from "./dto/ai-reply-suggestions.dto.js";
import { AiReplySuggestionsService } from "./services/ai-reply-suggestions.service.js";
export class AiReplySuggestionsController {
    constructor(suggestions) {
        this.suggestions = suggestions;
    }
    getSettings(req, accountId) {
        return this.suggestions.getSettings(req.user, accountId);
    }
    updateSettings(req, accountId, body) {
        return this.suggestions.updateSettings(req.user, accountId, body);
    }
    testProvider(req, body) {
        return this.suggestions.testProvider(req.user, body);
    }
    generate(req, conversationId, body) {
        return this.suggestions.generate(req.user, conversationId, body);
    }
    writingAssist(req, conversationId, body) {
        return this.suggestions.writingAssist(req.user, conversationId, body);
    }
}
/* Converted from the Nest decorators of AiReplySuggestionsController; read by lib/whatsapp/runtime. */
AiReplySuggestionsController.__nest = {
    kind: 'controller',
    prefix: "whatsapp",
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (AiReplySuggestionsService), name: "suggestions" },
    ],
    routes: [
        { verb: 'GET', path: "accounts/:accountId/ai/settings", handler: 'getSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: "accounts/:accountId/ai/settings", handler: 'updateSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiReplySettingsDto) }] },
        { verb: 'POST', path: "ai/test", handler: 'testProvider', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (TestAiReplyProviderDto) }] },
        { verb: 'POST', path: "conversations/:conversationId/ai-suggestions", handler: 'generate', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (GenerateAiReplySuggestionsDto) }] },
        { verb: 'POST', path: "conversations/:conversationId/writing-assist", handler: 'writingAssist', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (WritingAssistDto) }] },
    ],
};
