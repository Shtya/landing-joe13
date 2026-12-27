// Message templates of an official WhatsApp number: which variables one has, what the customer
// sees once they are filled in, what Meta must be sent, and the rules checked before a new one goes
// for review. From QSC (template-payload.ts, messaging.ts) and Elite Gate (template-validation.util.ts).
// Shared by the server and the dashboard.

const VAR = /\{\{\s*([^{}]+?)\s*\}\}/g;
export const varsIn = text => [...new Set([...String(text || '').matchAll(VAR)].map(m => m[1]))];
export const LIMITS = { name: 512, header: 60, body: 1024, footer: 60, button: 25, buttons: 10 };
export const MEDIA = ['IMAGE', 'VIDEO', 'DOCUMENT'];

const upper = value => String(value || '').toUpperCase();
const part = (template, type) => (template?.components || []).find(c => upper(c.type) === type);
export const headerOf = template => part(template, 'HEADER');
export const bodyOf = template => part(template, 'BODY')?.text || '';
export const footerOf = template => part(template, 'FOOTER')?.text || '';
export const buttonsOf = template => part(template, 'BUTTONS')?.buttons || [];
/** 'IMAGE', 'VIDEO' or 'DOCUMENT' when the template opens with a file that must be sent with it. */
export const mediaOf = template => {
	const format = upper(headerOf(template)?.format);
	return MEDIA.includes(format) ? format : null;
};

/** Templates that need something this dashboard cannot fill in: login codes, carousels, catalogues, timed offers. */
export function canSend(template) {
	if (upper(template.category) === 'AUTHENTICATION') return false;
	const known = ['HEADER', 'BODY', 'FOOTER', 'BUTTONS'];
	if ((template.components || []).some(c => !known.includes(upper(c.type)))) return false;
	const format = upper(headerOf(template)?.format || 'TEXT');
	if (format !== 'TEXT' && !MEDIA.includes(format)) return false;
	return buttonsOf(template).every(b => ['QUICK_REPLY', 'URL', 'PHONE_NUMBER', 'COPY_CODE'].includes(upper(b.type)));
}

const sampleOf = (example, at, token) => {
	const named = example?.body_text_named_params || example?.header_text_named_params;
	if (named) return named.find(x => x.param_name === token)?.example || '';
	const list = example?.body_text?.[0] || example?.header_text || [];
	return (Array.isArray(list) ? list[at] : at === 0 ? list : '') || '';
};

/** Everything to fill in: [{ key: 'body:1', part, token, sample, text }]. */
export function slotsOf(template) {
	const slots = [];
	const header = headerOf(template);
	if (upper(header?.format) === 'TEXT') varsIn(header.text).forEach((token, i) => slots.push({ key: `header:${token}`, part: 'header', token, sample: sampleOf(header.example, i, token) }));
	const body = part(template, 'BODY');
	varsIn(body?.text).forEach((token, i) => slots.push({ key: `body:${token}`, part: 'body', token, sample: sampleOf(body.example, i, token) }));
	buttonsOf(template).forEach((button, index) => {
		const type = upper(button.type);
		if (type === 'URL' && varsIn(button.url).length) slots.push({ key: `button:${index}`, part: 'button', index, token: varsIn(button.url)[0], sample: '', text: button.text, url: button.url });
		if (type === 'COPY_CODE') slots.push({ key: `button:${index}`, part: 'code', index, token: '1', sample: [].concat(button.example || '')[0] || '', text: button.text });
	});
	return slots;
}

/** Meta refuses a value with line breaks, tabs or long gaps. */
export const cleanValue = value => String(value ?? '').replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim();
export const put = (text, value) => String(text || '').replace(VAR, (whole, token) => value(token) || whole);

/** What the customer reads. A value that is not filled in yet stays as {{1}}. */
export function textOf(template, values = {}) {
	const header = headerOf(template);
	return [upper(header?.format) === 'TEXT' ? put(header.text, token => values[`header:${token}`]) : '', put(bodyOf(template), token => values[`body:${token}`]), footerOf(template)].filter(Boolean).join('\n\n');
}

export const isFilled = (template, values = {}, media = null) => slotsOf(template).every(s => cleanValue(values[s.key])) && (!mediaOf(template) || Boolean(media?.id));

/** What Meta is sent beside the template's name. */
export function payloadOf(template, values = {}, media = null) {
	const named = upper(template.parameter_format) === 'NAMED';
	const param = slot => ({ type: 'text', ...(named ? { parameter_name: slot.token } : {}), text: cleanValue(values[slot.key]) });
	const slots = slotsOf(template);
	const components = [];
	const format = mediaOf(template);
	if (format) {
		const kind = format.toLowerCase();
		components.push({ type: 'header', parameters: [{ type: kind, [kind]: { id: media.id, ...(kind === 'document' && media.fileName ? { filename: media.fileName } : {}) } }] });
	} else if (slots.some(s => s.part === 'header')) components.push({ type: 'header', parameters: slots.filter(s => s.part === 'header').map(param) });
	if (slots.some(s => s.part === 'body')) components.push({ type: 'body', parameters: slots.filter(s => s.part === 'body').map(param) });
	for (const slot of slots) {
		if (slot.part === 'button') components.push({ type: 'button', sub_type: 'url', index: String(slot.index), parameters: [{ type: 'text', text: cleanValue(values[slot.key]) }] });
		if (slot.part === 'code') components.push({ type: 'button', sub_type: 'copy_code', index: String(slot.index), parameters: [{ type: 'coupon_code', coupon_code: cleanValue(values[slot.key]) }] });
	}
	return { name: template.name, language: { code: template.language }, ...(components.length ? { components } : {}) };
}

/** A campaign's choices for the variables, for one person: { 'body:1': { kind: 'name' | 'column', text, column } }. `text` is used when the person has no value. */
export function valuesFor(fill = {}, person = {}) {
	const values = {};
	for (const [key, choice] of Object.entries(fill)) {
		const own = choice.kind === 'name' ? person.name : choice.kind === 'column' ? person.vars?.[choice.column] : '';
		values[key] = cleanValue(own) || cleanValue(choice.text);
	}
	return values;
}

// ------------------------------------------------------- making a new template

const NUMBERED = /^\d+$/;
const SHORTENERS = /^(?:www\.)?(bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|rb\.gy|is\.gd|ow\.ly|shorturl\.at|tiny\.cc|rebrand\.ly)$/i;
const PROMO = /(عرض خاص|عروض|خصم|خصومات|تخفيض|حصري|لفترة محدودة|سارع|لا تفوت|مجان|هدية|احجز الآن|كاش باك|\boffer\b|\bdiscount\b|\bsale\b|\bpromo|\bfree\b|limited time)/i;
const CODE = /(verification code|one[- ]time (pass|code)|\botp\b|passcode|login code|(كود|رمز) (التحقق|التفعيل|الدخول)|رمز التأكيد)/i;

/**
 * Meta's rules, checked before it is asked, so a template it would refuse is fixed here.
 * draft: { name, language, category, header: { format, text, sample, handle }, body, samples, footer, buttons: [{ type, text, url, sample, phone }] }
 * Returns { errors, warnings }: lists of [Arabic, English].
 */
export function checkDraft(draft) {
	const errors = [];
	const warnings = [];
	const size = text => [...String(text || '')].length;
	const header = draft.header || {};
	const body = String(draft.body || '').trim();
	if (!/^[a-z0-9_]{1,512}$/.test(draft.name || '')) errors.push(['اسم القالب: حروف إنجليزية صغيرة وأرقام وشرطة سفلية فقط، مثل summer_offer.', 'Template name: only small English letters, digits and underscores, like summer_offer.']);
	if (!body) errors.push(['اكتب نص الرسالة.', 'Write the message text.']);
	if (size(body) > LIMITS.body) errors.push([`نص الرسالة أطول من ${LIMITS.body} حرف.`, `The message is longer than ${LIMITS.body} characters.`]);
	if (header.format === 'TEXT' && !header.text?.trim()) errors.push(['اكتب عنوان الرسالة أو اختر «بدون».', 'Write the header, or choose none.']);
	if (header.format === 'TEXT' && size(header.text) > LIMITS.header) errors.push([`العنوان أطول من ${LIMITS.header} حرف.`, `The header is longer than ${LIMITS.header} characters.`]);
	if (MEDIA.includes(header.format) && !header.handle) errors.push(['ارفع ملفًا كمثال للعنوان.', 'Upload a sample file for the header.']);
	if (size(draft.footer) > LIMITS.footer) errors.push([`التذييل أطول من ${LIMITS.footer} حرف.`, `The footer is longer than ${LIMITS.footer} characters.`]);
	if (varsIn(draft.footer).length) errors.push(['التذييل لا يقبل متغيرات.', 'The footer cannot have variables.']);

	const variables = (text, samples, ar, en) => {
		const tokens = varsIn(text);
		if (!tokens.length) return;
		const at = text.trim();
		if (tokens.some(x => !NUMBERED.test(x))) return void errors.push([`${ar}: استخدم متغيرات مرقمة مثل {{1}}.`, `${en}: use numbered variables such as {{1}}.`]);
		if (tokens.map(Number).sort((a, b) => a - b).some((n, i) => n !== i + 1)) errors.push([`${ar}: ابدأ المتغيرات من {{1}} بالترتيب وبدون فجوات.`, `${en}: number the variables from {{1}} with no gaps.`]);
		if (/^\{\{[^}]*\}\}|\{\{[^}]*\}\}$/.test(at)) errors.push([`${ar}: لا يبدأ النص ولا ينتهي بمتغير. أضف كلمة قبله أو بعده.`, `${en}: the text cannot begin or end with a variable. Add a word before or after it.`]);
		if (/\}\}\s*\{\{/.test(at)) errors.push([`${ar}: افصل بين المتغيرين بكلام ثابت.`, `${en}: put fixed words between two variables.`]);
		if (tokens.some((x, i) => !cleanValue(samples?.[i]))) errors.push([`${ar}: اكتب مثالًا لكل متغير، فالمراجعة تحتاجه.`, `${en}: write an example for each variable; the review needs it.`]);
		const words = at.replace(VAR, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
		if (words < tokens.length * 2) warnings.push([`${ar}: المتغيرات كثيرة بالنسبة لطول النص، وقد ترفضه Meta.`, `${en}: there are many variables for such a short text; Meta may refuse it.`]);
	};
	if (header.format === 'TEXT') {
		variables(String(header.text || ''), [header.sample], 'العنوان', 'Header');
		if (varsIn(header.text).length > 1) errors.push(['العنوان يقبل متغيرًا واحدًا فقط.', 'The header takes one variable only.']);
	}
	variables(body, draft.samples, 'نص الرسالة', 'Message');

	const buttons = draft.buttons || [];
	const many = type => buttons.filter(b => b.type === type).length;
	if (buttons.length > LIMITS.buttons) errors.push([`أكثر عدد للأزرار ${LIMITS.buttons}.`, `There can be ${LIMITS.buttons} buttons at most.`]);
	if (many('URL') > 2) errors.push(['زرّا رابط على الأكثر.', 'Two link buttons at most.']);
	if (many('PHONE_NUMBER') > 1) errors.push(['زر اتصال واحد على الأكثر.', 'One call button at most.']);
	buttons.forEach((button, i) => {
		const [ar, en] = [`الزر ${i + 1}`, `Button ${i + 1}`];
		if (!button.text?.trim()) errors.push([`${ar}: اكتب نص الزر.`, `${en}: write its text.`]);
		if (size(button.text) > LIMITS.button) errors.push([`${ar}: النص أطول من ${LIMITS.button} حرف.`, `${en}: its text is longer than ${LIMITS.button} characters.`]);
		if (button.type === 'PHONE_NUMBER' && String(button.phone || '').replace(/\D/g, '').length < 8) errors.push([`${ar}: اكتب الرقم بمفتاح الدولة.`, `${en}: write the number with its country code.`]);
		if (button.type !== 'URL') return;
		let host = '';
		try {
			const url = new URL(String(button.url || '').replace(VAR, 'x'));
			if (url.protocol !== 'https:') throw new Error();
			host = url.hostname;
		} catch {
			return void errors.push([`${ar}: الرابط يجب أن يبدأ بـ https://`, `${en}: the link must begin with https://`]);
		}
		if (SHORTENERS.test(host)) errors.push([`${ar}: ترفض Meta الروابط المختصرة. استخدم الرابط الكامل.`, `${en}: Meta refuses short links. Use the full one.`]);
		if (/(^|\.)(wa\.me|whatsapp\.com)$/i.test(host)) warnings.push([`${ar}: روابط واتساب داخل الأزرار تُرفض كثيرًا.`, `${en}: links to WhatsApp in buttons are often refused.`]);
		const tokens = varsIn(button.url);
		if (tokens.length && (tokens.length > 1 || tokens[0] !== '1' || !/\{\{\s*1\s*\}\}$/.test(button.url))) errors.push([`${ar}: يقبل الرابط متغيرًا واحدًا {{1}} في آخره.`, `${en}: a link takes one variable, {{1}}, at its end.`]);
		if (tokens.length && !cleanValue(button.sample)) errors.push([`${ar}: اكتب مثالًا لنهاية الرابط.`, `${en}: write an example for the end of the link.`]);
	});
	const all = `${header.text || ''} ${body}`;
	if (CODE.test(all)) warnings.push(['رسائل رموز التحقق لها نوع خاص عند Meta، وسترفضها بهذا الشكل غالبًا.', 'Meta has a separate kind for verification codes and will probably refuse this one.']);
	else if (draft.category === 'UTILITY' && PROMO.test(all)) warnings.push(['النص فيه كلام ترويجي، فغالبًا تعتمده Meta كرسالة تسويقية.', 'The text reads as promotional, so Meta will probably approve it as marketing.']);
	return { errors, warnings };
}

/** The draft as Meta takes it. Call after checkDraft() finds no errors. */
export function componentsOf(draft) {
	const header = draft.header || {};
	const components = [];
	if (header.format === 'TEXT') components.push({ type: 'HEADER', format: 'TEXT', text: header.text.trim(), ...(varsIn(header.text).length ? { example: { header_text: [cleanValue(header.sample)] } } : {}) });
	else if (MEDIA.includes(header.format)) components.push({ type: 'HEADER', format: header.format, example: { header_handle: [header.handle] } });
	const body = draft.body.replace(/\r\n/g, '\n').trim();
	const count = varsIn(body).length;
	components.push({ type: 'BODY', text: body, ...(count ? { example: { body_text: [draft.samples.slice(0, count).map(cleanValue)] } } : {}) });
	if (draft.footer?.trim()) components.push({ type: 'FOOTER', text: draft.footer.trim() });
	// Meta wants quick replies together, not mixed with the other buttons.
	const ordered = [...(draft.buttons || [])].sort((a, b) => (b.type === 'QUICK_REPLY') - (a.type === 'QUICK_REPLY'));
	if (ordered.length) {
		components.push({
			type: 'BUTTONS',
			buttons: ordered.map(b => {
				const text = b.text.trim();
				if (b.type === 'URL') return { type: 'URL', text, url: b.url.trim(), ...(varsIn(b.url).length ? { example: [put(b.url.trim(), () => cleanValue(b.sample))] } : {}) };
				if (b.type === 'PHONE_NUMBER') return { type: 'PHONE_NUMBER', text, phone_number: `+${b.phone.replace(/\D/g, '')}` };
				return { type: 'QUICK_REPLY', text };
			}),
		});
	}
	return components;
}
