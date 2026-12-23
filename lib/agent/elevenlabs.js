import { createHmac, timingSafeEqual } from 'node:crypto';

// Thin client for the ElevenLabs Agents API (voice, turn-taking, telephony).
// Docs: https://elevenlabs.io/docs/eleven-agents
const BASE = process.env.ELEVENLABS_API_URL || 'https://api.elevenlabs.io';

export const configured = () => Boolean(process.env.ELEVENLABS_API_KEY);

export class ProviderError extends Error {
  /** status 0 means no answer arrived, so the request may have gone through. */
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, { body, raw } = {}) {
  if (!configured()) throw new ProviderError('ELEVENLABS_API_KEY is not set', 401);
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
      cache: 'no-store',
    });
  } catch (err) {
    throw new ProviderError(`ElevenLabs did not respond: ${err.message}`, 0);
  }
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 400);
    let message = detail;
    try {
      const d = JSON.parse(detail).detail;
      message = typeof d === 'string' ? d : d?.message || JSON.stringify(d);
    } catch {}
    throw new ProviderError(`ElevenLabs ${res.status}: ${message}`, res.status);
  }
  return raw ? res : res.json();
}

export const createAgent = async (config) => (await request('POST', '/v1/convai/agents/create', { body: config })).agent_id;
export const updateAgent = (id, config) => request('PATCH', `/v1/convai/agents/${id}`, { body: config });
export const getConversation = (id) => request('GET', `/v1/convai/conversations/${encodeURIComponent(id)}`);
export const getAudio = (id) => request('GET', `/v1/convai/conversations/${encodeURIComponent(id)}/audio`, { raw: true });
export const signedUrl = async (agentId) =>
  (await request('GET', `/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`)).signed_url;

export async function listVoices() {
  const { voices } = await request('GET', '/v2/voices?page_size=100');
  return voices.map((v) => ({ id: v.voice_id, name: v.name, language: v.labels?.language || '', accent: v.labels?.accent || '', gender: v.labels?.gender || '', preview: v.preview_url || '' }));
}

export async function listPhoneNumbers() {
  const list = await request('GET', '/v1/convai/phone-numbers');
  return list.filter((p) => p.provider === 'sip_trunk' || p.provider === 'twilio').map((p) => ({ id: p.phone_number_id, label: p.label, number: p.phone_number, provider: p.provider }));
}

/** Dial one number. userId is our own call id, so results can be matched back. */
export async function dial({ provider, agentId, phoneNumberId, to, userId, variables }) {
  const sip = provider === 'sip_trunk';
  const res = await request('POST', `/v1/convai/${sip ? 'sip-trunk' : 'twilio'}/outbound-call`, {
    body: {
      agent_id: agentId,
      agent_phone_number_id: phoneNumberId,
      to_number: to,
      conversation_initiation_client_data: { user_id: userId, dynamic_variables: variables },
      telephony_call_config: { ringing_timeout_secs: 35 },
      ...(sip ? { async: true } : {}), // busy / no answer is reported on the conversation
    },
  });
  if (!res.success || !res.conversation_id) throw new ProviderError(`Call was not placed: ${res.message}`, 422);
  return res.conversation_id;
}

/** Signature check for post-call webhooks: "t=<unix>,v0=<hmac of t.body>". */
export function verifyWebhook(rawBody, header, secret) {
  if (!secret || !header) return false;
  const parts = header.split(',').map((p) => p.trim());
  const t = parts.find((p) => p.startsWith('t='))?.slice(2);
  const given = parts.find((p) => p.startsWith('v0='))?.slice(3);
  if (!t || !given || Math.abs(Date.now() / 1000 - Number(t)) > 1800) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex');
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
