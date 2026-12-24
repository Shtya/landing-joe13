import { NextResponse } from 'next/server';
import { z } from 'zod';
import { currentUser, sameSecret, sessionHash, signIn, signOut } from '@/lib/agent/auth';
import { one, q, tx } from '@/lib/agent/db';
import * as eleven from '@/lib/agent/elevenlabs';
import { insideCallingHours, placeTestCall, receiveWebhook, tick } from '@/lib/agent/engine';
import { allOutcomes, answeredOutcomes, isSuccess } from '@/lib/agent/outcomes';
import { localPhone, saudiMobile } from '@/lib/agent/phone';
import { ROLES, SUPER, canManage } from '@/lib/agent/roles';
import { MAX_SECS, isReachable, readRecording, recordingPath, saveRecording, siteIsPublic, wavSeconds } from '@/lib/agent/recording';
import { agentConfig, callVariables } from '@/lib/agent/script';
import { loadAgent, markSynced, missingForLive, saveSettings, settingsSchema } from '@/lib/agent/settings';
import * as twilio from '@/lib/agent/twilio';
import { TYPES, typeOf } from '@/lib/agent/types';
import { UserError, createUser, listUsers, resetPassword, setStatus, updateUser } from '@/lib/agent/users';
import { callsExport, callsOverview, callsPeople } from '@/lib/reports/calls';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/*
 * One API for the dashboard. Each entry: [method, path pattern, access, handler].
 * An agent's own data sits under agents/<id>/; campaigns and calls have unique
 * ids and lead back to their agent. access: 'user' needs a signed-in admin or super
 * admin, 'signed-in' takes employees too, 'open' checks its own secret.
 * All SQL values are parameters; ids are validated as UUIDs by the router.
 */
const PAGE = 50;
let workerSeen = 0; // when scripts/agent-worker.mjs last called
const uuid = '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})';

class HttpError extends Error {
  constructor(status, code, detail) {
    super(code);
    this.status = status;
    this.detail = detail;
  }
}
const notFound = () => new HttpError(404, 'not_found');

const agentOr404 = async (id) => {
  const agent = await loadAgent(id);
  if (!agent) throw notFound();
  return agent;
};
const campaignOr404 = async (id) => {
  const campaign = await one('SELECT * FROM agent_campaigns WHERE id = $1', [id]);
  if (!campaign) throw notFound();
  return { campaign, agent: await agentOr404(campaign.agent_id) };
};

const bearer = (req) => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
const clientIp = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';

const optional = (max) => z.preprocess((v) => (v == null ? '' : String(v).trim().slice(0, max)), z.string());
const password = z.string().min(8).max(200);
const userSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
  role: z.enum(ROLES).optional(),
  adminId: z.string().uuid().nullish(),
});
const agentName = z.string().trim().min(2).max(60);
const campaignSchema = z.object({
  name: z.string().trim().min(2).max(120),
  mode: z.enum(['test', 'live']),
  contacts: z.array(z.object({ phone: z.string().max(40), name: optional(80), fields: z.record(optional(80)).default({}) })).min(1).max(20000),
});

const COUNTS = `
  count(*)::int AS total,
  count(*) FILTER (WHERE ct.outcome = ANY($1) AND ct.attempts > 0)::int AS answered,
  count(*) FILTER (WHERE ct.outcome = ANY($2))::int AS agreed,
  count(*) FILTER (WHERE ct.goal_at IS NOT NULL)::int AS confirmed,
  count(*) FILTER (WHERE ct.status <> 'done')::int AS remaining`;
const countArgs = (type) => {
  const answered = Object.keys(answeredOutcomes(type));
  return [answered, answered.filter((outcome) => isSuccess(type, outcome))];
};

/** Throws unless this agent can ring real people right now. */
async function assertReady(agent) {
  const missing = missingForLive(agent);
  if (missing.length) throw new HttpError(409, 'not_ready', missing);
  // otherwise every customer would pick up to silence
  if (agent.settings.delivery === 'message' && !(await isReachable(agent))) throw new HttpError(409, 'recording_unreachable');
}

// The call line shows at most this many people.
const TRACE = 72;
/** An agent's latest finished calls, oldest first, real and test apart. */
const recentCalls = (id) =>
  q(
    `SELECT mode, outcome FROM (SELECT mode, outcome, started_at, row_number() OVER (PARTITION BY mode ORDER BY started_at DESC) AS n
     FROM agent_calls WHERE agent_id = $1 AND status = 'done') k WHERE n <= ${TRACE} ORDER BY started_at`,
    [id],
  );

const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // spreadsheets would run it as a formula
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const phoneList = z.object({ phones: z.array(z.string().max(40)).min(1).max(20000) });
const readPhones = (body) => [...new Set(phoneList.parse(body).phones.map(saudiMobile).filter(Boolean))];

/** The goal is reached for these customers: close them so nobody calls again. */
const confirmGoal = async (where, id, phones) =>
  (
    await q(
      `UPDATE agent_contacts ct SET goal_at = COALESCE(goal_at, now()), status = CASE WHEN ct.status = 'pending' THEN 'done' ELSE ct.status END
       FROM agent_campaigns c WHERE c.id = ct.campaign_id AND ct.phone = ANY($2) AND ${where} RETURNING ct.id`,
      [id, phones],
    )
  ).length;

const routes = [
  // ------------------------------------------------------------- access
  ['POST', 'login', 'open', async ({ req, body }) => {
    const { email, password } = z.object({ email: z.string().trim().toLowerCase().max(200), password: z.string().min(1).max(200) }).parse(body);
    const result = await signIn(email, password, clientIp(req));
    if (result.error) throw new HttpError({ too_many: 429, suspended: 403 }[result.error] || 401, result.error);
    return result;
  }],
  ['POST', 'logout', 'signed-in', async () => (await signOut(), { ok: true })],

  // -------------------------------------------------------------- users
  // The super admin manages everyone, an admin the employees under them (lib/agent/users.js).
  ['GET', 'users', 'user', async ({ user }) => ({ me: user.id, users: await listUsers(user) })],
  ['POST', 'users', 'user', async ({ user, body }) => createUser(user, userSchema.extend({ password, role: user.role === SUPER ? z.enum(ROLES) : z.any() }).parse(body))],
  ['PUT', `users/${uuid}`, 'user', async ({ user, params: [id], body }) => {
    await updateUser(user, id, userSchema.extend({ role: user.role === SUPER ? z.enum(ROLES) : z.any() }).parse(body));
    return { ok: true };
  }],
  ['PUT', `users/${uuid}/status`, 'user', async ({ user, params: [id], body }) => {
    await setStatus(user, id, z.object({ status: z.enum(['active', 'suspended']) }).parse(body).status);
    return { ok: true };
  }],
  ['PUT', `users/${uuid}/password`, 'user', async ({ user, params: [id], body }) => {
    await resetPassword(user, id, z.object({ password }).parse(body).password, sessionHash());
    return { ok: true };
  }],

  // ------------------------------------------------- calls from machines
  ['POST', 'tick', 'open', async ({ req }) => {
    if (sameSecret(bearer(req), process.env.CRON_SECRET)) workerSeen = Date.now();
    else if (!(await currentUser())) throw new HttpError(401, 'unauthorized');
    return (await tick()) || { skipped: true };
  }],
  ['POST', 'webhook', 'open', async ({ req, raw, body }) => {
    if (!eleven.verifyWebhook(raw, req.headers.get('elevenlabs-signature'), process.env.ELEVENLABS_WEBHOOK_SECRET)) throw new HttpError(401, 'bad_signature');
    await receiveWebhook(body);
    return { ok: true };
  }],
  // The client's own system reports customers who reached the agent's goal.
  ['POST', `agents/${uuid}/confirmed`, 'open', async ({ req, params: [id], body }) => {
    if (!sameSecret(bearer(req), process.env.RECHARGE_API_KEY)) throw new HttpError(401, 'unauthorized');
    const agent = await agentOr404(id);
    return { updated: await confirmGoal("c.agent_id = $1 AND c.mode = 'live'", agent.id, readPhones(body)) };
  }],

  // ------------------------------------------------------------- agents
  ['GET', 'agents', 'user', async () => {
    const rows = await q(`SELECT a.id, k.* FROM agents a CROSS JOIN LATERAL (
        SELECT count(DISTINCT c.id) FILTER (WHERE c.status = 'running')::int AS running, count(ct.id) FILTER (WHERE c.mode = 'live')::int AS customers,
          count(ct.goal_at) FILTER (WHERE c.mode = 'live')::int AS confirmed
        FROM agent_campaigns c LEFT JOIN agent_contacts ct ON ct.campaign_id = c.id WHERE c.agent_id = a.id) k ORDER BY a.created_at`);
    const agents = await Promise.all(
      rows.map(async (row) => {
        const [agent, recent] = await Promise.all([loadAgent(row.id), recentCalls(row.id)]);
        return agent && { ...row, recent, name: agent.name, type: agent.type.id, company: agent.settings.company, ready: !missingForLive(agent).length };
      }),
    );
    return { agents: agents.filter(Boolean) };
  }],
  ['POST', 'agents', 'user', async ({ body }) => {
    const input = z.object({ name: agentName, type: z.enum(TYPES.map((type) => type.id)) }).parse(body);
    return one('INSERT INTO agents (name, type) VALUES ($1, $2) RETURNING id', [input.name, typeOf(input.type).id]);
  }],
  ['DELETE', `agents/${uuid}`, 'user', async ({ params: [id] }) => {
    const gone = await one(
      `DELETE FROM agents a WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM agent_campaigns WHERE agent_id = a.id AND status = 'running')
       AND NOT EXISTS (SELECT 1 FROM agent_calls WHERE agent_id = a.id AND status = 'active') RETURNING id`,
      [id],
    );
    if (!gone) throw new HttpError(409, 'still_running');
    return { ok: true };
  }],

  // ---------------------------------------------------------- campaigns
  ['GET', `agents/${uuid}/overview`, 'user', async ({ params: [id] }) => {
    const agent = await agentOr404(id);
    const args = countArgs(agent.type);
    const [live, test, campaigns, outcomes, recent] = await Promise.all([
      ...['live', 'test'].map((mode) => one(`SELECT ${COUNTS} FROM agent_contacts ct JOIN agent_campaigns c ON c.id = ct.campaign_id WHERE c.agent_id = $3 AND c.mode = $4`, [...args, id, mode])),
      q(`SELECT c.*, k.* FROM agent_campaigns c CROSS JOIN LATERAL (SELECT ${COUNTS} FROM agent_contacts ct WHERE ct.campaign_id = c.id) k WHERE c.agent_id = $3 ORDER BY c.created_at DESC`, [...args, id]),
      q(
        `SELECT c.mode, ct.outcome, count(*)::int AS n FROM agent_contacts ct JOIN agent_campaigns c ON c.id = ct.campaign_id
         WHERE c.agent_id = $1 AND ct.outcome IS NOT NULL AND ct.attempts > 0 GROUP BY 1, 2 ORDER BY n DESC`,
        [id],
      ),
      recentCalls(id),
    ]);
    return { totals: { live, test }, campaigns, outcomes, recent, missing: missingForLive(agent) };
  }],
  ['POST', `agents/${uuid}/campaigns`, 'user', async ({ params: [agentId], body, user }) => {
    const { type } = await agentOr404(agentId);
    const input = campaignSchema.parse(body);
    const seen = new Map();
    let invalid = 0;
    let repeated = 0;
    for (const contact of input.contacts) {
      const phone = saudiMobile(contact.phone);
      if (!phone) invalid += 1;
      else if (seen.has(phone)) repeated += 1;
      else seen.set(phone, { phone, name: contact.name, fields: Object.fromEntries(type.contactFields.map(({ key }) => [key, contact.fields[key]]).filter(([, value]) => value)) });
    }
    const list = [...seen.values()];
    if (!list.length) throw new HttpError(422, 'no_valid_numbers');
    const id = await tx(async (run) => {
      const [campaign] = await run('INSERT INTO agent_campaigns (agent_id, name, mode, created_by) VALUES ($1, $2, $3, $4) RETURNING id', [agentId, input.name, input.mode, user.id]);
      await run(
        'INSERT INTO agent_contacts (campaign_id, phone, name, fields) SELECT $1, * FROM unnest($2::text[], $3::text[], $4::jsonb[])',
        [campaign.id, list.map((c) => c.phone), list.map((c) => c.name || null), list.map((c) => JSON.stringify(c.fields))],
      );
      return campaign.id;
    });
    return { id, added: list.length, invalid, repeated };
  }],
  ['GET', `campaigns/${uuid}`, 'user', async ({ params: [id], url }) => {
    const { campaign, agent } = await campaignOr404(id);
    const outcome = url.searchParams.get('outcome') || null;
    const search = (url.searchParams.get('q') || '').trim() || null;
    const page = Math.max(0, Number(url.searchParams.get('page')) || 0);
    const phonePart = search && search.replace(/\D/g, '').replace(/^(00)?966|^0/, '');
    const where = `campaign_id = $1 AND ($2::text IS NULL OR ($2 = 'waiting' AND status <> 'done') OR ($2 = 'confirmed' AND goal_at IS NOT NULL) OR outcome = $2)
      AND ($3::text IS NULL OR name ILIKE '%' || $3 || '%' OR ($4 <> '' AND phone LIKE '%' || $4 || '%'))`;
    const args = [id, outcome, search, phonePart || ''];
    const [counts, outcomes, contacts, found, trace] = await Promise.all([
      one(`SELECT ${COUNTS} FROM agent_contacts ct WHERE ct.campaign_id = $3`, [...countArgs(agent.type), id]),
      q('SELECT outcome, count(*)::int AS n FROM agent_contacts WHERE campaign_id = $1 AND outcome IS NOT NULL AND attempts > 0 GROUP BY 1 ORDER BY n DESC', [id]),
      q(
        `SELECT ct.*, k.id AS call_id, k.note FROM agent_contacts ct
         LEFT JOIN LATERAL (SELECT id, note FROM agent_calls WHERE contact_id = ct.id AND status = 'done' ORDER BY started_at DESC LIMIT 1) k ON true
         WHERE ct.id IN (SELECT id FROM agent_contacts WHERE ${where} ORDER BY attempts = 0, created_at, phone LIMIT ${PAGE} OFFSET ${page * PAGE})
         ORDER BY ct.attempts = 0, ct.created_at, ct.phone`,
        args,
      ),
      one(`SELECT count(*)::int AS n FROM agent_contacts WHERE ${where}`, args),
      // every customer when they fit on the line, an even sample when they don't
      q(
        `SELECT status, outcome, attempts, goal_at IS NOT NULL AS confirmed FROM (
           SELECT *, row_number() OVER (ORDER BY attempts = 0, created_at, phone) AS n, count(*) OVER () AS total FROM agent_contacts WHERE campaign_id = $1) x
         WHERE (n - 1) % GREATEST(1, ceil(total / ${TRACE}.0)::int) = 0 ORDER BY n`,
        [id],
      ),
    ]);
    return { campaign, counts, trace, traceStep: Math.max(1, Math.ceil(counts.total / TRACE)), outcomes, contacts, found: found.n, pageSize: PAGE, missing: missingForLive(agent), openNow: insideCallingHours(agent.settings), hours: agent.settings };
  }],
  ['PATCH', `campaigns/${uuid}`, 'user', async ({ params: [id], body }) => {
    const { action } = z.object({ action: z.enum(['start', 'pause']) }).parse(body);
    const { campaign, agent } = await campaignOr404(id);
    if (action === 'pause') {
      await q(`UPDATE agent_campaigns SET status = 'paused' WHERE id = $1 AND status = 'running'`, [id]);
      return { ok: true };
    }
    if (campaign.status === 'done') throw new HttpError(409, 'finished');
    if (campaign.mode === 'live') await assertReady(agent);
    await q(`UPDATE agent_campaigns SET status = 'running', last_error = NULL WHERE id = $1`, [id]);
    return { ok: true };
  }],
  ['DELETE', `campaigns/${uuid}`, 'user', async ({ params: [id] }) => {
    const gone = await one(
      `DELETE FROM agent_campaigns c WHERE id = $1 AND status <> 'running'
       AND NOT EXISTS (SELECT 1 FROM agent_calls WHERE campaign_id = c.id AND status = 'active') RETURNING id`,
      [id],
    );
    if (!gone) throw new HttpError(409, 'still_running');
    return { ok: true };
  }],
  ['POST', `campaigns/${uuid}/confirmed`, 'user', async ({ params: [id], body }) => ({ updated: await confirmGoal('c.id = $1', id, readPhones(body)) })],
  ['GET', `campaigns/${uuid}/export`, 'user', async ({ params: [id], url }) => {
    const { type } = (await campaignOr404(id)).agent;
    const outcomes = allOutcomes(type);
    const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
    const rows = await q(
      `SELECT ct.*, k.note, k.summary, k.started_at FROM agent_contacts ct
       LEFT JOIN LATERAL (SELECT note, summary, started_at FROM agent_calls WHERE contact_id = ct.id ORDER BY started_at DESC LIMIT 1) k ON true
       WHERE campaign_id = $1 ORDER BY ct.created_at, ct.phone`,
      [id],
    );
    const time = (d) => (d ? new Date(d.getTime() + 3 * 3600000).toISOString().slice(0, 16).replace('T', ' ') : '');
    const head = lang === 'ar' ? ['الجوال', 'الاسم', 'النتيجة', 'ملاحظة', 'ملخص', 'المحاولات', 'آخر اتصال'] : ['Phone', 'Name', 'Outcome', 'Note', 'Summary', 'Attempts', 'Last call'];
    head.push(type.goal.label[lang], ...type.contactFields.map((f) => f.label[lang]));
    const lines = rows.map((r) => [
      localPhone(r.phone), r.name, outcomes[r.outcome]?.[lang], r.note, r.summary, r.attempts, time(r.started_at),
      time(r.goal_at), ...type.contactFields.map((f) => r.fields[f.key]),
    ]);
    // the BOM makes Excel read Arabic correctly
    return new Response(`\ufeff${[head, ...lines].map((line) => line.map(csvCell).join(',')).join('\r\n')}`, {
      headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="campaign-${id.slice(0, 8)}.csv"` },
    });
  }],

  // -------------------------------------------------------------- calls
  ['GET', `agents/${uuid}/calls`, 'user', async ({ params: [agentId], url }) => {
    const outcome = url.searchParams.get('outcome') || null;
    const page = Math.max(0, Number(url.searchParams.get('page')) || 0);
    const where = `k.agent_id = $2 AND ($1::text IS NULL OR ($1 = 'active' AND k.status = 'active') OR k.outcome = $1)`;
    const [calls, found] = await Promise.all([
      q(
        `SELECT k.id, k.phone, k.mode, k.status, k.outcome, k.note, k.error, k.duration_secs, k.started_at, ct.name, c.name AS campaign, c.id AS campaign_id
         FROM agent_calls k LEFT JOIN agent_contacts ct ON ct.id = k.contact_id LEFT JOIN agent_campaigns c ON c.id = k.campaign_id
         WHERE ${where} ORDER BY k.started_at DESC LIMIT ${PAGE} OFFSET ${page * PAGE}`,
        [outcome, agentId],
      ),
      one(`SELECT count(*)::int AS n FROM agent_calls k WHERE ${where}`, [outcome, agentId]),
    ]);
    return { calls, found: found.n, pageSize: PAGE };
  }],
  ['GET', 'reports/calls', 'user', ({ url }) => callsOverview(q, url)],
  ['GET', 'reports/calls/people', 'user', ({ url }) => callsPeople(q, url)],
  ['GET', 'reports/calls/export', 'user', ({ url }) => callsExport(q, url)],
  ['GET', `calls/${uuid}`, 'user', async ({ params: [id] }) => {
    const call = await one(
      `SELECT k.*, ct.name, c.name AS campaign FROM agent_calls k LEFT JOIN agent_contacts ct ON ct.id = k.contact_id
       LEFT JOIN agent_campaigns c ON c.id = k.campaign_id WHERE k.id = $1`,
      [id],
    );
    if (!call) throw notFound();
    return { call };
  }],
  ['GET', `calls/${uuid}/audio`, 'user', async ({ params: [id] }) => {
    const call = await one('SELECT conversation_id FROM agent_calls WHERE id = $1 AND has_audio', [id]);
    if (!call) throw notFound();
    const audio = await eleven.getAudio(call.conversation_id);
    return new Response(audio.body, { headers: { 'content-type': audio.headers.get('content-type') || 'audio/mpeg', 'cache-control': 'private, no-store' } });
  }],

  // ------------------------------------------------- recorded message
  // Open, because the phone service plays it from here.
  ['GET', `agents/${uuid}/message\\.wav`, 'open', async ({ params: [id] }) => {
    const file = await readRecording(id);
    if (!file) throw notFound();
    return new Response(file, { headers: { 'content-type': 'audio/wav', 'content-length': String(file.length), 'cache-control': 'public, max-age=3600' } });
  }],
  ['PUT', `agents/${uuid}/recording`, 'user', async ({ params: [id], body }) => {
    await agentOr404(id);
    const file = Buffer.from(z.object({ data: z.string() }).parse(body).data, 'base64');
    const secs = wavSeconds(file);
    if (secs === null || secs < 1) throw new HttpError(422, 'bad_recording');
    if (secs > MAX_SECS) throw new HttpError(422, 'long_recording');
    await saveRecording(id, file, secs);
    return { secs };
  }],
  ['GET', 'caller-ids', 'user', async () => ({ numbers: await twilio.listCallerIds() })],

  // ----------------------------------------------------- agent and setup
  ['GET', `agents/${uuid}/settings`, 'user', async ({ params: [id] }) => {
    const agent = await agentOr404(id);
    return {
      name: agent.name,
      settings: agent.settings,
      synced: agent.synced,
      recording: agent.recording && { secs: agent.recording.secs, src: recordingPath(id, agent.recording.version) },
      missing: missingForLive(agent),
      keys: {
        elevenlabs: eleven.configured(),
        twilio: twilio.configured(),
        publicSite: siteIsPublic,
        webhook: Boolean(process.env.ELEVENLABS_WEBHOOK_SECRET),
        worker: Date.now() - workerSeen < 60000,
        feed: Boolean(process.env.RECHARGE_API_KEY),
      },
      publicUrl: SITE_URL,
      preview: callVariables(agent.type, agent.settings, { name: 'أبو فهد' }).opening,
    };
  }],
  ['PUT', `agents/${uuid}/settings`, 'user', async ({ params: [id], body }) => {
    const { type } = await agentOr404(id);
    await saveSettings(id, agentName.parse(body?.name), settingsSchema(type).parse(body?.settings));
    return { ok: true };
  }],
  ['POST', `agents/${uuid}/sync`, 'user', async ({ params: [id] }) => {
    const agent = await agentOr404(id);
    if (!agent.settings.voiceId) throw new HttpError(409, 'not_ready', ['voice']);
    const config = agentConfig(agent.type, agent.name, agent.settings);
    let { providerId } = agent;
    if (providerId) {
      await eleven.updateAgent(providerId, config).catch((err) => {
        if (err.status !== 404) throw err;
        providerId = null; // deleted on the provider's side: make a new one
      });
    }
    providerId ||= await eleven.createAgent(config);
    await markSynced(agent, providerId);
    return { ok: true };
  }],
  ['GET', 'voices', 'user', async () => ({ voices: await eleven.listVoices() })],
  ['GET', 'phone-numbers', 'user', async () => ({ numbers: await eleven.listPhoneNumbers() })],
  ['GET', `agents/${uuid}/talk`, 'user', async ({ params: [id] }) => {
    const { type, settings, providerId } = await agentOr404(id);
    if (!providerId) throw new HttpError(409, 'not_ready', ['sync']);
    return { url: await eleven.signedUrl(providerId), variables: callVariables(type, settings, { name: 'أبو فهد' }) };
  }],
  ['POST', `agents/${uuid}/test-call`, 'user', async ({ params: [id], body }) => {
    const agent = await agentOr404(id);
    const input = z.object({ phone: z.string().max(40), name: optional(80) }).parse(body);
    const phone = saudiMobile(input.phone);
    if (!phone) throw new HttpError(422, 'no_valid_numbers');
    await assertReady(agent);
    if (await one('SELECT 1 FROM agent_do_not_call WHERE phone = $1', [phone])) throw new HttpError(409, 'do_not_call');
    return { id: await placeTestCall(agent, phone, input.name) };
  }],
  ['GET', 'do-not-call', 'user', async () => ({ numbers: await q('SELECT * FROM agent_do_not_call ORDER BY created_at DESC LIMIT 1000') })],
  ['POST', 'do-not-call', 'user', async ({ body }) => {
    const valid = readPhones(body);
    if (!valid.length) throw new HttpError(422, 'no_valid_numbers');
    await q('INSERT INTO agent_do_not_call (phone) SELECT unnest($1::text[]) ON CONFLICT DO NOTHING', [valid]);
    return { added: valid.length };
  }],
  ['DELETE', 'do-not-call', 'user', async ({ body }) => {
    await q('DELETE FROM agent_do_not_call WHERE phone = $1', [z.object({ phone: z.string() }).parse(body).phone]);
    return { ok: true };
  }],
].map(([method, path, access, handler]) => ({ method, pattern: new RegExp(`^${path}$`), access, handler }));

async function handle(req, { params }) {
  try {
    const path = params.path.join('/');
    const route = routes.find((r) => r.method === req.method && r.pattern.test(path));
    if (!route) throw notFound();

    const url = new URL(req.url);
    if (req.method !== 'GET' && route.access !== 'open' && req.headers.get('sec-fetch-site') === 'cross-site') throw new HttpError(403, 'forbidden');
    const user = route.access !== 'open' ? await currentUser() : null;
    if (route.access !== 'open' && !user) throw new HttpError(401, 'unauthorized');
    if (route.access === 'user' && !canManage(user)) throw new HttpError(403, 'no_access');

    let raw = '';
    let body = null;
    if (req.method !== 'GET') {
      raw = await req.text();
      if (raw) {
        try {
          body = JSON.parse(raw);
        } catch {
          throw new HttpError(400, 'bad_json');
        }
      }
    }
    const result = await route.handler({ req, url, user, raw, body, params: route.pattern.exec(path).slice(1) });
    return result instanceof Response ? result : NextResponse.json(result, { headers: { 'cache-control': 'no-store' } });
  } catch (err) {
    if (err instanceof HttpError || err instanceof UserError) return NextResponse.json({ error: err.message, detail: err.detail }, { status: err.status });
    if (err instanceof z.ZodError) return NextResponse.json({ error: 'invalid_input', detail: err.issues.map((i) => i.path.join('.')) }, { status: 422 });
    if (err instanceof eleven.ProviderError) return NextResponse.json({ error: 'provider', detail: err.message }, { status: 502 });
    console.error('[agent] request failed:', err);
    const noDb = ['ECONNREFUSED', 'ENOTFOUND', '28P01', '3D000'].includes(err.code) || !process.env.DATABASE_URL;
    return NextResponse.json({ error: noDb ? 'no_database' : 'server_error' }, { status: noDb ? 503 : 500 });
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
