// Converted from So7baFit backend/src/ai-free/ai-free.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Get, Post, Req, UseGuards } from "../../runtime/nest-common.js";
import { JwtAuthGuard } from "../auth/guard/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guard/roles.guard.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { UserRole } from "../../entities/global.entity.js";
import { AiFreeService } from "./ai-free.service.js";
import { AiFreeChatDto, AiFreeTitleDto } from "./dto/ai-free.dto.js";
export class AiFreeController {
    constructor(aiFree) {
        this.aiFree = aiFree;
    }
    listProviders() {
        return this.aiFree.listProviders();
    }
    knowledge() {
        return this.aiFree.knowledgeStatus();
    }
    title(req, body) {
        return this.aiFree.generateTitle(req.user, body);
    }
    chat(req, body) {
        return this.aiFree.chat(req.user, body);
    }
}
/* Converted from the Nest decorators of AiFreeController; read by lib/whatsapp/runtime. */
AiFreeController.__nest = {
    kind: 'controller',
    prefix: "ai-free",
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (AiFreeService), name: "aiFree" },
    ],
    routes: [
        { verb: 'GET', path: "providers", handler: 'listProviders', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'GET', path: "knowledge", handler: 'knowledge', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'POST', path: "title", handler: 'title', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AiFreeTitleDto) }] },
        { verb: 'POST', path: "chat", handler: 'chat', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AiFreeChatDto) }] },
    ],
};
