/*
 * Create a dashboard account, or give an existing one a new password:
 *   npm run dashboard:user
 *   npm run dashboard:user -- <email> <name> <password> [super_admin | admin]
 * Without a role a new account is an admin and an existing one keeps its role.
 * Employees are added on the dashboard's Users page.
 */
import './env.mjs';
import { createInterface } from 'node:readline';
import pg from 'pg';
import { pgConfig } from '../lib/pgConfig.mjs';
import { hashPassword } from '../lib/agent/password.mjs';
import { SCHEMA } from '../lib/agent/schema.mjs';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Add it to .env.local first.');
  process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
const ask = async (label, hidden) => {
  process.stdout.write(label);
  const write = rl._writeToOutput;
  if (hidden) rl._writeToOutput = () => {};
  const { value = '' } = await lines.next();
  rl._writeToOutput = write;
  if (hidden) process.stdout.write('\n');
  return value.trim();
};

const [argEmail, argName, argPassword, role] = process.argv.slice(2);
const email = (argEmail || (await ask('Email: '))).toLowerCase();
const name = argName || (await ask('Name: '));
const password = argPassword || (await ask('Password (6+ characters, not shown): ', true));
rl.close();

if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 6 || (role && !['super_admin', 'admin'].includes(role))) {
  console.error(`Needs a valid email, a name, a password of at least 6 characters, and a role that is super_admin or admin.`);
  process.exit(1);
}

const db = new pg.Client(pgConfig());
await db.connect();
await db.query(SCHEMA);
const { rows } = await db.query(
  `INSERT INTO dash_users (email, name, password_hash, role) VALUES ($1, $2, $3, COALESCE($4, 'admin'))
   ON CONFLICT (email) DO UPDATE SET name = $2, password_hash = $3, status = 'active', role = COALESCE($4, dash_users.role),
     admin_id = CASE WHEN $4 IS NULL THEN dash_users.admin_id END RETURNING id`,
  [email, name, await hashPassword(password), role || null],
);
await db.query('DELETE FROM dash_sessions WHERE user_id = $1', [rows[0].id]); // sign out old sessions
await db.end();
if (password.length < 10) console.warn('Warning: this password is easy to guess. Change it before the site is public.');
console.log(`Done. Sign in at /ar/dashboard as ${email}`);
