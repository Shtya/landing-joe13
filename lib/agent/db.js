import { pool } from '@/lib/db';
import { SCHEMA } from './schema.mjs';

const g = globalThis;

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // two processes starting together must not race on CREATE TABLE
    await client.query('SELECT pg_advisory_xact_lock(130013)');
    await client.query(SCHEMA);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export function ready() {
  // compared by content, so a changed schema is applied without a restart
  if (!g.__joe13Schema || g.__joe13SchemaSql !== SCHEMA) {
    g.__joe13SchemaSql = SCHEMA;
    g.__joe13Schema = migrate().catch((err) => {
      g.__joe13Schema = null; // try again on the next request
      throw err;
    });
  }
  return g.__joe13Schema;
}

export async function q(text, params) {
  await ready();
  return (await pool.query(text, params)).rows;
}

export const one = async (text, params) => (await q(text, params))[0] || null;

/** Run fn inside a transaction; fn gets a query function bound to it. */
export async function tx(fn) {
  await ready();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(async (text, params) => (await client.query(text, params)).rows);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Run fn only if no other process holds the lock; returns null when one does. */
export async function withLock(key, fn) {
  await ready();
  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT pg_try_advisory_lock($1) AS ok', [key]);
    if (!rows[0].ok) return null;
    try {
      return await fn();
    } finally {
      await client.query('SELECT pg_advisory_unlock($1)', [key]);
    }
  } finally {
    client.release();
  }
}
