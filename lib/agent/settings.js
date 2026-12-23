import { createHash } from 'node:crypto';
import { z } from 'zod';
import { one, q } from './db';
import { agentConfig } from './script';
import { siteIsPublic } from './recording';
import * as twilio from './twilio';
import { typeOf } from './types';

export const MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'];

const hour = z.number().int().min(0).max(24);
const line = (max, initial = '') => z.string().trim().max(max).default(initial);

/** Settings every agent has, plus the ones its kind declares. */
export const settingsSchema = (type) =>
  z
    .object({
      // message: play one recording and hang up. talk: a conversation.
      delivery: z.enum(['message', 'talk']).default('message'),
      message: line(1000, type.defaults.message), // what the recording says
      callerId: line(20),
      company: line(80),
      agentName: z.string().trim().min(2).max(40).default(type.defaults.agentName),
      opening: z.string().trim().min(10).max(400).default(type.defaults.opening),
      extra: line(2000),
      voiceId: line(60),
      model: z.enum(MODELS).default('claude-opus-5-5'),
      phoneNumberId: line(80),
      phoneProvider: z.enum(['', 'sip_trunk', 'twilio']).default(''),
      startHour: hour.default(10),
      endHour: hour.default(20),
      days: z.array(z.number().int().min(0).max(6)).min(1).max(7).default([0, 1, 2, 3, 4, 6]),
      maxAttempts: z.number().int().min(1).max(5).default(3),
      retryHours: z.number().int().min(1).max(72).default(4),
      concurrency: z.number().int().min(1).max(50).default(3),
      recordCalls: z.boolean().default(true),
      ...Object.fromEntries(type.settings.map((f) => [f.key, line(f.max, f.initial)])),
    })
    .refine((s) => s.startHour < s.endHour, { message: 'startHour must be before endHour', path: ['endHour'] });

const hashOf = (type, name, settings) => createHash('sha256').update(JSON.stringify(agentConfig(type, name, settings))).digest('hex');

/** An agent with everything needed to run it; null if it does not exist. */
export async function loadAgent(id) {
  const row = await one(
    `SELECT a.*, r.secs, extract(epoch FROM r.created_at)::bigint AS version FROM agents a
     LEFT JOIN agent_recordings r ON r.agent_id = a.id WHERE a.id = $1`,
    [id],
  );
  const type = row && typeOf(row.type);
  if (!type) return null;
  const settings = settingsSchema(type).parse(row.settings);
  return {
    id: row.id,
    name: row.name,
    type,
    settings,
    recording: row.secs === null ? null : { secs: row.secs, version: row.version },
    providerId: row.provider_agent_id,
    synced: Boolean(row.provider_agent_id) && row.synced_hash === hashOf(type, row.name, settings),
  };
}

export const saveSettings = (id, name, settings) => q('UPDATE agents SET name = $2, settings = $3 WHERE id = $1', [id, name, settings]);
export const markSynced = (agent, providerId) =>
  q('UPDATE agents SET provider_agent_id = $2, synced_hash = $3 WHERE id = $1', [agent.id, providerId, hashOf(agent.type, agent.name, agent.settings)]);

/** What still stands between this agent and calling real customers. */
export function missingForLive({ settings, synced, recording }) {
  if (settings.delivery === 'message') {
    return [!recording && 'recording', !twilio.configured() && 'phone_service', !settings.callerId && 'caller_id', !siteIsPublic && 'public_address'].filter(Boolean);
  }
  return [
    !process.env.ELEVENLABS_API_KEY && 'api_key',
    !settings.company && 'company',
    !settings.voiceId && 'voice',
    !settings.phoneNumberId && 'phone_number',
    process.env.ELEVENLABS_API_KEY && !synced && 'sync',
  ].filter(Boolean);
}
