// What the WhatsApp code needs from JOE13's own tables, created before TypeORM starts.
// dash_users is JOE13's (see lib/agent/schema.mjs). So7baFit's users had role, status, adminId
// and tenantId; they are added here as extra columns, without touching the existing ones.
import pg from 'pg';
import { connection } from './database.js';

/** Every JOE13 dashboard user belongs to one company, so staff can be given access to shared numbers. */
export const JOE13_TENANT_ID = '00000000-0000-4000-8000-000000000013';

const SQL = `
CREATE TABLE IF NOT EXISTS dash_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS dash_sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES dash_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin';
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS coach_id uuid;
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS admin_id uuid;
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS tenant_id uuid DEFAULT '${JOE13_TENANT_ID}';
UPDATE dash_users SET tenant_id = '${JOE13_TENANT_ID}' WHERE tenant_id IS NULL;
`;

// The dashboard makes the same tables. On an empty database both can start at once, and
// PostgreSQL then refuses one of them even with IF NOT EXISTS; trying again finds the tables.
const MADE_BY_ANOTHER = new Set(['23505', '42P07', '42701']);

export async function prepareJoe13Tables() {
	for (let left = 3; ; left--) {
		try {
			return await makeTables();
		} catch (error) {
			if (!left || !MADE_BY_ANOTHER.has(error?.code)) throw error;
			await new Promise(resolve => setTimeout(resolve, 200));
		}
	}
}

async function makeTables() {
	const { url, ssl } = connection();
	const client = new pg.Client({ connectionString: url, ssl });
	await client.connect();
	try {
		await client.query('BEGIN');
		await client.query('SELECT pg_advisory_xact_lock(130014)');
		await client.query(SQL);
		await client.query('COMMIT');
	} catch (error) {
		await client.query('ROLLBACK').catch(() => undefined);
		throw error;
	} finally {
		await client.end();
	}
}
