// Wires the converted WhatsAppGateway to socket.io the way Nest's IoAdapter did:
// same namespace and options, afterInit/handleConnection/handleDisconnect, and
// @SubscribeMessage handlers with Nest's payload/ack rules.
import { Server } from 'socket.io';
import { Logger } from './nest-common.js';
import { WsException } from './nest-websockets.js';

const logger = new Logger('WhatsAppSocket');

/** Stand-in used when no HTTP server was given (plain `next dev`): emits go nowhere. */
export function silentServer() {
	const chain = new Proxy(function () {}, {
		get: (_, prop) => (prop === 'then' ? undefined : prop === 'sockets' ? new Map() : chain),
		apply: () => chain,
	});
	return chain;
}

function mapPayload(payload) {
	if (!payload.length) return { data: undefined };
	const last = payload.length - 1;
	if (typeof payload[last] === 'function') {
		const size = payload.length - 1;
		return { data: size === 1 ? payload[0] : payload.slice(0, size), ack: payload[last] };
	}
	return { data: payload.length === 1 ? payload[0] : payload };
}

function reportError(client, error) {
	if (error instanceof WsException) {
		const e = error.getError();
		client.emit('exception', e !== null && typeof e === 'object' ? e : { status: 'error', message: e });
		return;
	}
	logger.error(error?.message || String(error), error?.stack);
	client.emit('exception', { status: 'error', message: 'Internal server error' });
}

/**
 * @param {object} o
 * @param {object} o.gateway       the WhatsAppGateway instance
 * @param {import('http').Server|null} o.httpServer
 * @param {(socket) => Promise<{user: object, expiresAt: number}|null>} o.authenticate
 * @returns {object} the namespace the gateway emits to
 */
export function attachGateway({ gateway, httpServer, authenticate }) {
	const meta = gateway.constructor.__nest || {};
	const serverProp = meta.server || 'server';
	if (!httpServer) {
		gateway[serverProp] = silentServer();
		logger.warn('No HTTP server was given, so live WhatsApp updates are off. Start the site with `npm run dev` (server.mjs).');
		return gateway[serverProp];
	}
	const [options = {}] = meta.gateway?.() || [];
	const { namespace, ...ioOptions } = options;
	// Leave other upgrade requests (Next.js hot reload) alone.
	const io = new Server(httpServer, { ...ioOptions, destroyUpgrade: false });
	const nsp = namespace ? io.of(namespace) : io;
	gateway[serverProp] = nsp;

	// The gateway accepts a user already placed on the socket (see its resolveUser), so the
	// dashboard session cookie signs sockets in without changing the gateway's own code.
	nsp.use(async (socket, next) => {
		try {
			const found = await authenticate(socket);
			if (!found?.user) return next(new Error('Unauthorized')); // the gateway itself would accept any signed token
			socket.data.user = found.user;
			socket.data.tokenExpiresAt = found.expiresAt ?? null;
		} catch (error) {
			logger.warn(`Socket session check failed: ${error?.message || error}`);
			return next(new Error('Unauthorized'));
		}
		next();
	});

	nsp.on('connection', client => {
		Promise.resolve(gateway.handleConnection?.(client)).catch(error => reportError(client, error));
		client.on('disconnect', () => {
			try {
				gateway.handleDisconnect?.(client);
			} catch (error) {
				logger.error(error?.message || String(error), error?.stack);
			}
		});
		for (const { event, handler, params } of meta.events || []) {
			client.on(event, async (...payload) => {
				const { data, ack } = mapPayload(payload);
				const args = params.map(p => (p.from === 'socket' ? client : p.from === 'message' ? data : undefined));
				try {
					const result = await gateway[handler](...args);
					if (result === undefined || result === null) return;
					if (result.event) client.emit(result.event, result.data);
					else if (typeof ack === 'function') ack(result);
				} catch (error) {
					reportError(client, error);
				}
			});
		}
	});
	Promise.resolve(gateway.afterInit?.(nsp)).catch(error => logger.error(error?.message, error?.stack));
	return nsp;
}
