// @nestjs/core's Reflector, reading the roles the converter kept on each route.
export class Reflector {
	getAllAndOverride(key, targets) {
		for (const target of targets) {
			const value = target?.__meta?.[key];
			if (value !== undefined) return value;
		}
		return undefined;
	}
	get(key, target) {
		return target?.__meta?.[key];
	}
}
