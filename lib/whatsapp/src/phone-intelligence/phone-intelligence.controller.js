// Converted from So7baFit backend/src/phone-intelligence/phone-intelligence.controller.ts for JOE13 (see WHATSAPP_PORT.md).
import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards, } from '../../runtime/nest-common.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guard/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../../entities/global.entity.js';
import { PhoneIntelligenceService } from './phone-intelligence.service.js';
import { PhoneCredentialsService } from './phone-credentials.service.js';
import { PhoneEnrichmentService } from './phone-enrichment.service.js';
import { PhoneSearchSitesService } from './phone-search-sites.service.js';
import { CreatePhoneReportDto, LookupPhoneDto, SavePhoneProviderCredentialDto, AnalyzePhoneReportDto, UpsertPhoneSearchSiteDto, } from './dto/phone-intelligence.dto.js';
export class PhoneIntelligenceController {
    constructor(service, credentials, enrichment, searchSites) {
        this.service = service;
        this.credentials = credentials;
        this.enrichment = enrichment;
        this.searchSites = searchSites;
    }
    providers() {
        return this.service.providersStatus();
    }
    credentialsList() {
        return this.credentials.listStatus();
    }
    credentialStatus(provider) {
        return this.credentials.credentialStatus(provider);
    }
    saveCredential(req, provider, dto) {
        return this.credentials.saveCredential(req.user?.id, provider, dto.fields || {});
    }
    removeCredential(provider) {
        return this.credentials.removeCredential(provider);
    }
    listSearchSites() {
        return this.searchSites.list();
    }
    createSearchSite(dto) {
        return this.searchSites.create(dto);
    }
    updateSearchSite(id, dto) {
        return this.searchSites.update(id, dto);
    }
    removeSearchSite(id) {
        return this.searchSites.remove(id);
    }
    categories() {
        return this.service.categories();
    }
    lookup(req, body) {
        const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
            req.ip ||
            req.socket?.remoteAddress;
        return this.service.lookup(req.user?.id, body, ip);
    }
    /** Start background multi-source enrichment (poll with GET enrich/:jobId). */
    startEnrich(req, body) {
        const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
            req.ip ||
            req.socket?.remoteAddress;
        return this.enrichment.start(req.user?.id, body, ip);
    }
    getEnrichJob(req, jobId) {
        return this.enrichment.getJob(jobId, req.user?.id);
    }
    analyze(req, body) {
        return this.service.analyzeWithAi(req.user, body.report || {}, body.locale);
    }
    createReport(req, body) {
        const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
            req.ip ||
            req.socket?.remoteAddress;
        return this.service.createReport(req.user?.id, body, ip);
    }
    listReports(phone, countryCode) {
        return this.service.listReports(phone, countryCode);
    }
}
/* Converted from the Nest decorators of PhoneIntelligenceController; read by lib/whatsapp/runtime. */
PhoneIntelligenceController.__nest = {
    kind: 'controller',
    prefix: 'phone-intelligence',
    guards: ["JwtAuthGuard", "RolesGuard"],
    inject: [
        { type: () => (PhoneIntelligenceService), name: "service" },
        { type: () => (PhoneCredentialsService), name: "credentials" },
        { type: () => (PhoneEnrichmentService), name: "enrichment" },
        { type: () => (PhoneSearchSitesService), name: "searchSites" },
    ],
    routes: [
        { verb: 'GET', path: 'providers', handler: 'providers', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'GET', path: 'credentials', handler: 'credentialsList', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'GET', path: 'providers/:provider/credential', handler: 'credentialStatus', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'PUT', path: 'providers/:provider/credential', handler: 'saveCredential', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "provider", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (SavePhoneProviderCredentialDto) }] },
        { verb: 'DELETE', path: 'providers/:provider/credential', handler: 'removeCredential', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'param', name: "provider", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'search-sites', handler: 'listSearchSites', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'POST', path: 'search-sites', handler: 'createSearchSite', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'body', name: undefined, pipes: () => [], type: () => (UpsertPhoneSearchSiteDto) }] },
        { verb: 'PUT', path: 'search-sites/:id', handler: 'updateSearchSite', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'param', name: "id", pipes: () => [], type: 'String' }, { from: 'body', name: undefined, pipes: () => [], type: () => (UpsertPhoneSearchSiteDto) }] },
        { verb: 'DELETE', path: 'search-sites/:id', handler: 'removeSearchSite', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN], params: [{ from: 'param', name: "id", pipes: () => [], type: 'String' }] },
        { verb: 'GET', path: 'categories', handler: 'categories', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [] },
        { verb: 'POST', path: 'lookup', handler: 'lookup', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (LookupPhoneDto) }] },
        { verb: 'POST', path: 'enrich', handler: 'startEnrich', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (LookupPhoneDto) }] },
        { verb: 'GET', path: 'enrich/:jobId', handler: 'getEnrichJob', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'param', name: "jobId", pipes: () => [], type: 'String' }] },
        { verb: 'POST', path: 'analyze', handler: 'analyze', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (AnalyzePhoneReportDto) }] },
        { verb: 'POST', path: 'reports', handler: 'createReport', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'req', name: undefined, pipes: () => [], type: 'Object' }, { from: 'body', name: undefined, pipes: () => [], type: () => (CreatePhoneReportDto) }] },
        { verb: 'GET', path: 'reports', handler: 'listReports', roles: () => [UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN, UserRole.CLIENT], params: [{ from: 'query', name: "phone", pipes: () => [], type: 'String' }, { from: 'query', name: "countryCode", pipes: () => [], type: 'String' }] },
    ],
};
