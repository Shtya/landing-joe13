// Converted from So7baFit backend/src/ai/ai.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards, } from '../../runtime/nest-common.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guard/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../../entities/global.entity.js';
import { AiService } from './ai.service.js';
import { AiGenerateImageDto, AiGenerateTextDto, SaveAiCredentialDto, UpdateAiFeatureDto, UpdateAiLimitsDto, UpdateAiModelDto, UpdateAiProviderLimitsDto, UpsertAiModelDto, } from './dto/ai.dto.js';
const MANAGE_ROLES = [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN];
export class AiController {
    constructor(ai) {
        this.ai = ai;
    }
    overview(req) {
        return this.ai.overview(req.user);
    }
    updateLimits(req, dto) {
        return this.ai.updateLimits(req.user, dto);
    }
    updateProviderLimits(req, dto) {
        return this.ai.updateProviderLimits(req.user, dto);
    }
    updateFeature(req, dto) {
        return this.ai.updateFeatureDefault(req.user, dto);
    }
    usage(req) {
        return this.ai.usage(req.user);
    }
    saveCredential(req, provider, dto) {
        return this.ai.saveCredential(req.user, provider, dto.apiKey);
    }
    testCredential(req, provider) {
        return this.ai.testCredential(req.user, provider);
    }
    removeCredential(req, provider) {
        return this.ai.removeCredential(req.user, provider);
    }
    listModels(req) {
        return this.ai.listModels(req.user);
    }
    createModel(req, dto) {
        return this.ai.createModel(req.user, dto);
    }
    updateModel(req, id, dto) {
        return this.ai.updateModel(req.user, id, dto);
    }
    setDefault(req, id) {
        return this.ai.setDefaultModel(req.user, id);
    }
    removeModel(req, id) {
        return this.ai.removeModel(req.user, id);
    }
    generateText(req, dto) {
        return this.ai.generateTextFromDto(req.user, dto);
    }
    generateImage(req, dto) {
        return this.ai.generateImageFromDto(req.user, dto);
    }
}
/* Converted from the Nest decorators of AiController; read by lib/whatsapp/runtime. */
AiController.__nest = {
    kind: 'controller',
    prefix: 'ai',
    guards: ["JwtAuthGuard", "RolesGuard"],
    roles: () => [...MANAGE_ROLES],
    inject: [
        { type: () => (AiService), name: "ai" },
    ],
    routes: [
        { verb: 'GET', path: 'settings', handler: 'overview', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'PUT', path: 'settings/limits', handler: 'updateLimits', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiLimitsDto) }] },
        { verb: 'PUT', path: 'settings/provider-limits', handler: 'updateProviderLimits', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiProviderLimitsDto) }] },
        { verb: 'PUT', path: 'settings/features', handler: 'updateFeature', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiFeatureDto) }] },
        { verb: 'GET', path: 'usage', handler: 'usage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'credentials/:provider', handler: 'saveCredential', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SaveAiCredentialDto) }] },
        { verb: 'POST', path: 'credentials/:provider/test', handler: 'testCredential', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'DELETE', path: 'credentials/:provider', handler: 'removeCredential', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'models', handler: 'listModels', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'models', handler: 'createModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertAiModelDto) }] },
        { verb: 'PUT', path: 'models/:id', handler: 'updateModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateAiModelDto) }] },
        { verb: 'POST', path: 'models/:id/default', handler: 'setDefault', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }] },
        { verb: 'DELETE', path: 'models/:id', handler: 'removeModel', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'generate/text', handler: 'generateText', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AiGenerateTextDto) }] },
        { verb: 'POST', path: 'generate/image', handler: 'generateImage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AiGenerateImageDto) }] },
    ],
};
