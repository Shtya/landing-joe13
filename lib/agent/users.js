import { joinTeam, leaveTeam, teamCounts } from '../whatsapp/joe13/team.js';
import { q, tx } from './db';
import { hashPassword } from './password.mjs';
import { ADMIN, EMPLOYEE, SUPER } from './roles';

/*
 * Dashboard accounts. The super admin sees and changes everyone. An admin sees
 * and changes only the employees under them. `me` is always the signed-in person.
 */
export class UserError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

const FIELDS = 'id, name, email, role, status, admin_id, created_at, last_login_at';

export async function listUsers(me) {
  const [users, counts] = await Promise.all([
    q(`SELECT ${FIELDS} FROM dash_users WHERE $1 OR admin_id = $2 ORDER BY created_at`, [me.role === SUPER, me.id]),
    teamCounts(q),
  ]);
  return users.map((u) => ({ ...u, numbers: 0, chats: 0, ...counts.get(u.id) }));
}

/** One change at a time, so two people cannot, say, suspend each other's last super admin. */
const change = (fn) =>
  tx(async (run) => {
    await run('SELECT pg_advisory_xact_lock(130015)', []);
    return fn(run);
  }).catch((err) => {
    if (err.code === '23505') throw new UserError(409, 'email_taken');
    throw err;
  });

async function target(run, me, id) {
  const [user] = await run(`SELECT ${FIELDS} FROM dash_users WHERE id = $1 AND ($2 OR (admin_id = $3 AND role = $4))`, [id, me.role === SUPER, me.id, EMPLOYEE]);
  if (!user) throw new UserError(404, 'not_found');
  return user;
}

async function checkManager(run, adminId, userId) {
  const [manager] = await run('SELECT id FROM dash_users WHERE id = $1 AND role = ANY($2) AND id IS DISTINCT FROM $3', [adminId, [ADMIN, SUPER], userId]);
  if (!manager) throw new UserError(422, 'no_manager');
}

async function keepOneSuper(run, id) {
  const [other] = await run(`SELECT 1 FROM dash_users WHERE role = $1 AND status <> 'suspended' AND id <> $2`, [SUPER, id]);
  if (!other) throw new UserError(409, 'last_super');
}

/** The WhatsApp screen keeps a live line and a short memory of who may see what: refresh both. */
const refreshWhatsApp = (id) => globalThis.__joe13WhatsApp?.then((wa) => wa.userChanged(id)).catch(() => {});

export async function createUser(me, input) {
  const role = me.role === SUPER ? input.role : EMPLOYEE;
  const adminId = role !== EMPLOYEE ? null : me.role === SUPER ? input.adminId : me.id;
  const hash = await hashPassword(input.password);
  return change(async (run) => {
    if (role === EMPLOYEE) await checkManager(run, adminId, null);
    const [user] = await run('INSERT INTO dash_users (name, email, password_hash, role, admin_id) VALUES ($1, $2, $3, $4, $5) RETURNING id', [input.name, input.email, hash, role, adminId]);
    if (role === EMPLOYEE) await joinTeam(run, user.id, adminId);
    return user;
  });
}

export async function updateUser(me, id, input) {
  await change(async (run) => {
    const user = await target(run, me, id);
    // An admin edits names and emails; roles and teams are the super admin's.
    const role = me.role === SUPER ? input.role : user.role;
    const adminId = role !== EMPLOYEE ? null : me.role === SUPER ? input.adminId : user.admin_id;
    if (role !== user.role) {
      if (id === me.id) throw new UserError(409, 'yourself');
      if (user.role === SUPER) await keepOneSuper(run, id);
    }
    if (role === EMPLOYEE) {
      await checkManager(run, adminId, id);
      if (user.role !== EMPLOYEE) {
        const [{ team }] = await run('SELECT count(*)::int AS team FROM dash_users WHERE admin_id = $1', [id]);
        if (team) throw new UserError(409, 'has_team');
        if ((await teamCounts(run)).get(id)?.numbers) throw new UserError(409, 'has_numbers');
      }
    }
    await run('UPDATE dash_users SET name = $2, email = $3, role = $4, admin_id = $5 WHERE id = $1', [id, input.name, input.email, role, adminId]);
    if (role !== user.role || adminId !== user.admin_id) {
      await leaveTeam(run, id, me.id);
      if (role === EMPLOYEE) await joinTeam(run, id, adminId);
    }
  });
  refreshWhatsApp(id);
}

export async function setStatus(me, id, status) {
  await change(async (run) => {
    const user = await target(run, me, id);
    if (status === 'suspended') {
      if (id === me.id) throw new UserError(409, 'yourself');
      if (user.role === SUPER) await keepOneSuper(run, id);
      await run('DELETE FROM dash_sessions WHERE user_id = $1', [id]);
    }
    await run('UPDATE dash_users SET status = $2 WHERE id = $1', [id, status]);
  });
  refreshWhatsApp(id);
}

/** A new password signs the account out everywhere, except the browser that changed its own. */
export async function resetPassword(me, id, password, keepSession) {
  const hash = await hashPassword(password);
  await change(async (run) => {
    await target(run, me, id);
    await run('UPDATE dash_users SET password_hash = $2 WHERE id = $1', [id, hash]);
    await run('DELETE FROM dash_sessions WHERE user_id = $1 AND token_hash IS DISTINCT FROM $2', [id, id === me.id ? keepSession : null]);
  });
  refreshWhatsApp(id);
}
