// @nestjs/config stand-in. So7baFit read settings through ConfigService, which (with no
// custom loaders, as there) returns process.env values. JOE13 loads .env.local/.env first.
export class ConfigService {
	get(key, defaultValue) {
		const value = process.env[key];
		return value === undefined ? defaultValue : value;
	}
	getOrThrow(key, defaultValue) {
		const value = this.get(key, defaultValue);
		if (value === undefined) throw new TypeError(`Configuration key "${key}" does not exist`);
		return value;
	}
}
export const ConfigModule = { forRoot: () => ConfigModule, forFeature: () => ConfigModule };
export const registerAs = (token, factory) => Object.assign(factory, { KEY: `CONFIGURATION(${token})` });
