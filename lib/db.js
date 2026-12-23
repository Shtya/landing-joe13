import { Pool } from 'pg';
import { pgConfig } from './pgConfig.mjs';

// One pool per server process. Kept on globalThis because Next evaluates this
// module once per route bundle (and again on every hot reload in dev). A new
// address in the env file replaces it.
const g = globalThis;
const config = pgConfig();

if (!g.__joe13Pool || g.__joe13PoolUrl !== config.connectionString) {
  g.__joe13Pool?.end().catch(() => {});
  g.__joe13PoolUrl = config.connectionString;
  g.__joe13Schema = null; // lib/agent/db.js: check the tables again
  g.__joe13Pool = new Pool({
    ...config,
    max: 5, // the hosted database shares its connections with other projects
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
  // An idle connection dropped by the server must not crash the process.
  g.__joe13Pool.on('error', (err) => console.error('[db] idle client error:', err.message));
}

export const pool = g.__joe13Pool;
