// Tables for the dashboard and the calling agent. Created on first use, so a
// new environment only needs DATABASE_URL.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS dash_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS dash_sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES dash_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
-- role: super_admin, admin or coach (an employee, who works under admin_id). status: active or suspended.
-- The WhatsApp backend uses the same columns (lib/whatsapp/joe13/schema.js).
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin';
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS admin_id uuid;
ALTER TABLE dash_users ADD COLUMN IF NOT EXISTS last_login_at timestamptz;
-- One row per agent: its own settings, voice, number and provider copy.
CREATE TABLE IF NOT EXISTS agents (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type        text NOT NULL,
  name        text NOT NULL,
  settings    jsonb NOT NULL DEFAULT '{}',
  provider_agent_id text,
  synced_hash text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agent_campaigns (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id   uuid REFERENCES agents(id) ON DELETE CASCADE,
  name       text NOT NULL,
  mode       text NOT NULL CHECK (mode IN ('test', 'live')),
  status     text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'paused', 'done')),
  last_error text,
  created_by uuid REFERENCES dash_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agent_contacts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES agent_campaigns(id) ON DELETE CASCADE,
  phone           text NOT NULL,
  name            text,
  fields          jsonb NOT NULL DEFAULT '{}', -- what this type of agent needs to know
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'calling', 'done')),
  outcome         text,
  attempts        int NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  goal_at         timestamptz, -- the agent's goal is confirmed (e.g. recharged)
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, phone)
);

CREATE INDEX IF NOT EXISTS agent_contacts_due ON agent_contacts (campaign_id, status, next_attempt_at);
CREATE INDEX IF NOT EXISTS agent_contacts_phone ON agent_contacts (phone);
CREATE TABLE IF NOT EXISTS agent_calls (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id        uuid REFERENCES agents(id) ON DELETE CASCADE,
  campaign_id     uuid REFERENCES agent_campaigns(id) ON DELETE CASCADE,
  contact_id      uuid REFERENCES agent_contacts(id) ON DELETE CASCADE,
  phone           text NOT NULL,
  mode            text NOT NULL,
  conversation_id text UNIQUE,
  status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'done')),
  outcome         text,
  summary         text,
  note            text,
  transcript      jsonb,
  duration_secs   int,
  has_audio       boolean NOT NULL DEFAULT false,
  error           text,
  started_at      timestamptz NOT NULL DEFAULT now(),
  ended_at        timestamptz
);
CREATE INDEX IF NOT EXISTS agent_calls_active ON agent_calls (status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS agent_calls_started ON agent_calls (started_at DESC);
CREATE INDEX IF NOT EXISTS agent_calls_phone ON agent_calls (phone, started_at DESC);
-- The recorded message of agents that only play one.
CREATE TABLE IF NOT EXISTS agent_recordings (
  agent_id   uuid PRIMARY KEY REFERENCES agents(id) ON DELETE CASCADE,
  data       bytea NOT NULL,
  secs       real NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Shared by every agent: a person who opts out is left alone by all of them.
CREATE TABLE IF NOT EXISTS agent_do_not_call (
  phone      text PRIMARY KEY,
  reason     text,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Databases from before there were several agents: turn the single settings row
-- into the first agent and hand it the existing campaigns and calls.
DO $$
DECLARE first uuid;
BEGIN
  IF to_regclass('agent_settings') IS NOT NULL THEN
    INSERT INTO agents (type, name, settings, provider_agent_id)
      SELECT 'second-recharge', 'الشحنة الثانية', data, provider_agent_id FROM agent_settings RETURNING id INTO first;
    ALTER TABLE agent_campaigns ADD COLUMN IF NOT EXISTS agent_id uuid REFERENCES agents(id) ON DELETE CASCADE;
    ALTER TABLE agent_calls ADD COLUMN IF NOT EXISTS agent_id uuid REFERENCES agents(id) ON DELETE CASCADE;
    UPDATE agent_campaigns SET agent_id = first;
    UPDATE agent_calls SET agent_id = first;
    ALTER TABLE agent_contacts ADD COLUMN IF NOT EXISTS fields jsonb NOT NULL DEFAULT '{}';
    UPDATE agent_contacts SET fields = jsonb_strip_nulls(jsonb_build_object('amount', amount, 'deadline', deadline));
    ALTER TABLE agent_contacts DROP COLUMN amount, DROP COLUMN deadline;
    ALTER TABLE agent_contacts RENAME COLUMN recharged_at TO goal_at;
    DROP TABLE agent_settings;
  END IF;
END $$;
ALTER TABLE agent_campaigns ALTER COLUMN agent_id SET NOT NULL;
ALTER TABLE agent_calls ALTER COLUMN agent_id SET NOT NULL;
CREATE INDEX IF NOT EXISTS agent_campaigns_agent ON agent_campaigns (agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS agent_calls_agent ON agent_calls (agent_id, started_at DESC);
-- Supabase serves the public schema over its web API. Row security with no
-- policies closes that door; the site connects as the owner and is unaffected.
ALTER TABLE dash_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE dash_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_do_not_call ENABLE ROW LEVEL SECURITY;
`;
