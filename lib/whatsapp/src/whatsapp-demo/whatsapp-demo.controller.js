// Converted from So7baFit backend/src/whatsapp-demo/whatsapp-demo.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, } from '../../runtime/nest-common.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { CreateDemoContactDto, CreateDemoConversationDto, CreateDemoEventDto, CreateDemoMessageDto, CreateDemoProfileDto, UpdateDemoContactDto, UpdateDemoConversationDto, UpdateDemoEventDto, UpdateDemoMessageDto, UpdateDemoProfileDto, UpdateDemoSettingsDto, } from './dto/whatsapp-demo.dto.js';
import { WhatsAppDemoService } from './whatsapp-demo.service.js';
export class WhatsAppDemoController {
    constructor(service) {
        this.service = service;
    }
    getSettings(req) {
        return this.service.getSettings(req.user);
    }
    updateSettings(req, dto) {
        return this.service.updateSettings(req.user, dto);
    }
    listProfiles(req) {
        return this.service.listProfiles(req.user);
    }
    createProfile(req, dto) {
        return this.service.createProfile(req.user, dto);
    }
    getProfile(req, profileId) {
        return this.service.getProfile(req.user, profileId);
    }
    updateProfile(req, profileId, dto) {
        return this.service.updateProfile(req.user, profileId, dto);
    }
    deleteProfile(req, profileId) {
        return this.service.deleteProfile(req.user, profileId);
    }
    activateProfile(req, profileId) {
        return this.service.activateProfile(req.user, profileId);
    }
    cloneProfile(req, profileId) {
        return this.service.cloneProfile(req.user, profileId);
    }
    listContacts(req, profileId) {
        return this.service.listContacts(req.user, profileId);
    }
    createContact(req, profileId, dto) {
        return this.service.createContact(req.user, profileId, dto);
    }
    getContact(req, profileId, contactId) {
        return this.service.getContact(req.user, profileId, contactId);
    }
    updateContact(req, profileId, contactId, dto) {
        return this.service.updateContact(req.user, profileId, contactId, dto);
    }
    deleteContact(req, profileId, contactId) {
        return this.service.deleteContact(req.user, profileId, contactId);
    }
    listConversations(req, profileId) {
        return this.service.listConversations(req.user, profileId);
    }
    createConversation(req, profileId, dto) {
        return this.service.createConversation(req.user, profileId, dto);
    }
    getConversation(req, profileId, conversationId) {
        return this.service.getConversation(req.user, profileId, conversationId);
    }
    updateConversation(req, profileId, conversationId, dto) {
        return this.service.updateConversation(req.user, profileId, conversationId, dto);
    }
    deleteConversation(req, profileId, conversationId) {
        return this.service.deleteConversation(req.user, profileId, conversationId);
    }
    listMessages(req, conversationId) {
        return this.service.listMessages(req.user, conversationId);
    }
    createMessage(req, conversationId, dto) {
        return this.service.createMessage(req.user, conversationId, dto);
    }
    getMessage(req, conversationId, messageId) {
        return this.service.getMessage(req.user, conversationId, messageId);
    }
    updateMessage(req, conversationId, messageId, dto) {
        return this.service.updateMessage(req.user, conversationId, messageId, dto);
    }
    deleteMessage(req, conversationId, messageId) {
        return this.service.deleteMessage(req.user, conversationId, messageId);
    }
    listEvents(req, profileId) {
        return this.service.listEvents(req.user, profileId);
    }
    createEvent(req, profileId, dto) {
        return this.service.createEvent(req.user, profileId, dto);
    }
    getEvent(req, profileId, eventId) {
        return this.service.getEvent(req.user, profileId, eventId);
    }
    updateEvent(req, profileId, eventId, dto) {
        return this.service.updateEvent(req.user, profileId, eventId, dto);
    }
    deleteEvent(req, profileId, eventId) {
        return this.service.deleteEvent(req.user, profileId, eventId);
    }
}
/* Converted from the Nest decorators of WhatsAppDemoController; read by lib/whatsapp/runtime. */
WhatsAppDemoController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp-demo',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (WhatsAppDemoService), name: "service" },
    ],
    routes: [
        { verb: 'GET', path: 'settings', handler: 'getSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'PATCH', path: 'settings', handler: 'updateSettings', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoSettingsDto) }] },
        { verb: 'GET', path: 'profiles', handler: 'listProfiles', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }] },
        { verb: 'POST', path: 'profiles', handler: 'createProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDemoProfileDto) }] },
        { verb: 'GET', path: 'profiles/:profileId', handler: 'getProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PATCH', path: 'profiles/:profileId', handler: 'updateProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoProfileDto) }] },
        { verb: 'DELETE', path: 'profiles/:profileId', handler: 'deleteProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'profiles/:profileId/activate', handler: 'activateProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'profiles/:profileId/clone', handler: 'cloneProfile', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'profiles/:profileId/contacts', handler: 'listContacts', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'profiles/:profileId/contacts', handler: 'createContact', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDemoContactDto) }] },
        { verb: 'GET', path: 'profiles/:profileId/contacts/:contactId', handler: 'getContact', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PATCH', path: 'profiles/:profileId/contacts/:contactId', handler: 'updateContact', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoContactDto) }] },
        { verb: 'DELETE', path: 'profiles/:profileId/contacts/:contactId', handler: 'deleteContact', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'profiles/:profileId/conversations', handler: 'listConversations', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'profiles/:profileId/conversations', handler: 'createConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDemoConversationDto) }] },
        { verb: 'GET', path: 'profiles/:profileId/conversations/:conversationId', handler: 'getConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PATCH', path: 'profiles/:profileId/conversations/:conversationId', handler: 'updateConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoConversationDto) }] },
        { verb: 'DELETE', path: 'profiles/:profileId/conversations/:conversationId', handler: 'deleteConversation', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages', handler: 'listMessages', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'conversations/:conversationId/messages', handler: 'createMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDemoMessageDto) }] },
        { verb: 'GET', path: 'conversations/:conversationId/messages/:messageId', handler: 'getMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PATCH', path: 'conversations/:conversationId/messages/:messageId', handler: 'updateMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoMessageDto) }] },
        { verb: 'DELETE', path: 'conversations/:conversationId/messages/:messageId', handler: 'deleteMessage', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "conversationId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "messageId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'profiles/:profileId/events', handler: 'listEvents', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'profiles/:profileId/events', handler: 'createEvent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDemoEventDto) }] },
        { verb: 'GET', path: 'profiles/:profileId/events/:eventId', handler: 'getEvent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "eventId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'PATCH', path: 'profiles/:profileId/events/:eventId', handler: 'updateEvent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "eventId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDemoEventDto) }] },
        { verb: 'DELETE', path: 'profiles/:profileId/events/:eventId', handler: 'deleteEvent', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "profileId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "eventId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
    ],
};
