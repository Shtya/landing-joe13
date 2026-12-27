// JOE13 WhatsApp backend: starts once per server process and answers /api/v1/... requests.
//
//   import { getWhatsApp } from 'lib/whatsapp/index.js'
//   const wa = await getWhatsApp({ httpServer })   // server.mjs, so live updates work
//   const response = await wa.handle(request)      // app/api/v1/[...path]/route.js
//
// Everything below lib/whatsapp/src, common and entities was converted from So7baFit's NestJS
// backend (see WHATSAPP_PORT.md). This file does what Nest's bootstrap and module did.
import 'reflect-metadata';
import path from 'path';
import { DataSource, QueryFailedError } from 'typeorm';
import { Logger } from './runtime/nest-common.js';
import { Reflector } from './runtime/nest-core.js';
import { JwtService } from './runtime/nest-jwt.js';
import { Container } from './runtime/container.js';
import { Router } from './runtime/router.js';
import { attachGateway } from './runtime/gateway.js';
import { startCrons } from './runtime/scheduler.js';
import { AFTER_PROVIDERS, BEFORE_PROVIDERS, CONTROLLERS, ENTITIES, FACTORIES, IMPORTED_PROVIDERS, PROVIDERS } from './module.js';
import { ConfigService } from './runtime/nest-config.js';
import { User } from './entities/global.entity.js';
import { JwtAuthGuard } from './src/auth/guard/jwt-auth.guard.js';
import { RolesGuard } from './src/auth/guard/roles.guard.js';
import { JwtOrMediaTokenGuard } from './src/whatsapp/guards/jwt-or-media-token.guard.js';
import { WhatsAppAccessService } from './src/whatsapp/services/whatsapp-access.service.js';
import { WhatsAppGateway } from './src/whatsapp/gateways/whatsapp.gateway.js';
import { QueryFailedErrorFilter } from './common/QueryFailedErrorFilter.js';
import { createCampaigns } from './joe13/campaigns.js';
import { createMeta, prepareMetaTable } from './joe13/meta/index.js';
import { prepareJoe13Tables } from './joe13/schema.js';
import { ensureSecrets } from './joe13/secrets.js';
import { authenticateRequest, authenticateSocket, issueToken, publicUser, sessionFromCookies } from './joe13/session.js';
import { dataSourceOptions } from './joe13/database.js';

const logger = new Logger('WhatsApp');
const ROOT = process.cwd();
const g = globalThis;

function setDefaults() {
	// So7baFit wrote these under its backend folder; here they live in one ignored folder.
	process.env.WHATSAPP_MEDIA_ROOT ||= path.join(ROOT, 'storage', 'whatsapp-media');
	process.env.WHATSAPP_BAILEYS_DIR ||= path.join(ROOT, 'storage', 'whatsapp-sessions');
	process.env.APP_LOGIN_URL ||= '/ar/dashboard/login';
}

async function boot({ httpServer = null } = {}) {
	const started = Date.now();
	setDefaults();
	await ensureSecrets(path.join(ROOT, 'storage'));

	const dataSource = new DataSource(dataSourceOptions(ENTITIES));
	await prepareJoe13Tables(dataSource);
	await dataSource.initialize();

	const container = new Container({
		dataSource,
		providers: [...IMPORTED_PROVIDERS, ...BEFORE_PROVIDERS, ...PROVIDERS, ...AFTER_PROVIDERS],
		controllers: CONTROLLERS,
		values: new Map([
			[JwtService, new JwtService({ secret: process.env.JWT_SECRET })],
			[ConfigService, new ConfigService()],
		]),
		factories: FACTORIES,
	}).build();

	const userRepo = dataSource.getRepository(User);
	const jwtService = container.get(JwtService);
	const gateway = container.get(WhatsAppGateway);
	// A start that failed before this point tries again with the same server; after it, the server is in use.
	g.__joe13HttpServer = null;
	attachGateway({
		gateway,
		httpServer,
		authenticate: socket => authenticateSocket(dataSource, userRepo, jwtService, socket.handshake),
	});

	// Nest starts imported modules (Redis) before WhatsAppModule, then the module's own instances together.
	const imported = new Set(IMPORTED_PROVIDERS.map(cls => container.get(cls)));
	const runHook = async name => {
		await hookOn([...imported], name);
		await hookOn(container.all().filter(i => !imported.has(i)), name);
	};
	await prepareMetaTable(dataSource); // official numbers are connected in the next step
	await runHook('onModuleInit');
	await runHook('onApplicationBootstrap');
	const stopCrons = startCrons(container.all());
	const meta = createMeta({ container, dataSource });
	const campaigns = createCampaigns({ container, dataSource, userRepo, meta });
	await campaigns.start();

	const guards = new Map([
		['JwtAuthGuard', new JwtAuthGuard()],
		['RolesGuard', new RolesGuard(new Reflector())],
		['JwtOrMediaTokenGuard', new JwtOrMediaTokenGuard()],
	]);
	const router = new Router({
		controllers: container.controllerInstances(),
		guard: name => {
			const guard = guards.get(name);
			if (!guard) throw new Error(`Unknown guard ${name}`);
			return guard;
		},
		authenticate: req => authenticateRequest(dataSource, userRepo, jwtService, req.headers),
		filters: new Map([[QueryFailedError, new QueryFailedErrorFilter()]]),
	});

	let stopping = null;
	const shutdown = signal => {
		stopping ||= (async () => {
			stopCrons();
			campaigns.stop();
			const reversed = [...container.all()].reverse();
			for (const name of ['onModuleDestroy', 'beforeApplicationShutdown', 'onApplicationShutdown']) {
				await hookOn(reversed, name, signal);
			}
			await dataSource.destroy().catch(() => undefined);
		})();
		return stopping;
	};

	logger.log(`Ready in ${Date.now() - started} ms: ${router.routes.length} routes, ${container.all().length} services`);
	// JOE13's own route: the dashboard session in exchange for the token the chat screen expects.
	const handle = async request => {
		const url = new URL(request.url);
		if (url.pathname.replace(/\/+$/, '') === '/api/v1/joe13/session') {
			const found = await sessionFromCookies(dataSource, userRepo, request.headers.get('cookie'));
			if (!found) return Response.json({ statusCode: 401, message: 'Sign in to the dashboard first', error: 'Unauthorized' }, { status: 401 });
			return Response.json(
				{ accessToken: issueToken(jwtService, found), user: publicUser(found.user), expiresAt: found.expiresAt },
				{ headers: { 'cache-control': 'no-store' } },
			);
		}
		const authenticate = () => authenticateRequest(dataSource, userRepo, jwtService, { authorization: request.headers.get('authorization'), cookie: request.headers.get('cookie') });
		// Official numbers (Meta), and the address Meta delivers to.
		if (/^\/api\/v1\/joe13\/meta(\/|$)/.test(url.pathname)) return meta.handle(request, url, authenticate);
		// Campaigns, message templates and the campaign report.
		if (/^\/api\/v1\/joe13\/(campaigns|templates|reports)(\/|$)/.test(url.pathname)) {
			return campaigns.handle(request, url, await authenticate());
		}
		return router.handle(request);
	};

	// An account was changed on the Users page: forget what it could see, and close its live
	// connections. The screen connects again by itself if the account may still sign in.
	const access = container.get(WhatsAppAccessService);
	const userChanged = userId => {
		access.accountCache.clear();
		access.accessCache.clear();
		if (httpServer) gateway.server.in(`whatsapp:user:${userId}`).disconnectSockets(true);
	};

	return { handle, userChanged, shutdown, router, container, dataSource, live: Boolean(httpServer) };
}

async function hookOn(instances, name, ...args) {
	const results = await Promise.allSettled(instances.filter(i => typeof i?.[name] === 'function').map(i => i[name](...args)));
	const failed = results.filter(r => r.status === 'rejected');
	for (const f of failed) logger.error(`${name} failed: ${f.reason?.message || f.reason}`, f.reason?.stack);
	if (failed.length && (name === 'onModuleInit' || name === 'onApplicationBootstrap')) throw failed[0].reason;
}

/** One backend per process; later callers get the same one. */
export function getWhatsApp(options = {}) {
	if (!g.__joe13WhatsApp) {
		if (options.httpServer) g.__joe13HttpServer = options.httpServer;
		g.__joe13WhatsApp = boot({ httpServer: g.__joe13HttpServer }).catch(error => {
			g.__joe13WhatsApp = null;
			logger.error(`Could not start: ${error?.message || error}`, error?.stack);
			throw error;
		});
	} else if (options.httpServer && !g.__joe13WhatsAppServerWarned) {
		g.__joe13WhatsAppServerWarned = true;
		g.__joe13WhatsApp.then(wa => {
			if (!wa.live) logger.warn('The backend started before the HTTP server was known, so live updates are off until restart.');
		});
	}
	return g.__joe13WhatsApp;
}
