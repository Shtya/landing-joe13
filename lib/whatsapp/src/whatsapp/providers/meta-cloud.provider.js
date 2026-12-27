// JOE13: an official WhatsApp Business number (Meta Cloud API) behind the same interface as the
// linked devices, so chats, media, campaigns and reports treat both alike. There is no socket:
// sending is a request to Meta, and what customers write arrives at the webhook (joe13/meta).
import { promises as fs } from 'fs';
import * as path from 'path';
import { BadRequestException, Logger } from '../../../runtime/nest-common.js';
import { graph, MetaError } from '../../../joe13/meta/graph.js';
import { isTokenProblem } from '../../../joe13/meta/errors.js';
import { payloadOf } from '../../../joe13/meta/template.js';

const DAY = 24 * 3600 * 1000;
const MB = 1024 * 1024;
const KINDS = [
	['image', /^image\/(jpeg|png)$/, 5 * MB],
	['video', /^video\/(mp4|3gpp?)$/, 16 * MB],
	['audio', /^audio\/(aac|mp4|mpeg|amr|ogg)$/, 16 * MB],
];

export class MetaCloudProvider {
	/** @param run (sql, params) => rows. @param load () => the number's settings with readable secrets. */
	constructor(accountId, { run, load }) {
		this.accountId = accountId;
		this.name = 'meta';
		this.run = run;
		this.load = load;
		this.state = 'disconnected';
		this.settings = null;
		this.listeners = new Set();
		this.logger = new Logger(MetaCloudProvider.name);
		this.capabilities = {
			qr: false, history: false, contacts: false, groups: false, groupParticipants: false, mediaDownload: true,
			statusFetch: false, statusPublish: false, statusView: false, reactions: true, messageActions: true, official: true,
		};
	}
	getState() {
		return this.state;
	}
	getQr() {
		return null;
	}
	getPairingCode() {
		return null;
	}
	onEvent(listener) {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	}
	emit(event) {
		for (const listener of this.listeners) Promise.resolve(listener(event)).catch(error => this.logger.error(`Event failed: ${error?.message || error}`));
	}
	setState(state, more = {}) {
		if (this.state === state) return;
		this.state = state;
		this.emit({ type: 'connection', status: state, ...more });
	}

	async connect() {
		this.state = 'connecting';
		try {
			this.settings = await this.load();
			const phone = await graph.phone(this.settings.token, this.settings.phone_number_id).catch(error => {
				// Meta is out of reach, not refusing: the saved details are still good.
				if (error instanceof MetaError) throw error;
				this.logger.warn(`${error.message}; using the saved details of ${this.accountId}`);
				return null;
			});
			if (phone) {
				await this.run('UPDATE wa_meta_accounts SET verified_name = $2, quality = $3, tested_at = now() WHERE account_id = $1', [this.accountId, phone.verified_name || null, phone.quality_rating || null]);
			}
			this.setState('connected', phone ? { phoneNumber: String(phone.display_phone_number || '').replace(/\D/g, '') } : {});
		} catch (error) {
			this.state = 'error';
			throw error;
		}
	}
	/** Says nothing: the manager records a pause itself, and a server that stops must not leave the number marked off. */
	async disconnect() {
		this.settings = null;
		this.state = 'disconnected';
	}
	async logout() {
		await this.disconnect();
	}

	/** One request to Meta. A dead token turns the number off, so nothing keeps trying with it. */
	async ask(work) {
		if (!this.settings) throw new BadRequestException('WhatsApp account is not connected');
		try {
			return await work(this.settings.token, this.settings.phone_number_id);
		} catch (error) {
			if (error instanceof MetaError && isTokenProblem(error.metaCode)) this.setState('error', { error: error.message });
			throw error;
		}
	}

	// ------------------------------------------------------------------ sending

	/** The newest message this customer wrote: { id, at, userId }. */
	async lastInbound(chatId) {
		const [row] = await this.run(
			`SELECT m.provider_message_id AS id, m.provider_timestamp AS at, m.raw->>'userId' AS "userId" FROM whatsapp_messages m JOIN whatsapp_conversations c ON c.id = m.conversation_id
			 WHERE c.account_id = $1 AND c.provider_chat_id = $2 AND m.direction = 'inbound' ORDER BY m.provider_timestamp DESC LIMIT 1`,
			[this.accountId, chatId],
		);
		return row || null;
	}
	/** Until when this customer may be written to freely; null when only a template is allowed. */
	async freeUntil(chatId) {
		const last = await this.lastInbound(chatId);
		const until = last ? new Date(last.at).getTime() + DAY : 0;
		return until > Date.now() ? new Date(until) : null;
	}
	/** Who to send to. Someone who hides their phone behind a username is reached by Meta's own id for them. */
	async recipient(chatId) {
		const id = String(chatId || '');
		if (id.endsWith('@lid')) {
			const userId = (await this.lastInbound(id))?.userId;
			if (!userId) throw new BadRequestException('This customer hides their phone number and has not written to this number');
			return { recipient: userId };
		}
		const digits = id.split('@')[0].split(':')[0].replace(/\D/g, '');
		if (!digits || id.endsWith('@g.us')) throw new BadRequestException('An official number sends to people only, not to groups');
		return { to: digits };
	}
	async deliver(chatId, message, quotedId) {
		if (message.type !== 'template' && !(await this.freeUntil(chatId))) {
			throw new MetaError(131047, 'More than 24 hours have passed since the customer last wrote. Send an approved template.', 409);
		}
		const to = await this.recipient(chatId);
		const id = await this.ask((token, phone) => graph.send(token, phone, to, { ...message, ...(quotedId ? { context: { message_id: quotedId } } : {}) }));
		return { id, protocol: 'meta', type: message.type };
	}
	sendText(chatId, text, quote) {
		return this.deliver(chatId, { type: 'text', text: { preview_url: true, body: text } }, quote?.quotedProviderMessageId);
	}
	sendTemplate(chatId, template, values, media) {
		return this.deliver(chatId, { type: 'template', template: payloadOf(template, values, media) });
	}
	async sendMedia(chatId, file, options = {}) {
		const type = String(options.mimeType || 'application/octet-stream').split(';')[0].trim().toLowerCase();
		const kind = options.isSticker ? 'sticker' : options.isVoice ? 'audio' : KINDS.find(([, test]) => test.test(type))?.[0] || 'document';
		const { size } = await fs.stat(file);
		const most = kind === 'sticker' ? MB / 2 : KINDS.find(([name]) => name === kind)?.[2] || 100 * MB;
		if (size > most) throw new MetaError(131053, `The file is larger than ${most / MB} MB, the most Meta takes for this kind`, 413);
		if (!(await this.freeUntil(chatId))) throw new MetaError(131047, 'More than 24 hours have passed since the customer last wrote. Send an approved template.', 409);
		const name = options.fileName || path.basename(file);
		const id = await this.ask((token, phone) => graph.uploadMedia(token, phone, file, options.isVoice ? 'audio/ogg' : type, name));
		const media = { id };
		if (options.caption && ['image', 'video', 'document'].includes(kind)) media.caption = options.caption;
		if (kind === 'document') media.filename = name;
		if (options.isVoice) media.voice = true;
		return this.deliver(chatId, { type: kind, [kind]: media }, options.quotedProviderMessageId);
	}
	sendContact(chatId, { displayName, phoneNumber, waId }) {
		const digits = String(waId || phoneNumber).split('@')[0].replace(/\D/g, '');
		return this.deliver(chatId, { type: 'contacts', contacts: [{ name: { formatted_name: displayName, first_name: displayName }, phones: [{ phone: `+${digits}`, type: 'CELL', wa_id: digits }] }] });
	}
	async sendReaction(messageId, emoji, { chatId }) {
		await this.deliver(chatId, { type: 'reaction', reaction: { message_id: messageId, emoji: emoji || '' } });
	}
	/** Meta reports one reaction at a time; the others are the ones already saved. */
	async getReactions(messageId) {
		const rows = await this.run(
			`SELECT r.actor_key, r.emoji, r.reacted_at FROM whatsapp_message_reactions r JOIN whatsapp_messages m ON m.id = r.message_id WHERE m.account_id = $1 AND m.provider_message_id = $2`,
			[this.accountId, messageId],
		);
		return rows.map(r => ({ actorKey: r.actor_key, emoji: r.emoji, timestamp: r.reacted_at }));
	}
	async markChatRead(chatId) {
		const last = await this.lastInbound(chatId);
		if (last) await this.ask((token, phone) => graph.markRead(token, phone, last.id));
	}
	async deleteMessage(chatId, messageId, mode) {
		if (mode === 'everyone') throw new BadRequestException('Official WhatsApp (Meta) does not allow deleting a sent message for everyone');
	}
	async forwardMessage() {
		throw new BadRequestException('Official WhatsApp (Meta) does not forward messages. Use Share instead.');
	}

	// ------------------------------------------------------------------ reading

	downloadMedia(mediaId, options = {}) {
		if (!/^\d+$/.test(String(mediaId))) throw new BadRequestException('Meta does not keep a copy of this file');
		return this.ask(token => graph.downloadMedia(token, mediaId, options.toFile));
	}
	/** Meta has no such check: it reports a number that is not on WhatsApp after sending. */
	async checkWhatsAppNumbers(numbers) {
		return numbers.map(number => ({ exists: true, chatId: `${String(number).replace(/\D/g, '')}@c.us` }));
	}
	async getChats() {
		return [];
	}
	async getContacts() {
		return [];
	}
	async getGroups() {
		return [];
	}
	async getMessages() {
		return [];
	}
	isHistoryReady() {
		return true;
	}
	getOwnJids() {
		return [];
	}
}
