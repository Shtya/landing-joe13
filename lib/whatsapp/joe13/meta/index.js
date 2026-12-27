/*
 * Official WhatsApp numbers (Meta Cloud API): the setup page's API, the message templates, sending
 * a template, and the address Meta delivers to. The number itself is an ordinary row in
 * whatsapp_accounts, so chats, access, campaigns and reports are the same for both kinds.
 */
import { z } from 'zod';
import { Logger } from '../../runtime/nest-common.js';
import { WhatsAppAccessService } from '../../src/whatsapp/services/whatsapp-access.service.js';
import { WhatsAppAccountsService } from '../../src/whatsapp/services/whatsapp-accounts.service.js';
import { WhatsAppProviderManagerService } from '../../src/whatsapp/services/whatsapp-provider-manager.service.js';
import { WhatsAppSyncService } from '../../src/whatsapp/services/whatsapp-sync.service.js';
import { graph, MetaError } from './graph.js';
import { SCHEMA, canOpen, loadMeta, open, seal, siteVerifyToken } from './store.js';
import { canSend, checkDraft, cleanValue, componentsOf, isFilled, mediaOf, textOf, buttonsOf } from './template.js';
import { changesOf, eventsOf, signedBy } from './webhook.js';

export const WEBHOOK_PATH = '/api/v1/joe13/meta/webhook';
const MB = 1024 * 1024;
const FILES = { 'image/jpeg': 5 * MB, 'image/png': 5 * MB, 'video/mp4': 16 * MB, 'application/pdf': 30 * MB };
const uuid = '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})';
const id = z.string().regex(new RegExp(`^${uuid}$`));
const metaId = z.string().trim().regex(/^\d{5,25}$/);
const secret = z.string().transform(s => s.replace(/\s+/g, ''));
const settingsSchema = z.object({
	accountId: id.optional(),
	label: z.string().trim().max(120).default(''),
	phoneNumberId: metaId,
	wabaId: metaId,
	token: secret.pipe(z.string().max(2000)).default(''),
	appSecret: secret.pipe(z.string().regex(/^([0-9a-f]{32})?$/i)).default(''),
});
export const mediaSchema = z.object({ id: z.string().regex(/^\d+$/), fileName: z.string().max(200).default('') }).nullable().default(null);
const draftSchema = z.object({
	name: z.string().trim().max(512),
	language: z.string().regex(/^[a-z]{2,3}(_[A-Z]{2})?$/),
	category: z.enum(['MARKETING', 'UTILITY']),
	header: z.object({ format: z.enum(['NONE', 'TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT']), text: z.string().max(200).default(''), sample: z.string().max(200).default(''), handle: z.string().max(5000).default('') }),
	body: z.string().max(3000),
	samples: z.array(z.string().max(500)).max(50).default([]),
	footer: z.string().max(200).default(''),
	buttons: z.array(z.object({ type: z.enum(['QUICK_REPLY', 'URL', 'PHONE_NUMBER']), text: z.string().max(100), url: z.string().max(2000).default(''), sample: z.string().max(500).default(''), phone: z.string().max(40).default('') })).max(10).default([]),
});

export class HttpError extends Error {
	constructor(status, code, detail) {
		super(code);
		this.status = status;
		this.detail = detail;
	}
}
const notFound = () => new HttpError(404, 'not_found');

export function createMeta({ container, dataSource }) {
	const logger = new Logger('WhatsAppMeta');
	const access = container.get(WhatsAppAccessService);
	const accounts = container.get(WhatsAppAccountsService);
	const providers = container.get(WhatsAppProviderManagerService);
	const sync = container.get(WhatsAppSyncService);
	const pool = dataSource.driver.master;
	const q = async (sql, params) => (await pool.query(sql, params)).rows;
	const one = async (sql, params) => (await q(sql, params))[0] || null;

	// ------------------------------------------------------------- the test

	/**
	 * Everything that has to be right, one check at a time, so the page can say exactly which part is
	 * wrong. Nothing is sent to any customer.
	 */
	async function test({ token, phoneNumberId, wabaId, appSecret }) {
		const checks = [];
		const found = { appId: null, phone: null };
		let dead = false; // the token itself is refused: the other checks would only repeat it
		const check = async (key, work) => {
			if (dead) return void checks.push({ key, state: 'skipped' });
			try {
				checks.push({ key, state: 'ok', info: (await work()) || null });
			} catch (error) {
				if (!(error instanceof MetaError) && !error?.getStatus) throw error;
				if (error.metaCode === 190) dead = true;
				checks.push({ key, state: 'bad', error: error.message });
			}
		};
		await check('number', async () => {
			const phone = await graph.phone(token, phoneNumberId);
			const { status } = await graph.phoneStatus(token, phoneNumberId);
			found.phone = { number: `+${String(phone.display_phone_number || '').replace(/\D/g, '')}`, name: phone.verified_name || '', quality: phone.quality_rating || null, status: status || null };
			if (status && !['CONNECTED', 'FLAGGED', 'RATE_LIMITED'].includes(status)) throw new MetaError(133010, `The number's status at Meta is ${status}`);
			return [found.phone.name, found.phone.number].filter(Boolean).join(' ');
		});
		await check('account', async () => {
			if (wabaId === phoneNumberId) throw new MetaError(100, 'The account ID and the phone number ID are the same');
			const [waba, phones] = await Promise.all([graph.waba(token, wabaId), graph.phones(token, wabaId)]);
			if (!phones.some(x => String(x.id) === phoneNumberId)) throw new MetaError(100, 'This number does not belong to this WhatsApp Business account');
			return waba.name;
		});
		await check('templates', async () => {
			const all = await graph.templates(token, wabaId);
			return String(all.filter(x => x.status === 'APPROVED').length);
		});
		await check('secret', async () => {
			const app = await graph.app(token);
			await graph.checkSecret(token, appSecret);
			found.appId = String(app.id || '') || null;
			return app.name;
		});
		return { ok: checks.every(c => c.state === 'ok'), checks, ...found };
	}

	/** What was typed, with the saved token or secret where a field was left empty. */
	async function settingsFrom(user, body) {
		const input = settingsSchema.parse(body);
		if (input.accountId) await own(user, input.accountId);
		if (input.accountId && (!input.token || !input.appSecret)) {
			const saved = await loadMeta(q, input.accountId);
			input.token ||= saved.token;
			input.appSecret ||= saved.appSecret;
		}
		if (!input.token) throw new HttpError(422, 'invalid_input', ['token']);
		if (!input.appSecret) throw new HttpError(422, 'invalid_input', ['appSecret']);
		return input;
	}

	const own = async (user, accountId, need = 'canManage') => {
		const found = await access.getAccountAccess(user, accountId, { fresh: need === 'canManage' }).catch(() => null);
		if (!found || found.account.providerName !== 'meta') throw notFound();
		if (!found[need]) throw new HttpError(403, 'forbidden');
		return found.account;
	};

	/** Connect with the saved settings. The error, if any, is kept on the number and shown on its card. */
	async function connect(accountId) {
		const live = providers.getProvider(accountId);
		if (live) await providers.disconnect(accountId).catch(() => undefined);
		await providers.connect(accountId, undefined, { userInitiated: true });
	}

	async function save(user, input) {
		const result = await test(input);
		if (!result.ok) return result;
		const taken = await one('SELECT account_id FROM wa_meta_accounts WHERE phone_number_id = $1', [input.phoneNumberId]);
		if (taken && taken.account_id !== input.accountId) throw new HttpError(409, 'meta_in_use');
		const label = input.label || result.phone.name || result.phone.number;
		const accountId = input.accountId || (await accounts.create(user, { label, providerName: 'meta' })).id;
		const row = [accountId, input.phoneNumberId, input.wabaId, result.appId, seal({ token: input.token, appSecret: input.appSecret }), `…${input.token.slice(-4)}`, siteVerifyToken(), result.phone.name, result.phone.quality];
		try {
			await q(
				`INSERT INTO wa_meta_accounts (account_id, phone_number_id, waba_id, app_id, secrets, token_hint, verify_token, verified_name, quality, tested_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
				 ON CONFLICT (account_id) DO UPDATE SET phone_number_id = $2, waba_id = $3, app_id = $4, secrets = $5, token_hint = $6, verified_name = $8, quality = $9, tested_at = now(), updated_at = now()`,
				row,
			);
		} catch (error) {
			if (!input.accountId) await accounts.remove(user, accountId).catch(() => undefined); // no half-made number is left behind
			if (error?.code === '23505') throw new HttpError(409, 'meta_in_use');
			throw error;
		}
		if (input.accountId && input.label) await q('UPDATE whatsapp_accounts SET label = $2 WHERE id = $1', [accountId, input.label]);
		// Old chats do not exist for an official number, so there is nothing to wait for.
		await q(`UPDATE whatsapp_accounts SET initial_hydrated_at = COALESCE(initial_hydrated_at, now()), phone_number = $2 WHERE id = $1`, [accountId, result.phone.number.replace(/\D/g, '')]);
		access.invalidateAccount(accountId);
		cache.delete(accountId);
		await connect(accountId);
		// Without any subscription Meta delivers nothing at all. One that exists is left alone: it may point elsewhere on purpose.
		await graph.subscriptions(input.token, input.wabaId).then(apps => (apps.length ? null : graph.subscribe(input.token, input.wabaId))).catch(error => logger.warn(`Could not subscribe ${accountId}: ${error.message}`));
		return { ...result, accountId };
	}

	// ----------------------------------------------------------- the templates

	const cache = new Map(); // account → { at, list }
	async function templatesOf(accountId, { fresh = false, meta } = {}) {
		const known = cache.get(accountId);
		if (!fresh && known && Date.now() - known.at < 60_000) return known.list;
		const settings = meta || (await loadMeta(q, accountId));
		const list = (await graph.templates(settings.token, settings.waba_id)).map(x => ({
			id: String(x.id), name: x.name, language: x.language, status: x.status, category: x.category, components: x.components || [], parameter_format: x.parameter_format || 'POSITIONAL',
			reason: x.rejected_reason && x.rejected_reason !== 'NONE' ? x.rejected_reason : null, quality: x.quality_score?.score || null,
		}));
		cache.set(accountId, { at: Date.now(), list: list.map(x => ({ ...x, usable: x.status === 'APPROVED' && canSend(x) })) });
		return cache.get(accountId).list;
	}
	/** An approved template of this number that can be sent from here. */
	async function templateOr422(accountId, templateId) {
		const found = (await templatesOf(accountId)).find(x => x.id === templateId) || (await templatesOf(accountId, { fresh: true })).find(x => x.id === templateId);
		if (!found?.usable) throw new HttpError(422, 'template_not_ready');
		return found;
	}

	/** Sends an approved template into a chat, and keeps it there as the customer reads it. */
	async function sendTemplate(user, conversationId, { template, values, media, attach = false }) {
		const { conversation, accountAccess } = await sync.assertConversationVisible(user, conversationId);
		if (!accountAccess.canUse) throw new HttpError(403, 'forbidden');
		if (!isFilled(template, values, media)) throw new HttpError(422, 'template_values');
		const provider = await sync.providerForSend(conversation.accountId);
		if (provider.name !== 'meta') throw new HttpError(409, 'not_official');
		const sent = await provider.sendTemplate(conversation.providerChatId, template, values, media);
		const kind = media && mediaOf(template)?.toLowerCase();
		try {
			const saved = await sync.persistMessage(
				conversation.accountId,
				{
					providerMessageId: sent.id, chatId: conversation.providerChatId, fromMe: true, type: attach && kind ? kind : 'text', text: textOf(template, values), timestamp: new Date(), timestampReliable: true,
					attachments: attach && kind ? [{ type: kind, fileName: media.fileName || null, providerMediaId: media.id }] : undefined,
					raw: { protocol: 'meta', id: sent.id, type: 'template', template: { name: template.name, language: template.language, category: template.category, buttons: buttonsOf(template).map(b => ({ type: b.type, text: b.text })) } },
				},
				user.id,
				false,
			);
			return { messageId: saved.id };
		} catch (error) {
			// It has left: a failure to save it must never look like a failure to send, or it would go out twice.
			logger.error(`A template was sent but not saved in chat ${conversationId}: ${error?.message || error}`);
			return { messageId: null };
		}
	}

	// ------------------------------------------------------------- the webhook

	/** Meta asks once, when the address is set, whether it is ours. */
	async function verify(url) {
		const token = url.searchParams.get('hub.verify_token') || '';
		const known = url.searchParams.get('hub.mode') === 'subscribe' && token && (token === siteVerifyToken() || (await one('SELECT 1 FROM wa_meta_accounts WHERE verify_token = $1', [token])));
		if (!known) return new Response('Forbidden', { status: 403 });
		return new Response(url.searchParams.get('hub.challenge') || '', { headers: { 'content-type': 'text/plain' } });
	}

	async function receive(request) {
		if (Number(request.headers.get('content-length')) > 5 * MB) return new Response('Too large', { status: 413 });
		const raw = Buffer.from(await request.arrayBuffer());
		let changes;
		try {
			changes = changesOf(JSON.parse(raw.toString('utf8')));
		} catch {
			return new Response('Bad request', { status: 400 });
		}
		const rows = await q('SELECT * FROM wa_meta_accounts WHERE phone_number_id = ANY($1) OR waba_id = ANY($2)', [changes.map(c => c.phoneId).filter(Boolean), changes.map(c => c.waba)]);
		// A number that is not here (removed, say): accept it, or Meta keeps trying for days.
		if (!rows.length) return Response.json({ ok: true, ignored: true });
		const signature = request.headers.get('x-hub-signature-256');
		const trusted = rows.filter(canOpen).map(open).filter(row => signedBy(row.appSecret, raw, signature));
		if (!trusted.length) {
			logger.warn('A delivery was refused: it is not signed with the app secret of this number');
			return new Response('Wrong signature', { status: 401 });
		}
		void q(`UPDATE wa_meta_accounts SET webhook_at = now() WHERE account_id = ANY($1) AND (webhook_at IS NULL OR webhook_at < now() - interval '30 seconds')`, [trusted.map(r => r.account_id)]).catch(() => undefined);
		for (const change of changes) {
			if (change.field === 'message_template_status_update') for (const row of trusted) if (row.waba_id === change.waba) cache.delete(row.account_id);
			const row = trusted.find(r => r.phone_number_id === change.phoneId);
			if (!row) continue;
			for (const event of eventsOf(change)) void pass(row.account_id, event).catch(error => logger.error(`Could not handle a ${event.type}: ${error?.message || error}`, error?.stack));
		}
		return Response.json({ ok: true });
	}

	/** On to the same code a linked device's events go through. */
	async function pass(accountId, event) {
		if (event.type === 'message_status' || event.type === 'message_edited' || event.type === 'message_deleted' || event.type === 'reaction') {
			// A receipt can arrive before the message it is about has been saved here.
			for (const wait of [0, 1000, 3000, 8000]) {
				if (wait) await new Promise(resolve => setTimeout(resolve, wait));
				if (await one('SELECT 1 FROM whatsapp_messages WHERE account_id = $1 AND provider_message_id = $2', [accountId, event.providerMessageId])) break;
			}
		}
		if (event.type !== 'reaction') return providers.handleEvent(accountId, event);
		const { providerMessageId, actorKey, emoji, at } = event;
		const others = await q(
			`SELECT r.actor_key AS "actorKey", r.emoji, r.reacted_at AS timestamp FROM whatsapp_message_reactions r JOIN whatsapp_messages m ON m.id = r.message_id WHERE m.account_id = $1 AND m.provider_message_id = $2 AND r.actor_key <> $3`,
			[accountId, providerMessageId, actorKey],
		);
		return providers.handleEvent(accountId, { type: 'message_reactions', providerMessageId, reactions: emoji ? [...others, { actorKey, emoji, timestamp: at }] : others });
	}

	// ------------------------------------------------------------------ the API

	const DAYS = 30;
	async function overview(user) {
		const { accounts: mine, accessByAccountId } = await access.loadAccessibleAccounts(user);
		const official = mine.filter(a => a.providerName === 'meta' && (a.ownerAdminId === user.id || accessByAccountId.get(a.id)?.canManage));
		const ids = official.map(a => a.id);
		const [rows, counts] = await Promise.all([
			q('SELECT * FROM wa_meta_accounts WHERE account_id = ANY($1)', [ids]),
			q(
				`SELECT account_id, count(*) FILTER (WHERE direction = 'outbound')::int AS sent, count(*) FILTER (WHERE direction = 'outbound' AND status IN ('delivered', 'read', 'played'))::int AS delivered,
				   count(*) FILTER (WHERE direction = 'outbound' AND status IN ('read', 'played'))::int AS read, count(*) FILTER (WHERE direction = 'outbound' AND status = 'failed')::int AS failed,
				   count(*) FILTER (WHERE direction = 'inbound')::int AS received
				 FROM whatsapp_messages WHERE account_id = ANY($1) AND provider_timestamp > now() - make_interval(days => $2) GROUP BY account_id`,
				[ids, DAYS],
			),
		]);
		return {
			webhookPath: WEBHOOK_PATH,
			verifyToken: siteVerifyToken(),
			days: DAYS,
			accounts: official.flatMap(a => {
				const row = rows.find(r => r.account_id === a.id);
				if (!row) return [];
				const state = providers.getProviderState(a.id);
				const readable = canOpen(row);
				return [{
					id: a.id, label: a.label, phone: a.phoneNumber ? `+${String(a.phoneNumber).replace(/\D/g, '')}` : null, name: row.verified_name, quality: row.quality,
					phoneNumberId: row.phone_number_id, wabaId: row.waba_id, tokenHint: row.token_hint, verifyToken: row.verify_token,
					state: state === 'connected' ? 'connected' : !readable ? 'elsewhere' : a.status === 'error' ? 'error' : 'off', error: a.lastError,
					testedAt: row.tested_at, webhookAt: row.webhook_at,
					counts: counts.find(c => c.account_id === a.id) || { sent: 0, delivered: 0, read: 0, failed: 0, received: 0 },
				}];
			}),
			others: mine.filter(a => a.providerName !== 'meta').length,
		};
	}

	// Employees answer chats, so the routes marked `staff` are open to them; the rest are for admins.
	const routes = [
		['GET', '', ({ user }) => overview(user)],
		['POST', '/test', async ({ user, body }) => test(await settingsFrom(user, body))],
		['POST', '/accounts', async ({ user, body }) => save(user, await settingsFrom(user, body))],
		['POST', `/accounts/${uuid}/connect`, async ({ user, params: [accountId] }) => {
			await own(user, accountId);
			await connect(accountId);
			return { ok: true };
		}],
		['POST', `/accounts/${uuid}/disconnect`, async ({ user, params: [accountId] }) => {
			await own(user, accountId);
			await providers.disconnect(accountId);
			return { ok: true };
		}],
		['DELETE', `/accounts/${uuid}`, async ({ user, params: [accountId] }) => {
			await own(user, accountId);
			await accounts.remove(user, accountId);
			cache.delete(accountId);
			return { ok: true };
		}],
		// Tell Meta to deliver this account's messages here. `replace` once the person has agreed to move them from another address.
		['POST', `/accounts/${uuid}/webhook`, async ({ user, params: [accountId], body }) => {
			await own(user, accountId);
			const input = z.object({ url: z.string().url().max(200), replace: z.boolean().default(false) }).parse(body);
			const target = new URL(input.url);
			if (target.protocol !== 'https:' || target.pathname !== WEBHOOK_PATH) throw new HttpError(422, 'needs_https');
			const meta = await loadMeta(q, accountId);
			const current = (await graph.subscriptions(meta.token, meta.waba_id)).find(x => !meta.app_id || String(x.whatsapp_business_api_data?.id) === meta.app_id)?.override_callback_uri;
			if (current && current !== input.url && !input.replace) throw new HttpError(409, 'webhook_elsewhere', current);
			await graph.subscribe(meta.token, meta.waba_id, { url: input.url, token: meta.verify_token });
			return { ok: true };
		}],

		['GET', `/accounts/${uuid}/templates`, async ({ user, params: [accountId], url }) => {
			await own(user, accountId, 'canUse');
			return { templates: await templatesOf(accountId, { fresh: url.searchParams.has('fresh') }) };
		}, 'staff'],
		['POST', `/accounts/${uuid}/templates`, async ({ user, params: [accountId], body }) => {
			await own(user, accountId);
			const { draft } = readDraft(body);
			const meta = await loadMeta(q, accountId);
			const made = await graph.createTemplate(meta.token, meta.waba_id, { name: draft.name, language: draft.language, category: draft.category, components: componentsOf(draft) });
			cache.delete(accountId);
			return { id: String(made.id), status: made.status, category: made.category };
		}],
		['PUT', `/accounts/${uuid}/templates/(\\d+)`, async ({ user, params: [accountId, templateId], body }) => {
			await own(user, accountId);
			const { draft } = readDraft(body);
			const meta = await loadMeta(q, accountId);
			const before = (await templatesOf(accountId, { fresh: true, meta })).find(x => x.id === templateId);
			if (!before) throw notFound();
			// Meta does not let an approved template change its category.
			await graph.editTemplate(meta.token, templateId, { components: componentsOf(draft), ...(before.status === 'APPROVED' ? {} : { category: draft.category }) });
			cache.delete(accountId);
			return { ok: true };
		}],
		['DELETE', `/accounts/${uuid}/templates/(\\d+)`, async ({ user, params: [accountId, templateId] }) => {
			await own(user, accountId);
			const meta = await loadMeta(q, accountId);
			const before = (await templatesOf(accountId, { fresh: true, meta })).find(x => x.id === templateId);
			if (!before) throw notFound();
			await graph.deleteTemplate(meta.token, meta.waba_id, before);
			cache.delete(accountId);
			return { ok: true };
		}],
		// The body is the file itself. for=sample: the example in a new template; otherwise the file customers get.
		['FILE', `/accounts/${uuid}/files`, async ({ user, params: [accountId], url, file, type }) => {
			const sample = url.searchParams.get('for') === 'sample';
			await own(user, accountId, sample ? 'canManage' : 'canUse');
			if (!FILES[type]) throw new HttpError(422, 'file_kind');
			if (!file.length || file.length > FILES[type]) throw new HttpError(413, 'file_size', String(FILES[type] / MB));
			const name = (url.searchParams.get('name') || 'file').replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 150);
			const meta = await loadMeta(q, accountId);
			if (!sample) return { id: await graph.uploadMedia(meta.token, meta.phone_number_id, file, type, name), fileName: name };
			if (!meta.app_id) throw new HttpError(409, 'meta_test_again');
			return { handle: await graph.uploadSample(meta.token, meta.app_id, file, type, name), fileName: name };
		}, 'staff'],

		/** For the chat screen: may this customer be written to freely, and until when? */
		['GET', `/chats/${uuid}`, async ({ user, params: [conversationId] }) => {
			const { conversation } = await sync.assertConversationVisible(user, conversationId);
			const provider = providers.getProvider(conversation.accountId);
			if (provider?.name !== 'meta') return { official: false };
			return { official: true, until: await provider.freeUntil(conversation.providerChatId) };
		}, 'staff'],
		['POST', `/chats/${uuid}/template`, async ({ user, params: [conversationId], body }) => {
			const input = z.object({ templateId: z.string(), values: z.record(z.string().max(60), z.string().max(1024)).default({}), media: mediaSchema }).parse(body);
			const { conversation } = await sync.assertConversationVisible(user, conversationId);
			const template = await templateOr422(conversation.accountId, input.templateId);
			await sendTemplate(user, conversationId, { template, values: Object.fromEntries(Object.entries(input.values).map(([k, v]) => [k, cleanValue(v)])), media: input.media, attach: true });
			return { ok: true };
		}, 'staff'],
	].map(([method, path, handler, who]) => ({ method, pattern: new RegExp(`^${path}$`), handler, staff: who === 'staff' }));

	function readDraft(body) {
		const draft = draftSchema.parse(body);
		const { errors } = checkDraft(draft);
		if (errors.length) throw new HttpError(422, 'template_rules', errors);
		return { draft };
	}

	/** Answers /api/v1/joe13/meta…; the webhook is public, the rest needs the dashboard's session. */
	async function handle(request, url, authenticate) {
		const path = url.pathname.replace(/^\/api\/v1\/joe13\/meta/, '').replace(/\/+$/, '');
		if (path === '/webhook') return request.method === 'GET' ? verify(url) : request.method === 'POST' ? receive(request) : new Response(null, { status: 405 });
		const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
		try {
			const upload = request.method === 'POST' && /\/files$/.test(path);
			const route = routes.find(r => r.method === (upload ? 'FILE' : request.method) && r.pattern.test(path));
			if (!route) throw notFound();
			if (request.method !== 'GET' && request.headers.get('sec-fetch-site') === 'cross-site') throw new HttpError(403, 'forbidden');
			const user = await authenticate();
			if (!user) throw new HttpError(401, 'unauthorized');
			if (!access.isEligibleStaff(user) || (user.role === 'coach' && !route.staff)) throw new HttpError(403, 'no_access');
			const ask = { user, url, params: route.pattern.exec(path).slice(1) };
			if (upload) {
				if (Number(request.headers.get('content-length')) > 30 * MB) throw new HttpError(413, 'file_size', '30');
				ask.type = String(request.headers.get('content-type') || '').split(';')[0].toLowerCase();
				ask.file = Buffer.from(await request.arrayBuffer());
			} else if (request.method !== 'GET') {
				try {
					ask.body = JSON.parse((await request.text()) || 'null');
				} catch {
					throw new HttpError(400, 'bad_json');
				}
			}
			return json(await route.handler(ask));
		} catch (error) {
			if (error instanceof HttpError) return json({ error: error.message, detail: error.detail }, error.status);
			if (error instanceof z.ZodError) return json({ error: 'invalid_input', detail: error.issues.map(i => i.path.join('.')) }, 422);
			if (error?.getStatus) {
				const code = error.getResponse?.()?.code;
				return json({ error: code === 'META_OTHER_SERVER' ? 'meta_other_server' : ['META_UNREACHABLE', 'META_NO_ANSWER'].includes(code) ? 'meta_unreachable' : 'whatsapp', detail: error.message }, error.getStatus());
			}
			logger.error(`Request failed: ${error?.message || error}`, error?.stack);
			return json({ error: 'server_error' }, 500);
		}
	}

	return { handle, sendTemplate, templateOr422 };
}

/** The table must exist before the numbers are connected at start. */
export async function prepareMetaTable(dataSource) {
	const client = await dataSource.driver.master.connect();
	try {
		await client.query('BEGIN');
		await client.query('SELECT pg_advisory_xact_lock(130013)');
		await client.query(SCHEMA);
		await client.query('COMMIT');
	} catch (error) {
		await client.query('ROLLBACK').catch(() => undefined);
		throw error;
	} finally {
		client.release();
	}
}
