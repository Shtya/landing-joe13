// @nestjs/jwt's JwtService on top of jsonwebtoken, as Nest does.
import jwt from 'jsonwebtoken';

export class JwtService {
	constructor(options = {}) {
		this.options = options;
	}
	split(options = {}) {
		const { secret = this.options.secret || process.env.JWT_SECRET, ...rest } = options;
		return { secret, rest };
	}
	sign(payload, options) {
		const { secret, rest } = this.split(options);
		return jwt.sign(payload, secret, { ...(this.options.signOptions || {}), ...rest });
	}
	async signAsync(payload, options) {
		return this.sign(payload, options);
	}
	verify(token, options) {
		const { secret, rest } = this.split(options);
		return jwt.verify(token, secret, { ...(this.options.verifyOptions || {}), ...rest });
	}
	async verifyAsync(token, options) {
		return this.verify(token, options);
	}
	decode(token, options) {
		return jwt.decode(token, options);
	}
}
