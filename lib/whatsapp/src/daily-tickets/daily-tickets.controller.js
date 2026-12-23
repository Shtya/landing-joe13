// Converted from So7baFit backend/src/daily-tickets/daily-tickets.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req, UnauthorizedException, UseGuards } from '../../runtime/nest-common.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { CreateDailyTicketDto, ImportDailyTicketsDto, ListDailyTicketsQuery, ReorderDailyTicketsDto, UpdateDailyTicketDto } from './daily-tickets.dto.js';
import { DailyTicketsService } from './daily-tickets.service.js';
/** Personal daily tickets: every route only ever sees the signed-in user's own tickets. */
export class DailyTicketsController {
    constructor(service) {
        this.service = service;
    }
    userId(req) {
        const id = req.user?.id;
        if (!id)
            throw new UnauthorizedException();
        return String(id);
    }
    list(req, query) {
        return this.service.list(this.userId(req), query.today);
    }
    create(req, body) {
        return this.service.create(this.userId(req), body);
    }
    import(req, body) {
        return this.service.import(this.userId(req), body.items);
    }
    reorder(req, body) {
        return this.service.reorder(this.userId(req), body.ids);
    }
    update(req, id, body) {
        return this.service.update(this.userId(req), id, body);
    }
    remove(req, id) {
        return this.service.remove(this.userId(req), id);
    }
}
/* Converted from the Nest decorators of DailyTicketsController; read by lib/whatsapp/runtime. */
DailyTicketsController.__nest = {
    kind: 'controller',
    prefix: 'daily-tickets',
    guards: ["JwtAuthGuard"],
    inject: [
        { type: () => (DailyTicketsService), name: "service" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'list', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'query', name: undefined, pipes: () => [], type: () => (ListDailyTicketsQuery) }] },
        { verb: 'POST', path: '', handler: 'create', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateDailyTicketDto) }] },
        { verb: 'POST', path: 'import', handler: 'import', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ImportDailyTicketsDto) }] },
        { verb: 'PUT', path: 'order', handler: 'reorder', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReorderDailyTicketsDto) }] },
        { verb: 'PATCH', path: ':id', handler: 'update', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateDailyTicketDto) }] },
        { verb: 'DELETE', path: ':id', handler: 'remove', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "id", pipes: () => [ParseUUIDPipe], type: 'String' }] },
    ],
};
