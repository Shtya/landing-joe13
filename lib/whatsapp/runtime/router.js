// Answers /api/v1/... requests from the Next.js route with the converted controllers.
// It follows what Nest 10 on Express 4 did for So7baFit: route order, guards, multer uploads,
// the global ValidationPipe, parameter pipes, status codes, reply bodies and error bodies.
import { PassThrough, Readable, Writable } from 'stream';
import multer from 'multer';
import qs from 'qs';
import { QueryFailedError } from 'typeorm';
import {
	BadRequestException,
	ForbiddenException,
	HttpException,
	Logger,
	NotFoundException,
	PayloadTooLargeException,
	StreamableFile,
	ValidationPipe,
} from './nest-common.js';

const logger = new Logger('WhatsAppRouter');
export const GLOBAL_PREFIX = 'api/v1';
const JSON_LIMIT = 25 * 1024 * 1024;

// The global pipe from So7baFit's main.ts.
const globalValidation = new ValidationPipe({
	disableErrorMessages: false,
	transform: true,
	forbidNonWhitelisted: true,
	whitelist: true,
});

const MULTER_ERRORS = new Set([
	'Too many files', 'Field name too long', 'Field value too long', 'Too many fields', 'Unexpected field',
	'Too many parts', 'Field name missing',
]);
function transformMulterError(error) {
	if (!error || error instanceof HttpException) return error;
	if (error.message === 'File too large') return new PayloadTooLargeException(error.message);
	if (MULTER_ERRORS.has(error.message) || error.message === 'Multipart: Boundary not found') return new BadRequestException(error.message);
	if (['Malformed part header', 'Unexpected end of form', 'Unexpected end of file'].includes(error.message)) {
		return new BadRequestException(`Multipart: ${error.message}`);
	}
	return error;
}

// ---------- paths (path-to-regexp 0.1.x, as Express 4) ----------
function joinPath(...parts) {
	const joined = '/' + parts.map(p => String(p ?? '').replace(/^\/+|\/+$/g, '')).filter(Boolean).join('/');
	return joined.replace(/\/{2,}/g, '/');
}
function compilePath(pattern) {
	const keys = [];
	let source = '';
	const re = /\/?(\*)|(\/)?(\.)?:(\w+)(\(.*?\))?(\*)?(\?)?|([.+?^${}()|[\]\\/])|([^.+?^${}()|[\]\\/:*]+)/g;
	let m;
	while ((m = re.exec(pattern))) {
		if (m[1]) { source += '(?:/(.*))?'; keys.push({ name: String(keys.length), optional: true }); continue; }
		if (m[4]) {
			const slash = m[2] ? '\\/' : '';
			const format = m[3] ? '\\.' : '';
			const capture = m[5] || (m[3] ? '([^\\/.]+?)' : '([^\\/]+?)');
			const optional = !!m[7];
			keys.push({ name: m[4], optional });
			source += optional ? `(?:${slash}${format}${capture})?` : `${slash}${format}${capture}`;
			if (m[6]) source += '*';
			continue;
		}
		source += m[8] ? `\\${m[8]}` : m[9];
	}
	return { regex: new RegExp(`^${source}\\/?$`, 'i'), keys };
}

// ---------- request / response shims ----------
function headerObject(headers) {
	const out = {};
	headers.forEach((value, key) => {
		out[key] = key === 'set-cookie' ? [value] : value;
	});
	return out;
}

class ResponseShim extends Writable {
	constructor(method) {
		super();
		this.method = method;
		this.statusCode = 200;
		this.headerMap = new Map();
		this.headersSent = false;
		this.locals = {};
		this.body = new PassThrough();
		this.committed = new Promise(resolve => {
			this.commitResolve = resolve;
		});
	}
	commit() {
		if (this.headersSent) return;
		this.headersSent = true;
		const headers = new Headers();
		for (const [, [name, value]] of this.headerMap) {
			for (const v of Array.isArray(value) ? value : [value]) headers.append(name, String(v));
		}
		const noBody = this.method === 'HEAD' || this.statusCode === 204 || this.statusCode === 304;
		if (noBody) this.body.resume();
		this.commitResolve(new Response(noBody ? null : Readable.toWeb(this.body), { status: this.statusCode, headers }));
	}
	_write(chunk, encoding, callback) {
		this.commit();
		if (this.body.write(chunk, encoding)) callback();
		else this.body.once('drain', callback);
	}
	_final(callback) {
		this.commit();
		this.body.end();
		callback();
	}
	_destroy(error, callback) {
		this.body.destroy();
		callback(error);
	}
	status(code) {
		this.statusCode = Number(code);
		return this;
	}
	sendStatus(code) {
		this.status(code);
		return this.send(String(code));
	}
	setHeader(name, value) {
		this.headerMap.set(String(name).toLowerCase(), [name, value]);
		return this;
	}
	getHeader(name) {
		return this.headerMap.get(String(name).toLowerCase())?.[1];
	}
	getHeaders() {
		return Object.fromEntries([...this.headerMap].map(([k, [, v]]) => [k, v]));
	}
	hasHeader(name) {
		return this.headerMap.has(String(name).toLowerCase());
	}
	removeHeader(name) {
		this.headerMap.delete(String(name).toLowerCase());
	}
	set(name, value) {
		if (typeof name === 'object') {
			for (const [k, v] of Object.entries(name)) this.setHeader(k, v);
			return this;
		}
		return this.setHeader(name, value);
	}
	header(name, value) {
		return this.set(name, value);
	}
	append(name, value) {
		const prev = this.getHeader(name);
		return this.setHeader(name, prev === undefined ? value : [].concat(prev, value));
	}
	get(name) {
		return this.getHeader(name);
	}
	type(value) {
		const map = { json: 'application/json', html: 'text/html', text: 'text/plain', bin: 'application/octet-stream' };
		return this.setHeader('Content-Type', map[value] || value);
	}
	writeHead(code, message, headers) {
		this.status(code);
		const h = typeof message === 'object' ? message : headers;
		if (h) this.set(h);
		return this;
	}
	flushHeaders() {
		this.commit();
	}
	json(body) {
		if (!this.hasHeader('Content-Type')) this.setHeader('Content-Type', 'application/json; charset=utf-8');
		const text = JSON.stringify(body);
		this.setHeader('Content-Length', Buffer.byteLength(text));
		this.end(text);
		return this;
	}
	send(body) {
		if (body === undefined || body === null) {
			this.end();
			return this;
		}
		if (Buffer.isBuffer(body) || body instanceof Uint8Array) {
			if (!this.hasHeader('Content-Type')) this.setHeader('Content-Type', 'application/octet-stream');
			this.setHeader('Content-Length', body.length);
			this.end(Buffer.from(body));
			return this;
		}
		if (typeof body === 'object') return this.json(body);
		if (!this.hasHeader('Content-Type')) this.setHeader('Content-Type', 'text/html; charset=utf-8');
		this.setHeader('Content-Length', Buffer.byteLength(String(body)));
		this.end(String(body));
		return this;
	}
	redirect(statusOrUrl, url) {
		const status = typeof statusOrUrl === 'number' ? statusOrUrl : 302;
		this.status(status).setHeader('Location', url ?? statusOrUrl);
		this.end();
	}
}

function makeRequest(request, url, route, params, user) {
	const headers = headerObject(request.headers);
	const hasBody = !['GET', 'HEAD'].includes(request.method) && request.body;
	const stream = hasBody ? Readable.fromWeb(request.body) : Readable.from([]);
	if (hasBody && headers['content-length'] === undefined && headers['transfer-encoding'] === undefined) {
		headers['transfer-encoding'] = 'chunked';
	}
	const forwarded = String(headers['x-forwarded-for'] || '').split(',')[0].trim();
	Object.assign(stream, {
		method: request.method,
		url: url.pathname + url.search,
		originalUrl: url.pathname + url.search,
		path: url.pathname,
		baseUrl: '',
		headers,
		query: qs.parse(url.search.slice(1), { allowPrototypes: true }),
		params,
		body: {},
		ip: forwarded || headers['x-real-ip'] || '127.0.0.1',
		protocol: url.protocol.replace(':', ''),
		hostname: url.hostname,
		secure: url.protocol === 'https:',
		cookies: {},
		get(name) {
			return headers[String(name).toLowerCase()];
		},
		header(name) {
			return headers[String(name).toLowerCase()];
		},
	});
	stream.user = user ?? undefined;
	if (request.signal) {
		request.signal.addEventListener('abort', () => {
			stream.emit('aborted');
			stream.emit('close');
		}, { once: true });
	}
	return stream;
}

async function readBody(req) {
	const type = String(req.headers['content-type'] || '').toLowerCase();
	const isJson = type.includes('application/json') || type.includes('+json');
	const isForm = type.includes('application/x-www-form-urlencoded');
	if (!isJson && !isForm) return;
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		size += chunk.length;
		if (size > JSON_LIMIT) throw new PayloadTooLargeException('request entity too large');
		chunks.push(chunk);
	}
	const text = Buffer.concat(chunks).toString('utf8');
	if (isForm) {
		req.body = qs.parse(text, { allowPrototypes: true, arrayLimit: 100, depth: Infinity, parameterLimit: 1000 });
		return;
	}
	if (!text.trim()) return;
	const first = text.trim()[0];
	if (first !== '{' && first !== '[') throw new BadRequestException(`Unexpected token ${first} in JSON at position 0`);
	try {
		req.body = JSON.parse(text);
	} catch (err) {
		throw new BadRequestException(err.message);
	}
}

const PRIMITIVES = { String, Number, Boolean, Object, Array };
const metatypeOf = type => (typeof type === 'string' ? PRIMITIVES[type] || Object : type());

function paramValue(spec, req, res) {
	switch (spec.from) {
		case 'req': return req;
		case 'res': return res;
		case 'next': return () => undefined;
		case 'body': return spec.name ? req.body?.[spec.name] : req.body;
		case 'query': return spec.name ? req.query?.[spec.name] : req.query;
		case 'param': return spec.name ? req.params?.[spec.name] : req.params;
		case 'headers': return spec.name ? req.headers[String(spec.name).toLowerCase()] : req.headers;
		case 'ip': return req.ip;
		case 'file': return req.file;
		case 'files': return req.files;
		case 'host': return spec.name ? undefined : {};
		default: return undefined;
	}
}
const PIPEABLE = new Set(['body', 'query', 'param', 'file', 'files', 'custom']);

function contextFor(req, res, route, controllerMeta) {
	return {
		switchToHttp: () => ({ getRequest: () => req, getResponse: () => res, getNext: () => () => undefined }),
		getHandler: () => route.handlerMeta,
		getClass: () => controllerMeta,
		getType: () => 'http',
		getArgs: () => [req, res],
		getArgByIndex: i => [req, res][i],
	};
}

export class Router {
	/**
	 * @param {object} o
	 * @param {{cls: Function, instance: object}[]} o.controllers in module order
	 * @param {(name: string) => object} o.guard returns the guard instance for a guard name
	 * @param {(req) => Promise<object|null>} o.authenticate reads the dashboard session
	 * @param {Map<Function, object>} o.filters exception class → filter instance
	 */
	constructor({ controllers, guard, authenticate, filters }) {
		this.guard = guard;
		this.authenticate = authenticate;
		this.filters = filters || new Map();
		this.routes = [];
		for (const { cls, instance } of controllers) {
			const meta = cls.__nest || {};
			const controllerMeta = { name: cls.name, __meta: { roles: meta.roles?.() } };
			for (const route of meta.routes || []) {
				const full = joinPath(GLOBAL_PREFIX, meta.prefix, route.path);
				this.routes.push({
					...route,
					full,
					...compilePath(full),
					instance,
					cls,
					controllerMeta,
					guards: [...(meta.guards || []), ...(route.guards || [])],
					interceptors: [...(meta.interceptors?.() || []), ...(route.interceptors?.() || [])],
					handlerMeta: { name: route.handler, __meta: { roles: route.roles?.() } },
				});
			}
		}
	}

	list() {
		return this.routes.map(r => `${r.verb} ${r.full}`);
	}

	match(method, pathname) {
		let pathMatched = false;
		for (const route of this.routes) {
			const m = route.regex.exec(pathname);
			if (!m) continue;
			pathMatched = true;
			const verbOk = route.verb === method || route.verb === 'ALL' || (method === 'HEAD' && route.verb === 'GET');
			if (!verbOk) continue;
			const params = {};
			route.keys.forEach((key, i) => {
				const raw = m[i + 1];
				if (raw === undefined) return;
				try {
					params[key.name] = decodeURIComponent(raw);
				} catch {
					params[key.name] = raw;
				}
			});
			return { route, params };
		}
		return { route: null, pathMatched };
	}

	async handle(request) {
		const url = new URL(request.url);
		const method = request.method.toUpperCase();
		const { route, params } = this.match(method, url.pathname);
		const res = new ResponseShim(method);
		if (!route) {
			res.status(404).json({ message: `Cannot ${method} ${url.pathname}`, error: 'Not Found', statusCode: 404 });
			return res.committed;
		}
		const req = makeRequest(request, url, route, params);
		let cachedUser;
		req.__authenticate = async () => {
			if (cachedUser === undefined) cachedUser = await this.authenticate(req);
			return cachedUser;
		};

		const run = async () => {
			const usesUpload = route.interceptors.some(i => i && i.kind);
			if (!usesUpload) await readBody(req);
			const ctx = contextFor(req, res, route, route.controllerMeta);
			for (const name of route.guards) {
				const allowed = await this.guard(name).canActivate(ctx);
				if (!allowed) throw new ForbiddenException('Forbidden resource');
			}
			for (const interceptor of route.interceptors) {
				if (!interceptor?.kind) {
					logger.warn(`Interceptor on ${route.cls.name}.${route.handler} is not supported and was skipped`);
					continue;
				}
				const upload = multer(interceptor.localOptions || {});
				const middleware =
					interceptor.kind === 'single' ? upload.single(interceptor.fieldName)
						: interceptor.kind === 'array' ? upload.array(interceptor.fieldName, interceptor.maxCount)
							: interceptor.kind === 'fields' ? upload.fields(interceptor.uploadFields)
								: interceptor.kind === 'any' ? upload.any() : upload.none();
				await new Promise((resolve, reject) => middleware(req, res, err => (err ? reject(transformMulterError(err)) : resolve())));
				req.body = req.body || {};
			}
			for (const [name, value] of route.headers || []) res.setHeader(name, value);

			let passthrough = true;
			const args = [];
			for (const spec of route.params) {
				if (spec.from === 'res' && !spec.options?.passthrough) passthrough = false;
				let value = paramValue(spec, req, res);
				if (PIPEABLE.has(spec.from)) {
					const metadata = { type: spec.from, metatype: metatypeOf(spec.type), data: spec.name };
					value = await globalValidation.transform(value, metadata);
					for (const pipe of spec.pipes()) {
						const instance = typeof pipe === 'function' ? new pipe() : pipe;
						value = await instance.transform(value, metadata);
					}
				}
				args.push(value);
			}
			const result = await route.instance[route.handler](...args);
			if (!passthrough) return;
			const status = route.httpCode ?? (route.verb === 'POST' ? 201 : 200);
			reply(res, result, status);
		};

		if (request.signal) request.signal.addEventListener('abort', () => res.destroy(), { once: true });
		run().catch(error => this.fail(error, req, res, route));
		return res.committed;
	}

	fail(error, req, res, route) {
		if (res.headersSent) {
			logger.error(`${route.cls.name}.${route.handler} failed after replying: ${error?.message || error}`, error?.stack);
			if (!res.writableEnded) res.end();
			return;
		}
		for (const [type, filter] of this.filters) {
			if (error instanceof type) {
				const host = { switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }), getType: () => 'http' };
				try {
					filter.catch(error, host);
					return;
				} catch (filterError) {
					logger.error(`Exception filter failed: ${filterError?.message}`, filterError?.stack);
				}
			}
		}
		if (error instanceof HttpException) {
			const body = error.getResponse();
			res.status(error.getStatus()).json(body !== null && typeof body === 'object' ? body : { statusCode: error.getStatus(), message: body });
			return;
		}
		logger.error(error?.message || String(error), error?.stack, 'ExceptionsHandler');
		res.status(500).json({ statusCode: 500, message: 'Internal server error' });
	}
}

// Nest's ExpressAdapter.reply.
function reply(res, body, statusCode) {
	if (statusCode) res.status(statusCode);
	if (body === undefined || body === null) {
		res.send();
		return;
	}
	if (body instanceof StreamableFile) {
		const h = body.getHeaders();
		if (res.getHeader('Content-Type') === undefined && h.type !== undefined) res.setHeader('Content-Type', h.type);
		if (res.getHeader('Content-Disposition') === undefined && h.disposition !== undefined) res.setHeader('Content-Disposition', h.disposition);
		if (res.getHeader('Content-Length') === undefined && h.length !== undefined) res.setHeader('Content-Length', h.length);
		const stream = body.getStream();
		stream.once('error', err => body.errorHandler(err, res));
		stream.pipe(res).on('error', err => body.errorLogger(err));
		return;
	}
	const type = res.getHeader('Content-Type');
	if (typeof type === 'string' && !type.startsWith('application/json') && body?.statusCode >= 400) {
		res.setHeader('Content-Type', 'application/json');
	}
	if (body !== null && typeof body === 'object') res.json(body);
	else res.send(String(body));
}

export { QueryFailedError, NotFoundException };
