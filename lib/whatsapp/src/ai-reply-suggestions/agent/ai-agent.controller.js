// Converted from So7baFit backend/src/ai-reply-suggestions/agent/ai-agent.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { AgentTestDto, SendAgentSuggestionDto, SetConversationAgentModeDto, UpdateAiAgentSettingsDto, UpsertExternalModelDto, UpsertKnowledgeEntryDto, } from '../dto/ai-agent.dto.js';
import { AiAgentService } from './ai-agent.service.js';
export class AiAgentController {
    constructor(agent) {
        this.agent = agent;
    }
    getSettings(req, accountId) {
        return this.agent.getSettings(req.user, accountId);
    }
    updateSettings(req, accountId, body) {
        return this.agent.updateSettings(req.user, accountId, body);
    }
    catalog() {
        return this.agent.catalog();
    }
    listExternalModels(req, accountId) {
        return this.agent.listExternalModels(req.user, accountId);
    }
    createExternalModel(req, accountId, body) {
        return this.agent.createExternalModel(req.user, accountId, body);
    }
    updateExternalModel(req, accountId, id, body) {
        return this.agent.updateExternalModel(req.user, accountId, id, body);
    }
    deleteExternalModel(req, accountId, id) {
        return this.agent.deleteExternalModel(req.user, accountId, id);
    }
    testExternalModel(req, accountId, id) {
        return this.agent.testExternalModel(req.user, accountId, id);
    }
    listKnowledge(req, accountId) {
        return this.agent.listKnowledge(req.user, accountId);
    }
    addStarterKnowledge(req, accountId) {
        return this.agent.addStarterKnowledge(req.user, accountId);
    }
    createKnowledge(req, accountId, body) {
        return this.agent.createKnowledge(req.user, accountId, body);
    }
    updateKnowledge(req, accountId, id, body) {
        return this.agent.updateKnowledge(req.user, accountId, id, body);
    }
    deleteKnowledge(req, accountId, id) {
        return this.agent.deleteKnowledge(req.user, accountId, id);
    }
    test(req, accountId, body) {
        return this.agent.test(req.user, accountId, body);
    }
    listConversationStates(req, accountId) {
        return this.agent.listConversationStates(req.user, accountId);
    }
    listRuns(req, accountId, limit) {
        return this.agent.listRuns(req.user, accountId, Number(limit) || 50);
    }
    getConversation(req, conversationId) {
        return this.agent.getConversation(req.user, conversationId);
    }
    setMode(req, conversationId, body) {
        return this.agent.setConversationMode(req.user, conversationId, body);
    }
    resume(req, conversationId) {
        return this.agent.resume(req.user, conversationId);
    }
    sendSuggestion(req, conversationId, body) {
        return this.agent.sendSuggestion(req.user, conversationId, body);
    }
    dismissSuggestion(req, conversationId) {
        return this.agent.dismissSuggestion(req.user, conversationId);
    }
    clearMemory(req, conversationId) {
        return this.agent.clearMemory(req.user, conversationId);
    }
}
/* Converted from the Nest decorators of AiAgentController; read by lib/whatsapp/runtime. */
AiAgentController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (AiAgentService), name: "agent" },
    ],
    routes: [
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/settings', handler: 'getSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PUT', path: 'accounts/:accountId/ai-agent/settings', handler: 'updateSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiAgentSettingsDto) }] },
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/catalog', handler: 'catalog', params: [] },
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/models', handler: 'listExternalModels', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/ai-agent/models', handler: 'createExternalModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertExternalModelDto) }] },
        { verb: 'PUT', path: 'accounts/:accountId/ai-agent/models/:id', handler: 'updateExternalModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertExternalModelDto) }] },
        { verb: 'DELETE', path: 'accounts/:accountId/ai-agent/models/:id', handler: 'deleteExternalModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/ai-agent/models/:id/test', handler: 'testExternalModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/knowledge', handler: 'listKnowledge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/ai-agent/knowledge/starter', handler: 'addStarterKnowledge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/ai-agent/knowledge', handler: 'createKnowledge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertKnowledgeEntryDto) }] },
        { verb: 'PUT', path: 'accounts/:accountId/ai-agent/knowledge/:id', handler: 'updateKnowledge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertKnowledgeEntryDto) }] },
        { verb: 'DELETE', path: 'accounts/:accountId/ai-agent/knowledge/:id', handler: 'deleteKnowledge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'accounts/:accountId/ai-agent/test', handler: 'test', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AgentTestDto) }] },
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/conversations', handler: 'listConversationStates', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'accounts/:accountId/ai-agent/runs', handler: 'listRuns', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/ai-agent', handler: 'getConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PUT', path: 'conversations/:conversationId/ai-agent', handler: 'setMode', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SetConversationAgentModeDto) }] },
        { verb: 'POST', path: 'conversations/:conversationId/ai-agent/resume', handler: 'resume', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/ai-agent/suggestion/send', handler: 'sendSuggestion', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SendAgentSuggestionDto) }] },
        { verb: 'DELETE', path: 'conversations/:conversationId/ai-agent/suggestion', handler: 'dismissSuggestion', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'DELETE', path: 'conversations/:conversationId/ai-agent/memory', handler: 'clearMemory', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
    ],
};
