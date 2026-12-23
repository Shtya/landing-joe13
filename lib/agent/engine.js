import { ProviderError, dial, getConversation } from './elevenlabs';
import { allOutcomes, spokenOutcomes } from './outcomes';
import { recordingUrl } from './recording';
import { callVariables } from './script';
import { loadAgent, missingForLive } from './settings';
import { isSimulated, simulatedDial, simulatedResult } from './simulator';
import { isPhoneCall, playCall, readCall } from './twilio';
import { one, q, tx, withLock } from './db';

/*
 * The calling engine, shared by all agents. tick() does one round: collect
 * results of calls in progress, place new calls up to each agent's parallel
 * limit, close finished campaigns. It is safe to run from several places at
 * once (a cron job, the worker script, an open dashboard): a database lock
 * lets one through.
 */
const LOCK = 130014;
const STUCK_MINUTES = 15; // longest call is 4 minutes, plus ringing and analysis

/** Calling hours, always on Riyadh time (UTC+3, no daylight saving). */
export function insideCallingHours(settings, now = new Date()) {
  const riyadh = new Date(now.getTime() + 3 * 3600 * 1000);
  const hour = riyadh.getUTCHours();
  return settings.days.includes(riyadh.getUTCDay()) && hour >= settings.startHour && hour < settings.endHour;
}

export const tick = () =>
  withLock(LOCK, async () => {
    const loaded = new Map(); // each agent is read once per round
    const agentOf = (id) => {
      if (!loaded.has(id)) loaded.set(id, loadAgent(id));
      return loaded.get(id);
    };
    const finished = await collect(agentOf);
    const placed = await placeCalls(agentOf);
    await q(`UPDATE agent_campaigns c SET status = 'done' WHERE status = 'running'
             AND NOT EXISTS (SELECT 1 FROM agent_contacts WHERE campaign_id = c.id AND status <> 'done')`);
    return { finished, placed };
  });

// ---------------------------------------------------------------- results

async function collect(agentOf) {
  const active = await q(`SELECT * FROM agent_calls WHERE status = 'active' ORDER BY started_at LIMIT 100`);
  const results = await Promise.all(
    active.map(async (call) => {
      const stuck = Date.now() - new Date(call.started_at).getTime() > STUCK_MINUTES * 60000;
      const agent = await agentOf(call.agent_id);
      if (!agent) return false;
      try {
        let result = null;
        if (isSimulated(call.conversation_id)) {
          const contact = call.contact_id && (await one('SELECT name FROM agent_contacts WHERE id = $1', [call.contact_id]));
          result = simulatedResult(call, contact, agent);
        } else if (isPhoneCall(call.conversation_id)) {
          result = await readCall(call.conversation_id, { secs: agent.recording?.secs || 0, text: agent.settings.message });
        } else if (call.conversation_id) {
          result = readConversation(await getConversation(call.conversation_id), agent.type);
        }
        if (!result && stuck) result = { outcome: 'failed', error: 'No result arrived for this call' };
        return result ? await finishCall(call.id, result, agent) : false;
      } catch (err) {
        console.error('[agent] could not read call', call.id, err.message);
        return stuck ? finishCall(call.id, { outcome: 'failed', error: err.message }, agent) : false;
      }
    }),
  );
  return results.filter(Boolean).length;
}

/** Turn a provider conversation into our result; null while it is running. */
export function readConversation(c, type) {
  if (c.status !== 'done' && c.status !== 'failed') return null;
  const transcript = (c.transcript || []).filter((t) => t.message).map((t) => ({ role: t.role === 'user' ? 'user' : 'agent', text: t.message, at: t.time_in_call_secs }));
  const line = { busy: 'busy', no_answer: 'no_answer', voicemail: 'voicemail', failed: 'failed' }[c.metadata?.phone_call?.call_result];
  const spoke = transcript.some((t) => t.role === 'user');
  const collected = c.analysis?.data_collection_results || {};
  const said = collected.outcome?.value;
  // The line status wins over the analysis: nobody "agreed" on a voicemail.
  const outcome = line || (c.status === 'failed' ? 'failed' : spoke && Object.hasOwn(spokenOutcomes(type), said) ? said : 'unclear');
  return {
    outcome,
    note: collected.note?.value || null,
    callbackAt: collected.callback_at?.value || null,
    summary: c.analysis?.transcript_summary || null,
    transcript,
    duration: c.metadata?.call_duration_secs || 0,
    hasAudio: Boolean(c.has_audio),
    error: c.metadata?.error?.reason || null,
  };
}

/** The customer's own time if it is sensible, else the normal retry gap. */
function nextAttempt(result, settings, mode) {
  if (mode === 'test') return new Date(Date.now() + 10000); // nobody is disturbed, so don't make staff wait
  const asked = result.outcome === 'callback' && result.callbackAt ? new Date(result.callbackAt).getTime() : NaN;
  if (asked > Date.now() && asked < Date.now() + 14 * 86400000) return new Date(asked);
  return new Date(Date.now() + settings.retryHours * 3600000);
}

/** Store a result once. Repeats (webhook + polling) change nothing. */
export function finishCall(callId, result, { type, settings }) {
  return tx(async (run) => {
    const [call] = await run(
      `UPDATE agent_calls SET status = 'done', outcome = $2, summary = $3, note = $4, transcript = $5, duration_secs = $6, has_audio = $7, error = $8, ended_at = now()
       WHERE id = $1 AND status = 'active' RETURNING *`,
      [callId, result.outcome, result.summary || null, result.note || null, JSON.stringify(result.transcript || []), result.duration || 0, Boolean(result.hasAudio), result.error || null],
    );
    if (!call) return false;
    // Someone who asks not to be called is never called again, by any agent.
    if (result.outcome === 'do_not_call' && call.mode === 'live') {
      await run(`INSERT INTO agent_do_not_call (phone, reason) VALUES ($1, 'طلب العميل أثناء المكالمة') ON CONFLICT DO NOTHING`, [call.phone]);
    }
    if (call.contact_id) {
      const again = Boolean(allOutcomes(type)[result.outcome].retry);
      await run(
        `UPDATE agent_contacts SET outcome = $2, next_attempt_at = $4,
           status = CASE WHEN $3 AND attempts < $5 AND goal_at IS NULL THEN 'pending' ELSE 'done' END
         WHERE id = $1`,
        [call.contact_id, result.outcome, again, nextAttempt(result, settings, call.mode), settings.maxAttempts],
      );
    }
    return true;
  });
}

// ---------------------------------------------------------------- dialling

async function placeCalls(agentOf) {
  const running = await q(`SELECT id, agent_id, mode FROM agent_campaigns WHERE status = 'running' ORDER BY created_at`);
  let placed = 0;
  for (const campaign of running) {
    const agent = await agentOf(campaign.agent_id);
    if (!agent) continue;
    if (campaign.mode === 'live' && (missingForLive(agent).length || !insideCallingHours(agent.settings))) continue;
    const { busy } = await one(`SELECT count(*)::int AS busy FROM agent_calls WHERE status = 'active' AND agent_id = $1 AND mode = $2`, [agent.id, campaign.mode]);
    const calls = await claim(campaign, agent.settings.concurrency - busy, agent.settings);
    for (const call of calls) {
      if (!(await place(call, campaign, agent))) break; // the campaign was paused
      placed += 1;
    }
  }
  return placed;
}

/**
 * Take the next customers and record their calls before dialling, so a crash
 * can never lead to the same person being rung twice.
 */
async function claim(campaign, slots, settings) {
  if (slots <= 0) return [];
  return tx(async (run) => {
    if (campaign.mode === 'live') {
      await run(
        `UPDATE agent_contacts SET status = 'done', outcome = 'do_not_call' WHERE campaign_id = $1 AND status = 'pending'
         AND phone IN (SELECT phone FROM agent_do_not_call)`,
        [campaign.id],
      );
    }
    return run(
      `WITH due AS (
         SELECT ct.id FROM agent_contacts ct
         WHERE ct.campaign_id = $1 AND ct.status = 'pending' AND ct.next_attempt_at <= now()
           -- the same person may be on several lists, even of different agents:
           -- keep the gap between calls
           AND ($3 = 'test' OR NOT EXISTS (
             SELECT 1 FROM agent_calls k WHERE k.phone = ct.phone AND k.mode = 'live' AND k.contact_id IS DISTINCT FROM ct.id
               AND k.started_at > now() - make_interval(hours => $4)))
         ORDER BY ct.next_attempt_at, ct.created_at LIMIT $2 FOR UPDATE SKIP LOCKED
       ), taken AS (
         UPDATE agent_contacts ct SET status = 'calling', attempts = attempts + 1 FROM due WHERE ct.id = due.id
         RETURNING ct.id, ct.phone, ct.name, ct.fields
       ), made AS (
         INSERT INTO agent_calls (agent_id, campaign_id, contact_id, phone, mode) SELECT $5, $1, id, phone, $3 FROM taken RETURNING id, contact_id
       )
       SELECT made.id, taken.phone, taken.name, taken.fields FROM made JOIN taken ON taken.id = made.contact_id`,
      [campaign.id, slots, campaign.mode, settings.retryHours, campaign.agent_id],
    );
  });
}

const linkConversation = (callId, conversationId) => q('UPDATE agent_calls SET conversation_id = $2 WHERE id = $1', [callId, conversationId]);

function ring(agent, callId, contact) {
  const { type, settings, providerId } = agent;
  if (settings.delivery === 'message') {
    return playCall({ from: settings.callerId, to: contact.phone, audioUrl: recordingUrl(agent), secs: agent.recording.secs });
  }
  return dial({ provider: settings.phoneProvider, agentId: providerId, phoneNumberId: settings.phoneNumberId, to: contact.phone, userId: callId, variables: callVariables(type, settings, contact) });
}

async function place(call, campaign, agent) {
  if (campaign.mode === 'test') {
    await linkConversation(call.id, simulatedDial(call.id));
    return true;
  }
  try {
    await linkConversation(call.id, await ring(agent, call.id, call));
    return true;
  } catch (err) {
    if (!(err instanceof ProviderError)) throw err;
    if (err.status === 0 || err.status >= 500) {
      // The phone may be ringing: leave the call open. The webhook can still
      // match it; otherwise it is closed as failed and retried after the gap.
      await q('UPDATE agent_calls SET error = $2 WHERE id = $1', [call.id, err.message]);
      return true;
    }
    if (err.badNumber) return finishCall(call.id, { outcome: 'failed', error: err.message }, agent);
    // Refused outright (key, balance, number…): the next customer would fail
    // the same way, so give this one the attempt back and stop.
    await tx(async (run) => {
      await run(`UPDATE agent_calls SET status = 'done', outcome = 'failed', error = $2, ended_at = now() WHERE id = $1`, [call.id, err.message]);
      await run(
        `UPDATE agent_contacts SET status = 'pending', attempts = attempts - 1 WHERE campaign_id = $1 AND status = 'calling'
         AND id IN (SELECT contact_id FROM agent_calls WHERE campaign_id = $1 AND conversation_id IS NULL AND (error IS NULL OR id = $2))`,
        [campaign.id, call.id],
      );
      // calls claimed in this round but never dialled
      await run(`DELETE FROM agent_calls WHERE campaign_id = $1 AND status = 'active' AND conversation_id IS NULL AND error IS NULL`, [campaign.id]);
      await run(`UPDATE agent_campaigns SET status = 'paused', last_error = $2 WHERE id = $1`, [campaign.id, err.message]);
    });
    return false;
  }
}

/** Ring one number now, outside any campaign, to hear the agent on a real line. */
export async function placeTestCall(agent, phone, name) {
  const call = await one(`INSERT INTO agent_calls (agent_id, phone, mode) VALUES ($1, $2, 'live') RETURNING id`, [agent.id, phone]);
  try {
    await linkConversation(call.id, await ring(agent, call.id, { phone, name }));
  } catch (err) {
    if (err.status !== 0) await q(`UPDATE agent_calls SET status = 'done', outcome = 'failed', error = $2, ended_at = now() WHERE id = $1`, [call.id, err.message]);
    throw err;
  }
  return call.id;
}

/** Results pushed by the provider right after a call (polling finds them too). */
export async function receiveWebhook(event) {
  const data = event.data || {};
  const userId = data.user_id || data.conversation_initiation_client_data?.user_id || null;
  const call = await one(`SELECT id, agent_id FROM agent_calls WHERE conversation_id = $1 OR id::text = $2 LIMIT 1`, [data.conversation_id || '', userId]);
  const agent = call && (await loadAgent(call.agent_id));
  if (!agent) return;
  if (data.conversation_id) await q('UPDATE agent_calls SET conversation_id = $2 WHERE id = $1 AND conversation_id IS NULL', [call.id, data.conversation_id]);
  if (event.type === 'post_call_transcription') {
    const result = readConversation({ status: 'done', ...data }, agent.type);
    if (result) await finishCall(call.id, result, agent);
  } else if (event.type === 'call_initiation_failure') {
    const outcome = { busy: 'busy', 'no-answer': 'no_answer' }[data.failure_reason] || 'failed';
    await finishCall(call.id, { outcome, error: data.metadata?.body?.error_reason || null }, agent);
  }
}
