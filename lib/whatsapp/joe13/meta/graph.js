// Meta's Graph API for WhatsApp Business (Cloud API). Ported from QSC's cloud-api.ts.
import { createHmac } from 'crypto';
import { createWriteStream, openAsBlob } from 'fs';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { HttpException } from '../../runtime/nest-common.js';

const base = () => `${process.env.META_GRAPH_URL || 'https://graph.facebook.com'}/${process.env.META_GRAPH_API_VERSION || 'v27.0'}`;
const TIMEOUT = 25_000;

/** A refusal by Meta. The message always starts with "(#code)"; see errors.js. */
export class MetaError extends HttpException {
	constructor(code, text, status = 400) {
		super({ statusCode: status, code: `META_${code}`, message: `(#${code}) ${text}`.slice(0, 400) }, status);
		this.metaCode = Number(code) || 0;
	}
}

async function call(token, method, path, { body, form, raw, headers = {}, timeout = TIMEOUT } = {}) {
	let res;
	try {
		res = await fetch(`${base()}/${path}`, {
			method,
			headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
			body: body ? JSON.stringify(body) : form || raw,
			signal: AbortSignal.timeout(timeout),
		});
	} catch (error) {
		// Not connected at all, or connected and then silent: only the first is certain to have done nothing.
		const why = error?.cause?.code || error?.name || 'network error';
		const code = ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT'].includes(why) ? 'META_UNREACHABLE' : 'META_NO_ANSWER';
		throw new HttpException({ statusCode: 503, code, message: `Could not reach Meta: ${why}` }, 503);
	}
	const json = await res.json().catch(() => ({}));
	if (res.ok && !json.error) return json;
	const e = json.error || {};
	const text = String(e.message || `Meta answered ${res.status}`).replace(/^\(#\d+\)\s*/, '');
	const more = e.error_data?.details || e.error_user_msg || '';
	throw new MetaError(e.code ?? res.status, more && !text.includes(more) ? `${text}: ${more}` : text, res.status === 429 ? 429 : 400);
}

/** Every page of a list, up to `most` rows. */
async function list(token, path, most = 1000) {
	const rows = [];
	let after = '';
	while (rows.length < most) {
		const page = await call(token, 'GET', `${path}${path.includes('?') ? '&' : '?'}limit=100${after ? `&after=${encodeURIComponent(after)}` : ''}`);
		rows.push(...(page.data || []));
		after = page.paging?.next ? page.paging?.cursors?.after : '';
		if (!after) break;
	}
	return rows;
}

export const graph = {
	phone: (token, id) => call(token, 'GET', `${id}?fields=id,display_phone_number,verified_name,quality_rating`),
	/** Not on every account, so asked for apart: a missing field must not fail the test. */
	phoneStatus: (token, id) => call(token, 'GET', `${id}?fields=status,name_status`).catch(() => ({})),
	waba: (token, id) => call(token, 'GET', `${id}?fields=id,name`),
	phones: (token, waba) => list(token, `${waba}/phone_numbers?fields=id,display_phone_number,verified_name`),
	app: token => call(token, 'GET', 'app?fields=id,name'),
	/** Meta checks the proof against the app's own secret, which tells us the secret is right. */
	checkSecret: (token, secret) => call(token, 'GET', `app?fields=id&appsecret_proof=${createHmac('sha256', secret).update(token).digest('hex')}`),

	templates: (token, waba) => list(token, `${waba}/message_templates?fields=id,name,language,status,category,components,parameter_format,rejected_reason,quality_score`),
	createTemplate: (token, waba, input) => call(token, 'POST', `${waba}/message_templates`, { body: { ...input, parameter_format: 'POSITIONAL' } }),
	editTemplate: (token, id, input) => call(token, 'POST', id, { body: input }),
	deleteTemplate: (token, waba, { id, name }) => call(token, 'DELETE', `${waba}/message_templates?hsm_id=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`),
	/** A sample file for a template's header; returns the handle Meta wants in the template. */
	async uploadSample(token, appId, bytes, type, name) {
		const { id } = await call(token, 'POST', `${appId}/uploads?file_length=${bytes.length}&file_type=${encodeURIComponent(type)}&file_name=${encodeURIComponent(name)}`);
		const done = await call(token, 'POST', id, { raw: bytes, headers: { authorization: `OAuth ${token}`, file_offset: '0' }, timeout: 120_000 });
		return done.h;
	},

	async send(token, phoneId, to, message) {
		const sent = await call(token, 'POST', `${phoneId}/messages`, { body: { messaging_product: 'whatsapp', recipient_type: 'individual', ...to, ...message } });
		const id = sent.messages?.[0]?.id;
		if (!id) throw new MetaError(0, 'Meta did not return a message id', 502);
		return id;
	},
	markRead: (token, phoneId, messageId) => call(token, 'POST', `${phoneId}/messages`, { body: { messaging_product: 'whatsapp', status: 'read', message_id: messageId } }),

	async uploadMedia(token, phoneId, file, type, name) {
		const form = new FormData();
		form.append('messaging_product', 'whatsapp');
		form.append('type', type);
		form.append('file', typeof file === 'string' ? await openAsBlob(file, { type }) : new Blob([file], { type }), name);
		return (await call(token, 'POST', `${phoneId}/media`, { form, timeout: 120_000 })).id;
	},
	async downloadMedia(token, mediaId, toFile) {
		const { url } = await call(token, 'GET', mediaId);
		if (!url) throw new MetaError(0, 'Meta did not return the file', 502);
		const res = await fetch(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(120_000) });
		if (!res.ok) throw new MetaError(res.status, 'Could not download the file from Meta', 502);
		if (!toFile) return Buffer.from(await res.arrayBuffer());
		await pipeline(Readable.fromWeb(res.body), createWriteStream(toFile));
		return { filePath: toFile };
	},

	subscriptions: (token, waba) => list(token, `${waba}/subscribed_apps`),
	/** With an address, Meta sends this account's messages there; it calls the address first to check it. */
	subscribe: (token, waba, callback) => call(token, 'POST', `${waba}/subscribed_apps`, callback ? { body: { override_callback_uri: callback.url, verify_token: callback.token } } : {}),
};
