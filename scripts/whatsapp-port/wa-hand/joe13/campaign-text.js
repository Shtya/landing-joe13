// The message of a WhatsApp campaign. Shared by the server (what is sent) and the dashboard (the preview).

export const MAX_TEXT = 4000;
const NAME = /\{\s*(?:name|الاسم)\s*\}/gi;

export const usesName = text => new RegExp(NAME.source, 'i').test(text || '');

/** Without a name, "Hello {name}," becomes "Hello," with no gap left behind. */
export function render(body, { name } = {}) {
	const clean = String(name || '').trim();
	let text = String(body || '');
	text = clean ? text.replace(NAME, () => clean) : text.replace(new RegExp(`[ \\t]*${NAME.source}`, 'gi'), '').replace(/^[ \t]+/gm, '');
	return text.trim();
}

const STOP = new Set(['stop', 'unsubscribe', 'ايقاف', 'الغاء الاشتراك', 'توقف', 'اوقف', 'وقف', 'لا ترسل', 'لا ترسلوا', 'متبعتش', 'ما تبعتش', 'لا تراسلني', 'ازاله', 'stop messages']);
/** The whole reply asks to stop; a sentence that merely contains the word does not count. */
export const asksToStop = text =>
	STOP.has(
		String(text || '')
			.toLowerCase()
			.replace(/[\u064b-\u0652\u0640]/g, '')
			.replace(/[أإآ]/g, 'ا')
			.replace(/ة/g, 'ه')
			.replace(/[^\p{L}\p{N}\s]/gu, ' ')
			.replace(/\s+/g, ' ')
			.trim(),
	);
