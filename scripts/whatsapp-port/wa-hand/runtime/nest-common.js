// The parts of @nestjs/common that the converted WhatsApp code uses.
// Exception bodies, ValidationPipe, ParseUUIDPipe, ParseIntPipe and StreamableFile behave as
// in NestJS 10 (MIT licence), so API replies stay byte-for-byte what the screen expects.
// Decorators are kept only so the converted files' imports resolve; the converter already
// turned what they said into `Class.__nest` metadata.
import { Readable } from 'stream';
import { types as utilTypes } from 'util';
import { classToPlain, plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

const decorator = () => () => undefined;
export const Injectable = decorator;
export const Controller = decorator;
export const Module = decorator;
export const Global = decorator;
export const Get = decorator;
export const Post = decorator;
export const Put = decorator;
export const Patch = decorator;
export const Delete = decorator;
export const All = decorator;
export const Options = decorator;
export const Head = decorator;
export const Param = decorator;
export const Query = decorator;
export const Body = decorator;
export const Req = decorator;
export const Request = decorator;
export const Res = decorator;
export const Response = decorator;
export const Headers = decorator;
export const Ip = decorator;
export const UploadedFile = decorator;
export const UploadedFiles = decorator;
export const UseGuards = decorator;
export const UseInterceptors = decorator;
export const UseFilters = decorator;
export const UsePipes = decorator;
export const HttpCode = decorator;
export const Header = decorator;
export const Redirect = decorator;
export const Inject = decorator;
export const Optional = decorator;
export const SetMetadata = decorator;
export const Catch = decorator;
export const forwardRef = fn => ({ forwardRef: fn });

export const HttpStatus = Object.freeze({
	CONTINUE: 100, SWITCHING_PROTOCOLS: 101, PROCESSING: 102, EARLYHINTS: 103, OK: 200, CREATED: 201, ACCEPTED: 202,
	NON_AUTHORITATIVE_INFORMATION: 203, NO_CONTENT: 204, RESET_CONTENT: 205, PARTIAL_CONTENT: 206, AMBIGUOUS: 300,
	MOVED_PERMANENTLY: 301, FOUND: 302, SEE_OTHER: 303, NOT_MODIFIED: 304, TEMPORARY_REDIRECT: 307, PERMANENT_REDIRECT: 308,
	BAD_REQUEST: 400, UNAUTHORIZED: 401, PAYMENT_REQUIRED: 402, FORBIDDEN: 403, NOT_FOUND: 404, METHOD_NOT_ALLOWED: 405,
	NOT_ACCEPTABLE: 406, PROXY_AUTHENTICATION_REQUIRED: 407, REQUEST_TIMEOUT: 408, CONFLICT: 409, GONE: 410,
	LENGTH_REQUIRED: 411, PRECONDITION_FAILED: 412, PAYLOAD_TOO_LARGE: 413, URI_TOO_LONG: 414, UNSUPPORTED_MEDIA_TYPE: 415,
	REQUESTED_RANGE_NOT_SATISFIABLE: 416, EXPECTATION_FAILED: 417, I_AM_A_TEAPOT: 418, MISDIRECTED: 421,
	UNPROCESSABLE_ENTITY: 422, FAILED_DEPENDENCY: 424, PRECONDITION_REQUIRED: 428, TOO_MANY_REQUESTS: 429,
	INTERNAL_SERVER_ERROR: 500, NOT_IMPLEMENTED: 501, BAD_GATEWAY: 502, SERVICE_UNAVAILABLE: 503, GATEWAY_TIMEOUT: 504,
	HTTP_VERSION_NOT_SUPPORTED: 505,
});

const isString = v => typeof v === 'string';
const isObject = v => v !== null && typeof v === 'object';
const isNil = v => v === undefined || v === null;

export class HttpException extends Error {
	constructor(response, status, options) {
		super();
		this.response = response;
		this.status = status;
		this.options = options;
		this.initMessage();
		this.initName();
		if (options?.cause) this.cause = options.cause;
	}
	initMessage() {
		if (isString(this.response)) this.message = this.response;
		else if (isObject(this.response) && isString(this.response.message)) this.message = this.response.message;
		else if (this.constructor) this.message = this.constructor.name.match(/[A-Z][a-z]+|[0-9]+/g)?.join(' ') ?? 'Error';
	}
	initName() {
		this.name = this.constructor.name;
	}
	getResponse() {
		return this.response;
	}
	getStatus() {
		return this.status;
	}
	static createBody(arg0, arg1, statusCode) {
		if (!arg0) return { message: arg1, statusCode };
		if (isString(arg0) || Array.isArray(arg0)) return { message: arg0, error: arg1, statusCode };
		return arg0;
	}
	static extractDescriptionAndOptionsFrom(descriptionOrOptions) {
		return {
			description: isString(descriptionOrOptions) ? descriptionOrOptions : descriptionOrOptions?.description,
			httpExceptionOptions: isString(descriptionOrOptions) ? {} : descriptionOrOptions,
		};
	}
}

function exception(status, defaultDescription, name) {
	const cls = class extends HttpException {
		constructor(objectOrError, descriptionOrOptions = defaultDescription) {
			const { description, httpExceptionOptions } = HttpException.extractDescriptionAndOptionsFrom(descriptionOrOptions);
			super(HttpException.createBody(objectOrError, description, status), status, httpExceptionOptions);
		}
	};
	Object.defineProperty(cls, 'name', { value: name });
	return cls;
}

export const BadRequestException = exception(400, 'Bad Request', 'BadRequestException');
export const UnauthorizedException = exception(401, 'Unauthorized', 'UnauthorizedException');
export const ForbiddenException = exception(403, 'Forbidden', 'ForbiddenException');
export const NotFoundException = exception(404, 'Not Found', 'NotFoundException');
export const MethodNotAllowedException = exception(405, 'Method Not Allowed', 'MethodNotAllowedException');
export const NotAcceptableException = exception(406, 'Not Acceptable', 'NotAcceptableException');
export const RequestTimeoutException = exception(408, 'Request Timeout', 'RequestTimeoutException');
export const ConflictException = exception(409, 'Conflict', 'ConflictException');
export const GoneException = exception(410, 'Gone', 'GoneException');
export const PreconditionFailedException = exception(412, 'Precondition Failed', 'PreconditionFailedException');
export const PayloadTooLargeException = exception(413, 'Payload Too Large', 'PayloadTooLargeException');
export const UnsupportedMediaTypeException = exception(415, 'Unsupported Media Type', 'UnsupportedMediaTypeException');
export const UnprocessableEntityException = exception(422, 'Unprocessable Entity', 'UnprocessableEntityException');
export const InternalServerErrorException = exception(500, 'Internal Server Error', 'InternalServerErrorException');
export const NotImplementedException = exception(501, 'Not Implemented', 'NotImplementedException');
export const BadGatewayException = exception(502, 'Bad Gateway', 'BadGatewayException');
export const ServiceUnavailableException = exception(503, 'Service Unavailable', 'ServiceUnavailableException');
export const GatewayTimeoutException = exception(504, 'Gateway Timeout', 'GatewayTimeoutException');

export const HttpErrorByCode = {
	400: BadRequestException, 401: UnauthorizedException, 403: ForbiddenException, 404: NotFoundException,
	405: MethodNotAllowedException, 406: NotAcceptableException, 408: RequestTimeoutException, 409: ConflictException,
	410: GoneException, 412: PreconditionFailedException, 413: PayloadTooLargeException, 415: UnsupportedMediaTypeException,
	422: UnprocessableEntityException, 500: InternalServerErrorException, 501: NotImplementedException,
	502: BadGatewayException, 503: ServiceUnavailableException, 504: GatewayTimeoutException,
};

// ---------- Logger ----------
const LEVELS = ['verbose', 'debug', 'log', 'warn', 'error', 'fatal'];
function enabledLevels() {
	const raw = String(process.env.WHATSAPP_LOG_LEVELS || '').trim();
	if (raw) return new Set(raw.split(',').map(s => s.trim()));
	return new Set(['log', 'warn', 'error', 'fatal']);
}
const COLORS = { log: 32, error: 31, warn: 33, debug: 35, verbose: 36, fatal: 31 };
function print(level, context, message, stack) {
	if (!enabledLevels().has(level)) return;
	const time = new Intl.DateTimeFormat(undefined, {
		year: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', day: '2-digit', month: '2-digit',
	}).format(Date.now());
	const tty = process.stdout.isTTY && !process.env.NO_COLOR;
	const paint = (text, code) => (tty ? `\x1B[${code}m${text}\x1B[39m` : text);
	const text = isObject(message) && !(message instanceof Error) ? JSON.stringify(message, null, 2) : String(message?.stack && message instanceof Error ? message.message : message);
	const line = `${paint(`[WhatsApp] ${process.pid}  -`, COLORS[level])} ${time} ${paint(level.toUpperCase().padStart(7), COLORS[level])} ${context ? paint(`[${context}] `, 33) : ''}${paint(text, COLORS[level])}\n`;
	const stream = level === 'error' || level === 'fatal' ? process.stderr : process.stdout;
	stream.write(line);
	if (stack) stream.write(`${stack}\n`);
}
export class Logger {
	constructor(context, options) {
		this.context = context;
		this.options = options || {};
	}
	log(message, context) { print('log', context || this.context, message); }
	warn(message, context) { print('warn', context || this.context, message); }
	debug(message, context) { print('debug', context || this.context, message); }
	verbose(message, context) { print('verbose', context || this.context, message); }
	fatal(message, context) { print('fatal', context || this.context, message); }
	error(message, stackOrContext, context) {
		const looksLikeStack = isString(stackOrContext) && /\n\s+at /.test(stackOrContext);
		print('error', (looksLikeStack ? context : stackOrContext || context) || this.context, message, looksLikeStack ? stackOrContext : undefined);
	}
	static log(message, context) { print('log', context, message); }
	static warn(message, context) { print('warn', context, message); }
	static debug(message, context) { print('debug', context, message); }
	static verbose(message, context) { print('verbose', context, message); }
	static fatal(message, context) { print('fatal', context, message); }
	static error(message, stackOrContext, context) { new Logger().error(message, stackOrContext, context); }
}
Logger.LEVELS = LEVELS;

// ---------- pipes ----------
export class ParseUUIDPipe {
	constructor(options = {}) {
		const { exceptionFactory, errorHttpStatusCode = HttpStatus.BAD_REQUEST, version, optional } = options;
		this.version = version;
		this.optional = optional;
		this.exceptionFactory = exceptionFactory || (error => new HttpErrorByCode[errorHttpStatusCode](error));
	}
	async transform(value) {
		if (isNil(value) && this.optional) return value;
		if (!this.isUUID(value, this.version)) {
			throw this.exceptionFactory(`Validation failed (uuid${this.version ? ` v ${this.version}` : ''} is expected)`);
		}
		return value;
	}
	isUUID(str, version = 'all') {
		if (!isString(str)) throw this.exceptionFactory('The value passed as UUID is not a string');
		return ParseUUIDPipe.uuidRegExps[version]?.test(str);
	}
}
ParseUUIDPipe.uuidRegExps = {
	3: /^[0-9A-F]{8}-[0-9A-F]{4}-3[0-9A-F]{3}-[0-9A-F]{4}-[0-9A-F]{12}$/i,
	4: /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i,
	5: /^[0-9A-F]{8}-[0-9A-F]{4}-5[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i,
	7: /^[0-9A-F]{8}-[0-9A-F]{4}-7[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/i,
	all: /^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i,
};

export class ParseIntPipe {
	constructor(options = {}) {
		const { exceptionFactory, errorHttpStatusCode = HttpStatus.BAD_REQUEST, optional } = options;
		this.optional = optional;
		this.exceptionFactory = exceptionFactory || (error => new HttpErrorByCode[errorHttpStatusCode](error));
	}
	async transform(value) {
		if (isNil(value) && this.optional) return value;
		if (!(['string', 'number'].includes(typeof value) && /^-?\d+$/.test(value) && isFinite(value))) {
			throw this.exceptionFactory('Validation failed (numeric string is expected)');
		}
		return parseInt(value, 10);
	}
}

export class DefaultValuePipe {
	constructor(defaultValue) {
		this.defaultValue = defaultValue;
	}
	transform(value) {
		if (isNil(value) || (typeof value === 'number' && isNaN(value))) return this.defaultValue;
		return value;
	}
}

export class ValidationPipe {
	constructor(options = {}) {
		const { transform, disableErrorMessages, errorHttpStatusCode, expectedType, transformOptions, validateCustomDecorators, exceptionFactory, ...validatorOptions } = options;
		this.validatorOptions = { forbidUnknownValues: false, ...validatorOptions };
		this.isTransformEnabled = !!transform;
		this.transformOptions = transformOptions;
		this.isDetailedOutputDisabled = disableErrorMessages;
		this.validateCustomDecorators = validateCustomDecorators || false;
		this.errorHttpStatusCode = errorHttpStatusCode || HttpStatus.BAD_REQUEST;
		this.expectedType = expectedType;
		this.exceptionFactory = exceptionFactory || (errors => {
			if (this.isDetailedOutputDisabled) return new HttpErrorByCode[this.errorHttpStatusCode]();
			return new HttpErrorByCode[this.errorHttpStatusCode](this.flattenValidationErrors(errors));
		});
	}
	async transform(value, metadata) {
		if (this.expectedType) metadata = { ...metadata, metatype: this.expectedType };
		const metatype = metadata.metatype;
		if (!metatype || !this.toValidate(metadata)) {
			return this.isTransformEnabled ? this.transformPrimitive(value, metadata) : value;
		}
		const originalValue = value;
		value = this.toEmptyIfNil(value, metatype);
		const isNilValue = value !== originalValue;
		const isPrimitive = this.isPrimitive(value);
		this.stripProtoKeys(value);
		let entity = plainToClass(metatype, value, this.transformOptions);
		const originalEntity = entity;
		const isCtorNotEqual = entity.constructor !== metatype;
		if (isCtorNotEqual && !isPrimitive) entity.constructor = metatype;
		else if (isCtorNotEqual) entity = { constructor: metatype };
		const errors = await validate(entity, this.validatorOptions);
		if (errors.length > 0) throw await this.exceptionFactory(errors);
		if (isPrimitive) entity = originalEntity;
		if (this.isTransformEnabled) return entity;
		if (isNilValue) return originalValue;
		return Object.keys(this.validatorOptions).length > 1 ? classToPlain(entity, this.transformOptions) : value;
	}
	toValidate({ metatype, type }) {
		if (type === 'custom' && !this.validateCustomDecorators) return false;
		return ![String, Boolean, Number, Array, Object, Buffer, Date].some(t => metatype === t) && !isNil(metatype);
	}
	transformPrimitive(value, { data, type, metatype }) {
		if (!data) return value;
		if (type !== 'param' && type !== 'query') return value;
		if (metatype === Boolean) return value === undefined ? undefined : value === true || value === 'true';
		if (metatype === Number) return +value;
		if (metatype === String && value !== undefined) return String(value);
		return value;
	}
	toEmptyIfNil(value, metatype) {
		if (!isNil(value)) return value;
		if (typeof metatype === 'function' || (metatype && 'prototype' in metatype && metatype.prototype?.constructor)) return {};
		return '';
	}
	stripProtoKeys(value) {
		if (value == null || typeof value !== 'object' || utilTypes.isTypedArray(value)) return;
		if (Array.isArray(value)) {
			for (const v of value) this.stripProtoKeys(v);
			return;
		}
		delete value.__proto__;
		for (const key in value) this.stripProtoKeys(value[key]);
	}
	isPrimitive(value) {
		return ['number', 'boolean', 'string'].includes(typeof value);
	}
	flattenValidationErrors(validationErrors) {
		return validationErrors
			.flatMap(error => this.mapChildrenToValidationErrors(error))
			.filter(item => !!item.constraints)
			.flatMap(item => Object.values(item.constraints));
	}
	mapChildrenToValidationErrors(error, parentPath) {
		if (!(error.children && error.children.length)) return [error];
		const out = [];
		parentPath = parentPath ? `${parentPath}.${error.property}` : error.property;
		for (const item of error.children) {
			if (item.children && item.children.length) out.push(...this.mapChildrenToValidationErrors(item, parentPath));
			const constraints = {};
			for (const key in item.constraints) constraints[key] = `${parentPath}.${item.constraints[key]}`;
			out.push({ ...item, constraints });
		}
		return out;
	}
}

// ---------- files ----------
export class StreamableFile {
	constructor(bufferOrReadStream, options = {}) {
		this.options = options;
		this.logger = new Logger('StreamableFile');
		this.handleError = (err, res) => {
			if (res.destroyed) return;
			if (res.headersSent) {
				res.end();
				return;
			}
			res.statusCode = HttpStatus.BAD_REQUEST;
			res.send(err.message);
		};
		this.logError = err => this.logger.error(err.message, err.stack);
		if (utilTypes.isUint8Array(bufferOrReadStream)) {
			this.stream = new Readable();
			this.stream.push(bufferOrReadStream);
			this.stream.push(null);
			this.options.length ??= bufferOrReadStream.length;
		} else if (bufferOrReadStream?.pipe && typeof bufferOrReadStream.pipe === 'function') {
			this.stream = bufferOrReadStream;
		}
	}
	getStream() {
		return this.stream;
	}
	getHeaders() {
		const { type = 'application/octet-stream', disposition = undefined, length = undefined } = this.options;
		return { type, disposition, length };
	}
	get errorHandler() {
		return this.handleError;
	}
	setErrorHandler(handler) {
		this.handleError = handler;
		return this;
	}
	get errorLogger() {
		return this.logError;
	}
	setErrorLogger(handler) {
		this.logError = handler;
		return this;
	}
}

export const Scope = { DEFAULT: 0, TRANSIENT: 1, REQUEST: 2 };
