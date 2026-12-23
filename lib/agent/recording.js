import { SITE_URL } from '@/lib/site';
import { one, q } from './db';

// The message itself: one recording per agent, converted in the browser to
// phone quality (WAV, 8 kHz, mono, 16-bit) and kept in the database.
const RATE = 8000;
export const MAX_SECS = 90;

/** Length in seconds, or null if it is not the format above. */
export function wavSeconds(file) {
  const ok =
    file.length > 44 &&
    file.toString('latin1', 0, 4) === 'RIFF' &&
    file.toString('latin1', 8, 16) === 'WAVEfmt ' &&
    file.readUInt16LE(20) === 1 && // PCM
    file.readUInt16LE(22) === 1 &&
    file.readUInt32LE(24) === RATE &&
    file.readUInt16LE(34) === 16;
  return ok ? (file.length - 44) / (RATE * 2) : null;
}

export const saveRecording = (agentId, file, secs) =>
  q(
    `INSERT INTO agent_recordings (agent_id, data, secs) VALUES ($1, $2, $3)
     ON CONFLICT (agent_id) DO UPDATE SET data = EXCLUDED.data, secs = EXCLUDED.secs, created_at = now()`,
    [agentId, file, secs],
  );
export const readRecording = async (agentId) => (await one('SELECT data FROM agent_recordings WHERE agent_id = $1', [agentId]))?.data;

/** The version changes with each upload, so a cached old message is never played. */
export const recordingPath = (agentId, version) => `/api/agent/agents/${agentId}/message.wav?v=${version}`;
export const recordingUrl = (agent) => SITE_URL + recordingPath(agent.id, agent.recording.version);

/** The phone service fetches the recording from the site's public address. */
export const siteIsPublic = !/^https?:\/\/(localhost|127\.|\[::1\])/.test(SITE_URL);
export const isReachable = (agent) =>
  fetch(recordingUrl(agent), { cache: 'no-store', signal: AbortSignal.timeout(10000) }).then(
    (res) => res.ok && (res.headers.get('content-type') || '').startsWith('audio/'),
    () => false,
  );
