// JOE13 stores dashboard passwords as scrypt "salt:key" (lib/agent/password.mjs), not bcrypt.
// The page-lock "forgot password" check uses this instead of bcrypt.compare.
import { scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const derive = promisify(scrypt);

export async function checkDashboardPassword(password, stored) {
	const [salt, key] = String(stored || '').split(':').map(part => Buffer.from(part, 'hex'));
	if (!salt?.length || !key?.length) return false;
	const derived = await derive(String(password || ''), salt, key.length);
	return derived.length === key.length && timingSafeEqual(derived, key);
}
