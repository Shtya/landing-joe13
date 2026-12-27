// The official (Meta Cloud API) numbers: what was typed on the page, with the secrets encrypted.
// A row here belongs to a row in whatsapp_accounts whose provider_name is 'meta'.
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'crypto';
import { HttpException } from '../../runtime/nest-common.js';

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS wa_meta_accounts (
  account_id      uuid PRIMARY KEY REFERENCES whatsapp_accounts(id) ON DELETE CASCADE,
  phone_number_id text NOT NULL UNIQUE,
  waba_id         text NOT NULL,
  app_id          text,
  secrets         text NOT NULL, -- encrypted { token, appSecret }
  token_hint      text NOT NULL,
  verify_token    text NOT NULL, -- made here; only proves to Meta that this address is ours
  verified_name   text,
  quality         text,
  tested_at       timestamptz,
  webhook_at      timestamptz,   -- when Meta last sent something here
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wa_meta_accounts_waba ON wa_meta_accounts (waba_id);
ALTER TABLE wa_meta_accounts ENABLE ROW LEVEL SECURITY;
`;

const key = () => Buffer.from(process.env.WHATSAPP_SESSION_ENCRYPTION_KEY || '', 'base64');

export function seal(value) {
	const iv = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', key(), iv);
	const text = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
	return Buffer.concat([iv, cipher.getAuthTag(), text]).toString('base64');
}
export function unseal(sealed) {
	const data = Buffer.from(sealed, 'base64');
	const decipher = createDecipheriv('aes-256-gcm', key(), data.subarray(0, 12));
	decipher.setAuthTag(data.subarray(12, 28));
	return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8'));
}

/** The verify token of this site. It is known before any number is saved, so the webhook can be set up at Meta first. */
export const siteVerifyToken = () => createHmac('sha256', key()).update('joe13 meta webhook verify token').digest('base64url').slice(0, 32);

/** The secrets were saved by another server, whose key this one does not have. */
export class OtherServerError extends HttpException {
	constructor() {
		super({ statusCode: 409, code: 'META_OTHER_SERVER', message: 'This number was set up on another server. Enter its access token and app secret again here.' }, 409);
	}
}

/** The row with its secrets readable. `run(sql, params)` returns rows. */
export async function loadMeta(run, accountId) {
	const [row] = await run('SELECT * FROM wa_meta_accounts WHERE account_id = $1', [accountId]);
	if (!row) throw new HttpException({ statusCode: 409, code: 'META_NOT_SET_UP', message: 'This official number has no Meta settings yet.' }, 409);
	return open(row);
}
export function open(row) {
	try {
		return { ...row, ...unseal(row.secrets) };
	} catch {
		throw new OtherServerError();
	}
}
export const canOpen = row => {
	try {
		return Boolean(unseal(row.secrets).token);
	} catch {
		return false;
	}
};
