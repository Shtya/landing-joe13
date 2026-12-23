import { ProviderError } from './elevenlabs';

// Thin client for phone calls that only play a recording. No language model
// and no speech service: the line rings, plays the file and hangs up.
// Docs: https://www.twilio.com/docs/voice/api/call-resource
const BASE = process.env.TWILIO_API_URL || 'https://api.twilio.com';

export const configured = () => Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
/** Twilio call ids start with CA, so a stored call shows which service made it. */
export const isPhoneCall = (id) => /^CA/.test(id || '');

// "This number cannot be called": says nothing about the next customer.
const BAD_NUMBER = [21211, 21214, 21217];

async function request(method, path, form) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token } = process.env;
  if (!configured()) throw new ProviderError('TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN are not set', 401);
  let res;
  try {
    res = await fetch(`${BASE}/2010-04-01/Accounts/${encodeURIComponent(sid)}/${path}`, {
      method,
      headers: { authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}` },
      body: form && new URLSearchParams(form),
      signal: AbortSignal.timeout(20000),
      cache: 'no-store',
    });
  } catch (err) {
    throw new ProviderError(`Twilio did not respond: ${err.message}`, 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new ProviderError(`Twilio ${data.code || res.status}: ${data.message || res.statusText}`, res.status);
    err.badNumber = BAD_NUMBER.includes(data.code);
    throw err;
  }
  return data;
}

/** Numbers customers may see: bought from Twilio, or your own once verified there. */
export async function listCallerIds() {
  const [bought, verified] = await Promise.all([request('GET', 'IncomingPhoneNumbers.json?PageSize=100'), request('GET', 'OutgoingCallerIds.json?PageSize=100')]);
  const all = [...bought.incoming_phone_numbers.filter((n) => n.capabilities?.voice !== false), ...verified.outgoing_caller_ids];
  return [...new Map(all.map((n) => [n.phone_number, { number: n.phone_number, label: n.friendly_name }])).values()];
}

const xml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Ring one number, play the recording once, hang up. Returns the call's id. */
export async function playCall({ from, to, audioUrl, secs }) {
  const call = await request('POST', 'Calls.json', {
    From: from,
    To: to,
    // the pause lets the customer bring the phone to their ear
    Twiml: `<Response><Pause length="1"/><Play>${xml(audioUrl)}</Play></Response>`,
    Timeout: '35',
    TimeLimit: String(Math.ceil(secs) + 15),
  });
  return call.sid;
}

/** Our result for a call; null while it is still going on. */
export async function readCall(id, { secs, text }) {
  const call = await request('GET', `Calls/${encodeURIComponent(id)}.json`);
  const line = { busy: 'busy', 'no-answer': 'no_answer', failed: 'failed', canceled: 'failed' }[call.status];
  if (line) return { outcome: line };
  if (call.status !== 'completed') return null;
  const duration = Number(call.duration) || 0;
  return heard(duration >= Math.floor(secs) ? 'delivered' : 'hung_up', duration, text);
}

/** An answered call: what was played is the whole conversation. */
export const heard = (outcome, duration, text) => ({ outcome, duration, transcript: text ? [{ role: 'agent', text }] : [] });
