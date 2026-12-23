// Signs WhatsApp requests and sockets in with JOE13's dashboard session (cookie j13_dash,
// table dash_sessions), the same check lib/agent/auth.js does for the dashboard pages.
import { createHash } from 'crypto';

const COOKIE = 'j13_dash';
const sha = value => createHash('sha256').update(value).digest('hex');

export function readCookie(header, name = COOKIE) {
	for (const part of String(header || '').split(';')) {
		const index = part.indexOf('=');
		if (index < 0) continue;
		if (part.slice(0, index).trim() !== name) continue;
		try {
			return decodeURIComponent(part.slice(index + 1).trim());
		} catch {
			return part.slice(index + 1).trim();
		}
	}
	return null;
}

/** @returns {Promise<{user: object, tokenHash: string, expiresAt: number}|null>} */
export async function sessionFromCookies(dataSource, userRepo, cookieHeader) {
	const token = readCookie(cookieHeader);
	return token ? openSession(dataSource, userRepo, sha(token)) : null;
}

/** Gone after signing out, a new password or being suspended. */
async function openSession(dataSource, userRepo, tokenHash) {
	const rows = await dataSource.query(
		'SELECT user_id, expires_at FROM dash_sessions WHERE token_hash = $1 AND expires_at > now()',
		[tokenHash],
	);
	if (!rows[0]) return null;
	const user = await userRepo.findOne({ where: { id: String(rows[0].user_id) } });
	if (!user || user.status === 'suspended') return null;
	return { user, tokenHash, expiresAt: new Date(rows[0].expires_at).getTime() };
}

/*
 * The chat screen moved from So7baFit keeps its login token in localStorage ('accessToken')
 * and sends it as a Bearer header, socket auth and ?token= on media links. JOE13 hands out
 * that token from the dashboard session (GET /api/v1/joe13/session), in So7baFit's format:
 * signed with JWT_SECRET, user id in id/sub. It names its session (sid) and stops working with it.
 */
const TOKEN_HOURS = 12;

export function issueToken(jwtService, { user, tokenHash, expiresAt: sessionExpiresAt }) {
	const ttl = Math.max(60, Math.min(TOKEN_HOURS * 3600, Math.floor((sessionExpiresAt - Date.now()) / 1000)));
	return jwtService.sign(
		{ id: user.id, sub: user.id, role: user.role, tenantId: user.tenantId ?? null, sid: tokenHash },
		{ secret: process.env.JWT_SECRET, expiresIn: ttl },
	);
}

/** The fields So7baFit stored in localStorage 'user' and the chat screen reads. */
export function publicUser(user) {
	return {
		id: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
		status: user.status,
		adminId: user.adminId ?? null,
		tenantId: user.tenantId ?? null,
		phone: user.phone ?? null,
	};
}

async function sessionFromToken(dataSource, userRepo, jwtService, token) {
	let payload;
	try {
		payload = jwtService.verify(token, { secret: process.env.JWT_SECRET });
	} catch {
		return null;
	}
	if (!payload?.sid) return null;
	const found = await openSession(dataSource, userRepo, String(payload.sid));
	return found && found.user.id === String(payload.id || payload.sub || '') ? found : null;
}

/** So7baFit's JwtStrategy.validate, for Bearer tokens; otherwise the session cookie. */
export async function authenticateRequest(dataSource, userRepo, jwtService, headers) {
	const header = String(headers?.authorization || '');
	const bearer = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
	const found =
		(bearer && (await sessionFromToken(dataSource, userRepo, jwtService, bearer))) ||
		// A stale token falls back to the cookie, so a still-signed-in person is not thrown out.
		(await sessionFromCookies(dataSource, userRepo, headers?.cookie));
	return found?.user || null;
}

/** The same for a live connection: the cookie, or the token the screen sends with it. */
export async function authenticateSocket(dataSource, userRepo, jwtService, handshake) {
	const token = String(handshake?.auth?.token || '');
	return (
		(await sessionFromCookies(dataSource, userRepo, handshake?.headers?.cookie)) ||
		(token ? sessionFromToken(dataSource, userRepo, jwtService, token) : null)
	);
}
