// What Meta sends to our address: customers' messages, delivery receipts, reactions. Turned into
// the same events a linked device gives, so the chats and campaigns handle both alike.
// From QSC (webhook.ts, ingest-parse.ts) and Elite Gate (whatsapp-webhook.controller.ts).
import { createHmac, timingSafeEqual } from 'crypto';

/** Meta signs the exact bytes it sent with the app's secret. */
export function signedBy(secret, raw, header) {
	const given = /^sha256=([0-9a-f]{64})$/i.exec(header || '')?.[1];
	if (!given || !secret) return false;
	return timingSafeEqual(Buffer.from(given, 'hex'), createHmac('sha256', secret).update(raw).digest());
}

/** [{ waba, phoneId, field, value }] for every change in one delivery. */
export const changesOf = payload =>
	(Array.isArray(payload?.entry) ? payload.entry : []).flatMap(entry =>
		(Array.isArray(entry?.changes) ? entry.changes : []).map(change => ({
			waba: String(entry.id || ''),
			phoneId: change?.value?.metadata?.phone_number_id ? String(change.value.metadata.phone_number_id) : null,
			field: String(change?.field || ''),
			value: change?.value || {},
		})),
	);

const digits = value => String(value || '').replace(/\D/g, '');
/** The chat of a person. When they hide their phone behind a username, Meta's own id for them names it. */
const chatIdOf = (phone, userId) => (digits(phone) ? `${digits(phone)}@c.us` : digits(userId) ? `${digits(userId)}@lid` : null);
const timeOf = seconds => (Number(seconds) > 0 ? new Date(Number(seconds) * 1000) : new Date());

const MEDIA = { image: 'image', video: 'video', audio: 'audio', document: 'document', sticker: 'sticker' };

function content(message) {
	const { type } = message;
	if (type === 'text') return { type: 'text', text: message.text?.body || '' };
	if (type === 'button') return { type: 'text', text: message.button?.text || message.button?.payload || '' };
	if (type === 'interactive') {
		const reply = message.interactive?.button_reply || message.interactive?.list_reply;
		return { type: 'text', text: [reply?.title, reply?.description].filter(Boolean).join('\n') || message.interactive?.nfm_reply?.body || '' };
	}
	if (MEDIA[type]) {
		const media = message[type] || {};
		const kind = type === 'audio' && media.voice ? 'ptt' : MEDIA[type];
		return {
			type: kind,
			text: media.caption || null,
			attachments: media.id ? [{ type: kind, mimeType: media.mime_type || null, fileName: media.filename || null, providerMediaId: String(media.id) }] : [],
		};
	}
	if (type === 'location') {
		const { latitude, longitude, name, address } = message.location || {};
		return { type: 'location', text: [name, address].filter(Boolean).join('\n') || null, location: { latitude, longitude, name: name || null, address: address || null } };
	}
	if (type === 'contacts') {
		const card = message.contacts?.[0] || {};
		const displayName = card.name?.formatted_name || '';
		return { type: 'contact', text: displayName, raw: { sharedContact: { displayName, phones: (card.phones || []).map(x => ({ phone: x.phone || '', waId: x.wa_id || null, label: x.type || null })) } } };
	}
	if (type === 'order') return { type: 'text', text: [`🛒 ${(message.order?.product_items || []).length}`, message.order?.text].filter(Boolean).join('\n') };
	if (type === 'system') return { type: 'notice', text: message.system?.body || '' };
	return { type: 'unsupported', text: null };
}

/**
 * The events of one change. A reaction comes as { type: 'reaction' }: Meta reports only that one,
 * and the caller adds it to those already saved.
 */
export function eventsOf({ field, value }) {
	const events = [];
	const people = new Map();
	for (const person of value.contacts || []) for (const id of [person.wa_id, person.user_id]) if (id) people.set(String(id), person);

	const add = (message, fromMe) => {
		const id = String(message.id || '');
		const phone = fromMe ? message.to : message.from;
		const userId = fromMe ? message.to_user_id : message.from_user_id;
		const chatId = chatIdOf(phone, userId);
		if (!id || !chatId) return;
		const name = people.get(String(phone))?.profile?.name || people.get(String(userId))?.profile?.name || null;
		if (message.type === 'reaction') return void events.push({ type: 'reaction', providerMessageId: message.reaction?.message_id, actorKey: fromMe ? 'me' : chatId, emoji: message.reaction?.emoji || '', at: timeOf(message.timestamp) });
		if (message.type === 'revoke') return void events.push({ type: 'message_deleted', providerMessageId: message.revoke?.original_message_id, mode: 'everyone' });
		if (message.type === 'edit') {
			const edited = content(message.edit?.message || {});
			return void events.push({ type: 'message_edited', providerMessageId: message.edit?.original_message_id, text: edited.text || '', editedAt: timeOf(message.timestamp), fromMe });
		}
		const { raw, ...rest } = content(message);
		events.push({
			type: 'message',
			message: {
				providerMessageId: id, chatId, fromMe, ...rest,
				timestamp: timeOf(message.timestamp), timestampReliable: true,
				senderWaId: fromMe ? null : chatId, contactName: fromMe ? null : name,
				quotedProviderMessageId: message.context?.id || null,
				isForwarded: Boolean(message.context?.forwarded || message.context?.frequently_forwarded),
				raw: {
					protocol: 'meta', id, type: message.type, timestamp: Number(message.timestamp) || undefined, pushName: name || undefined, userId: userId || undefined,
					// Where a click-to-WhatsApp ad brought them from.
					...(message.referral ? { referral: { headline: message.referral.headline, url: message.referral.source_url } } : {}),
					...(rest.type === 'unsupported' ? { error: message.errors?.[0]?.title } : {}), ...raw,
				},
			},
		});
	};

	if (field === 'messages') {
		for (const message of value.messages || []) add(message, false);
		for (const status of value.statuses || []) {
			if (!['sent', 'delivered', 'read', 'played', 'failed'].includes(status.status)) continue;
			events.push({ type: 'message_status', providerMessageId: String(status.id), status: status.status, errorCode: status.errors?.[0]?.code ?? null });
		}
	}
	// Written on the phone, for a number that uses the WhatsApp Business app and Meta's API together.
	if (field === 'smb_message_echoes') for (const message of value.message_echoes || []) add(message, true);
	return events;
}
