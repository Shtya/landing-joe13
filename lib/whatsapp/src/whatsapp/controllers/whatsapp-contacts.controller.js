// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-contacts.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateWhatsAppContactDto, LookupWhatsAppNumberDto, MergeWhatsAppContactsDto, StartWhatsAppContactChatDto, UpdateWhatsAppContactDto, } from '../dto/whatsapp-contacts.dto.js';
import { WhatsAppContactsService } from '../services/whatsapp-contacts.service.js';
export class WhatsAppContactsController {
    constructor(contacts) {
        this.contacts = contacts;
    }
    list(req, accountId, search, page, limit, scope) {
        return this.contacts.list(req.user, accountId, {
            search,
            page: Number(page) || undefined,
            limit: Number(limit) || undefined,
            scope,
        });
    }
    capabilities(req, accountId) {
        return this.contacts.capabilities(req.user, accountId);
    }
    duplicates(req, accountId) {
        return this.contacts.duplicates(req.user, accountId);
    }
    lookup(req, accountId, body) {
        return this.contacts.lookup(req.user, accountId, body);
    }
    startChat(req, accountId, body) {
        return this.contacts.startChat(req.user, accountId, body);
    }
    create(req, accountId, body) {
        return this.contacts.create(req.user, accountId, body);
    }
    update(req, accountId, contactId, body) {
        return this.contacts.update(req.user, accountId, contactId, body);
    }
    remove(req, accountId, contactId, removeFromWhatsApp) {
        return this.contacts.remove(req.user, accountId, contactId, {
            removeFromWhatsApp: removeFromWhatsApp === '1' || removeFromWhatsApp === 'true',
        });
    }
    sync(req, accountId, contactId) {
        return this.contacts.retrySync(req.user, accountId, contactId);
    }
    merge(req, accountId, contactId, body) {
        return this.contacts.merge(req.user, accountId, contactId, body.duplicateIds);
    }
}
/* Converted from the Nest decorators of WhatsAppContactsController; read by lib/whatsapp/runtime. */
WhatsAppContactsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId/contacts',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppContactsService), name: "contacts" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'query', name: "search", pipes: () => [], type: 'String' }, { from: 'query', name: "page", pipes: () => [], type: 'String' }, { from: 'query', name: "limit", pipes: () => [], type: 'String' }, { from: 'query', name: "scope", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'capabilities', handler: 'capabilities', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'GET', path: 'duplicates', handler: 'duplicates', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: 'lookup', handler: 'lookup', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (LookupWhatsAppNumberDto) }] },
        { verb: 'POST', path: 'start-chat', handler: 'startChat', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (StartWhatsAppContactChatDto) }] },
        { verb: 'POST', path: '', handler: 'create', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateWhatsAppContactDto) }] },
        { verb: 'PATCH', path: ':contactId', handler: 'update', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateWhatsAppContactDto) }] },
        { verb: 'DELETE', path: ':contactId', handler: 'remove', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'query', name: "removeFromWhatsApp", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: ':contactId/sync', handler: 'sync', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }] },
        { verb: 'POST', path: ':contactId/merge', handler: 'merge', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'param', name: "contactId", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (MergeWhatsAppContactsDto) }] },
    ],
};
