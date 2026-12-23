// Converted from So7baFit backend/src/whatsapp/controllers/whatsapp-boards.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards, } from '../../../runtime/nest-common.js';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../../auth/guard/roles.guard.js';
import { CreateBoardCardDto, CreateBoardCardFromMessagesDto, CreateBoardColumnDto, MoveBoardCardDto, ReorderBoardCardsDto, ReorderBoardColumnsDto, UpdateBoardCardDto, UpdateBoardColumnDto, } from '../dto/whatsapp-board.dto.js';
import { WhatsAppBoardsService } from '../services/whatsapp-boards.service.js';
export class WhatsAppBoardsController {
    constructor(boards) {
        this.boards = boards;
    }
    getBoard(req, accountId) {
        return this.boards.getDefaultBoard(req.user, accountId);
    }
    createColumn(req, accountId, body) {
        return this.boards.createColumn(req.user, accountId, body);
    }
    updateColumn(req, accountId, columnId, body) {
        return this.boards.updateColumn(req.user, accountId, columnId, body);
    }
    deleteColumn(req, accountId, columnId) {
        return this.boards.deleteColumn(req.user, accountId, columnId);
    }
    reorderColumns(req, accountId, body) {
        return this.boards.reorderColumns(req.user, accountId, body);
    }
    createCard(req, accountId, body) {
        return this.boards.createCard(req.user, accountId, body);
    }
    createCardFromMessages(req, accountId, body) {
        return this.boards.createCardFromMessages(req.user, accountId, body);
    }
    updateCard(req, accountId, cardId, body) {
        return this.boards.updateCard(req.user, accountId, cardId, body);
    }
    moveCard(req, accountId, cardId, body) {
        return this.boards.moveCard(req.user, accountId, cardId, body);
    }
    reorderCards(req, accountId, body) {
        return this.boards.reorderCards(req.user, accountId, body);
    }
    deleteCard(req, accountId, cardId) {
        return this.boards.deleteCard(req.user, accountId, cardId);
    }
}
/* Converted from the Nest decorators of WhatsAppBoardsController; read by lib/whatsapp/runtime. */
WhatsAppBoardsController.__nest = {
    kind: 'controller',
    prefix: 'whatsapp/accounts/:accountId/board',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (WhatsAppBoardsService), name: "boards" },
    ],
    routes: [
        { verb: 'GET', path: '', handler: 'getBoard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'columns', handler: 'createColumn', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateBoardColumnDto) }] },
        { verb: 'PATCH', path: 'columns/:columnId', handler: 'updateColumn', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "columnId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateBoardColumnDto) }] },
        { verb: 'DELETE', path: 'columns/:columnId', handler: 'deleteColumn', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "columnId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'columns/reorder', handler: 'reorderColumns', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReorderBoardColumnsDto) }] },
        { verb: 'POST', path: 'cards', handler: 'createCard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateBoardCardDto) }] },
        { verb: 'POST', path: 'cards/from-messages', handler: 'createCardFromMessages', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreateBoardCardFromMessagesDto) }] },
        { verb: 'PATCH', path: 'cards/:cardId', handler: 'updateCard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "cardId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpdateBoardCardDto) }] },
        { verb: 'POST', path: 'cards/:cardId/move', handler: 'moveCard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "cardId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (MoveBoardCardDto) }] },
        { verb: 'POST', path: 'cards/reorder', handler: 'reorderCards', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (ReorderBoardCardsDto) }] },
        { verb: 'DELETE', path: 'cards/:cardId', handler: 'deleteCard', params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "accountId", pipes: () => [], type: 'String' }, { from: 'param', name: "cardId", pipes: () => [], type: 'String' }] },
    ],
};
