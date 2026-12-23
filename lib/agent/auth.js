import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { one, q } from './db';
import { checkPassword, hashPassword } from './password.mjs';

const COOKIE = 'j13_dash';
const DAYS = 7;
const sha = (value) => createHash('sha256').update(value).digest('hex');

// Failed sign-ins per e-mail and per address: 8 tries, then wait 15 minutes.
const failures = new Map();
const WINDOW = 15 * 60 * 1000;
const blocked = (key) => {
  const f = failures.get(key);
  if (f && Date.now() - f.since > WINDOW) failures.delete(key);
  return (failures.get(key)?.count || 0) >= 8;
};
const fail = (key) => {
  const f = failures.get(key) || { count: 0, since: Date.now() };
  f.count += 1;
  failures.set(key, f);
};

// Compared against when the e-mail is unknown, so both cases take equally long.
let decoy;

export async function signIn(email, password, ip) {
  const keys = [`e:${email}`, `i:${ip}`];
  if (keys.some(blocked)) return { error: 'too_many' };
  const user = await one('SELECT id, password_hash, status FROM dash_users WHERE email = $1', [email]);
  decoy ||= await hashPassword(randomBytes(12).toString('hex'));
  const ok = await checkPassword(password, user?.password_hash || decoy);
  if (!user || !ok) {
    keys.forEach(fail);
    return { error: 'invalid' };
  }
  keys.forEach((key) => failures.delete(key));
  if (user.status === 'suspended') return { error: 'suspended' }; // said only to someone who knows the password
  const token = randomBytes(32).toString('base64url');
  await q('DELETE FROM dash_sessions WHERE expires_at < now()');
  await q(`INSERT INTO dash_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '${DAYS} days')`, [sha(token), user.id]);
  await q('UPDATE dash_users SET last_login_at = now() WHERE id = $1', [user.id]);
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.DASHBOARD_INSECURE_COOKIE !== '1',
    path: '/',
    maxAge: DAYS * 86400,
  });
  return { ok: true };
}

export async function signOut() {
  const token = cookies().get(COOKIE)?.value;
  if (token) await q('DELETE FROM dash_sessions WHERE token_hash = $1', [sha(token)]);
  cookies().delete(COOKIE);
}

/** Which session row this browser uses. */
export const sessionHash = () => {
  const token = cookies().get(COOKIE)?.value;
  return token ? sha(token) : null;
};

export async function currentUser() {
  const hash = sessionHash();
  if (!hash) return null;
  return one(
    `SELECT u.id, u.name, u.email, u.role, u.admin_id FROM dash_sessions s JOIN dash_users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND u.status <> 'suspended'`,
    [hash],
  );
}

/** Constant-time comparison for shared secrets of any length. */
export const sameSecret = (a, b) => Boolean(a && b) && timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
