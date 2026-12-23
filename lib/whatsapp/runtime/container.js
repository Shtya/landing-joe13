// Creates every WhatsApp service and controller once, the way Nest's WhatsAppModule did.
// Each class lists what its constructor needs in `Class.__nest.inject` (written by the
// converter from the original constructor). Circular needs (Nest's forwardRef) get a proxy
// that points at the real instance as soon as it exists.
import { DataSource } from 'typeorm';
import { Logger } from './nest-common.js';

const logger = new Logger('WhatsAppContainer');

export class Container {
	/**
	 * @param {object} o
	 * @param {DataSource} o.dataSource
	 * @param {Function[]} o.providers   provider classes, in module order
	 * @param {Function[]} o.controllers controller classes, in module order
	 * @param {Map<any, any>} o.values    ready values for classes or tokens (JwtService, ...)
	 * @param {Map<any, Function>} o.factories tokens built on first use from the container (Nest useFactory)
	 */
	constructor({ dataSource, providers, controllers, values, factories }) {
		this.dataSource = dataSource;
		this.factories = factories || new Map();
		this.providers = providers;
		this.controllers = controllers;
		this.values = values || new Map();
		this.instances = new Map();
		this.order = [];
		this.building = new Set();
		this.proxies = new Map();
		this.known = new Set([...providers, ...controllers]);
	}

	build() {
		for (const cls of this.providers) this.get(cls);
		for (const cls of this.controllers) this.get(cls);
		return this;
	}

	get(cls, from = 'root') {
		if (this.values.has(cls)) return this.values.get(cls);
		if (this.instances.has(cls)) return this.instances.get(cls);
		if (this.building.has(cls)) return this.proxy(cls);
		if (!this.known.has(cls)) throw new Error(`WhatsApp container: ${cls?.name || cls} (needed by ${from}) is not a provider`);
		this.building.add(cls);
		try {
			const args = (cls.__nest?.inject || []).map(spec => this.resolve(spec, cls));
			const instance = new cls(...args);
			this.instances.set(cls, instance);
			this.order.push(instance);
			return instance;
		} finally {
			this.building.delete(cls);
		}
	}

	resolve(spec, owner) {
		const where = `${owner.name}.${spec.name}`;
		if (spec.repo) return this.dataSource.getRepository(spec.repo());
		if (spec.dataSource) return this.dataSource;
		if (spec.token) {
			const token = spec.token();
			if (!this.values.has(token) && this.factories.has(token)) this.values.set(token, this.factories.get(token)(this));
			if (this.values.has(token)) return this.values.get(token);
			if (spec.optional) return undefined;
			throw new Error(`WhatsApp container: no value for token ${String(token)} (${where})`);
		}
		const type = typeof spec.type === 'function' && !spec.type.prototype ? spec.type() : spec.type;
		if (type === DataSource) return this.dataSource;
		if (typeof type === 'function') {
			if (this.values.has(type) || this.known.has(type)) return this.get(type, where);
			if (spec.optional) return undefined;
			throw new Error(`WhatsApp container: ${type.name} is not available (${where})`);
		}
		if (spec.optional) return undefined;
		throw new Error(`WhatsApp container: cannot work out what ${where} needs (${String(spec.type)})`);
	}

	proxy(cls) {
		if (this.proxies.has(cls)) return this.proxies.get(cls);
		const target = () => {
			const real = this.instances.get(cls);
			if (!real) throw new Error(`WhatsApp container: ${cls.name} used before it was created`);
			return real;
		};
		const proxy = new Proxy(Object.create(cls.prototype), {
			get(_, prop) {
				const real = target();
				const value = Reflect.get(real, prop, real);
				return typeof value === 'function' ? value.bind(real) : value;
			},
			set(_, prop, value) {
				return Reflect.set(target(), prop, value);
			},
			has(_, prop) {
				return prop in target();
			},
		});
		this.proxies.set(cls, proxy);
		return proxy;
	}

	all() {
		return this.order;
	}

	controllerInstances() {
		return this.controllers.map(cls => ({ cls, instance: this.get(cls) }));
	}

	/** Runs a Nest lifecycle hook on every instance at once, as Nest does within one module. */
	async hook(name, ...args) {
		const results = await Promise.allSettled(
			this.order.filter(i => typeof i?.[name] === 'function').map(i => i[name](...args)),
		);
		for (const r of results) {
			if (r.status === 'rejected') logger.error(`${name} failed: ${r.reason?.message || r.reason}`, r.reason?.stack);
		}
		const failed = results.find(r => r.status === 'rejected');
		if (failed && (name === 'onModuleInit' || name === 'onApplicationBootstrap')) throw failed.reason;
	}
}
