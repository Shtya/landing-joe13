// @nestjs/passport's AuthGuard. Instead of a JWT strategy, the request carries
// `__authenticate()`, which reads JOE13's dashboard session (see runtime/auth.js).
import { UnauthorizedException } from './nest-common.js';

export function AuthGuard() {
	return class MixinAuthGuard {
		async canActivate(context) {
			const request = this.getRequest(context);
			let user = null;
			let error = null;
			try {
				user = (await request.__authenticate?.()) || null;
			} catch (err) {
				error = err;
			}
			request.user = await this.handleRequest(error, user, undefined, context, undefined);
			return true;
		}
		getRequest(context) {
			return context.switchToHttp().getRequest();
		}
		handleRequest(err, user) {
			if (err || !user) throw err || new UnauthorizedException();
			return user;
		}
	};
}
