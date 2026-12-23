import { openingLine } from './opening';
import { heard } from './twilio';
import { BRAINS } from './types/server';

// Stand-in for the voice platform in "test" campaigns: no phone rings and
// nothing is billed. It answers with the sample conversations of the agent's
// kind, so the whole flow can be tried before any account is connected.
const SILENT = [{ w: 18, outcome: 'no_answer' }, { w: 7, outcome: 'busy' }];
const PLAYED = [{ w: 58, outcome: 'delivered' }, { w: 14, outcome: 'hung_up' }, ...SILENT];

const PREFIX = 'sim_';
export const isSimulated = (conversationId) => conversationId?.startsWith(PREFIX);
export const simulatedDial = (callId) => `${PREFIX}${callId}`;

/** null while the pretend call is still going on. */
export function simulatedResult(call, contact, agent) {
  const seed = parseInt(call.id.slice(0, 8), 16);
  if (Date.now() - new Date(call.started_at).getTime() < 5000 + (seed % 8000)) return null;
  const { delivery, message } = agent.settings;
  const talks = delivery === 'message' ? PLAYED : [...BRAINS[agent.type.id].talks, ...SILENT];
  let pick = seed % talks.reduce((sum, t) => sum + t.w, 0);
  const talk = talks.find((t) => (pick -= t.w) < 0);
  if (talk.outcome === 'delivered') return heard('delivered', Math.ceil(agent.recording?.secs || 15) + 1, message);
  if (talk.outcome === 'hung_up') return heard('hung_up', 3 + (seed % 3), message);
  return {
    outcome: talk.outcome,
    note: talk.note || null,
    summary: talk.summary || null,
    duration: talk.secs || 0,
    hasAudio: false,
    transcript: talk.turns
      ? [{ role: 'agent', text: openingLine(agent.settings, contact?.name) }, ...talk.turns.map((text, i) => ({ role: i % 2 ? 'agent' : 'user', text }))]
      : [],
  };
}
