'use client';

import { CircleCheck, CornerUpRight, Copy, ExternalLink, FileText, Image as ImageIcon, Paperclip, Phone as PhoneIcon, RefreshCw, Video } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { bodyOf, buttonsOf, footerOf, headerOf, isFilled, mediaOf, put, slotsOf, valuesFor } from '@/lib/whatsapp/joe13/meta/template';
import { useApi } from '../api';
import { Badge, Button, Field, Input, Loading, Notice, Problem, SearchInput, Select } from '../kit';
import { t } from '../text';
import { pages, wa } from './parts';

// What every page about an official number (Meta) shares: its approved templates, filling one in,
// and how it looks on the customer's phone.

const FILES = { IMAGE: { icon: ImageIcon, accept: 'image/jpeg,image/png' }, VIDEO: { icon: Video, accept: 'video/mp4' }, DOCUMENT: { icon: FileText, accept: 'application/pdf' } };
const fileHint = (p, kind) => ({ IMAGE: p('صورة JPG أو PNG حتى 5 ميجا.', 'A JPG or PNG up to 5 MB.'), VIDEO: p('فيديو MP4 حتى 16 ميجا.', 'An MP4 video up to 16 MB.'), DOCUMENT: p('ملف PDF حتى 30 ميجا.', 'A PDF up to 30 MB.') })[kind];

/** Send a file to Meta. Returns { id, fileName }, or { handle, fileName } for a new template's example. */
async function upload(accountId, file, sample) {
  let res;
  try {
    res = await fetch(wa(`meta/accounts/${accountId}/files?${new URLSearchParams({ name: file.name, ...(sample ? { for: 'sample' } : {}) })}`), { method: 'POST', headers: { 'content-type': file.type || 'application/octet-stream' }, body: file });
  } catch {
    throw { code: 'offline' };
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { code: data.error, detail: data.detail };
  return data;
}

/** The file at the top of a message. onDone gets { id | handle, fileName, url } with a local url to show it. */
export function FileField({ locale, accountId, kind, sample, value, onDone, label }) {
  const p = t(locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const Icon = FILES[kind].icon;
  async function pick(file) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onDone({ ...(await upload(accountId, file, sample)), url: URL.createObjectURL(file) });
    } catch (err) {
      setError(err);
    }
    setBusy(false);
  }
  return (
    <div className="dsh-stack is-tight">
      <b>{label}</b>
      <div className="dsh-drop is-slim">
        {busy ? <i className="dsh-spin" aria-hidden /> : <Icon size={22} aria-hidden />}
        <b>{busy ? p('يُرفع إلى Meta…', 'Uploading to Meta…') : value ? <bdi>{value.fileName}</bdi> : p('اسحب الملف هنا أو اضغط لاختياره', 'Drop the file here or press to choose it')}</b>
        <small>{value && !busy ? p('اضغط لتغييره.', 'Press to change it.') : fileHint(p, kind)}</small>
        <input
          type="file"
          accept={FILES[kind].accept}
          disabled={busy}
          aria-label={label}
          onChange={(e) => {
            pick(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>
      <Problem locale={locale} error={error} />
    </div>
  );
}

const BUTTON_ICON = { URL: ExternalLink, PHONE_NUMBER: PhoneIcon, COPY_CODE: Copy, QUICK_REPLY: CornerUpRight };

/** Text with its variables: filled ones as the customer reads them, empty ones marked. */
function Words({ text, value }) {
  return String(text || '')
    .split(/(\{\{\s*[^{}]+?\s*\}\})/)
    .map((piece, i) => {
      const token = /^\{\{\s*([^{}]+?)\s*\}\}$/.exec(piece)?.[1];
      if (!token) return piece;
      return value(token) ? <span key={i}>{value(token)}</span> : <mark key={i}>{`{{${token}}}`}</mark>;
    });
}

/** A template as it looks on the customer's phone. */
export function OfficialPreview({ locale, template, values = {}, media }) {
  const p = t(locale);
  if (!template) {
    return (
      <figure className="dsh-wa-preview">
        <p className="is-empty">{p('اختر قالبًا لتراه هنا كما يصل للعميل.', 'Pick a template to see it here as the customer gets it.')}</p>
      </figure>
    );
  }
  const header = headerOf(template);
  const kind = mediaOf(template);
  const Icon = kind && FILES[kind].icon;
  const footer = footerOf(template);
  const buttons = buttonsOf(template);
  return (
    <figure className="dsh-wa-preview" aria-label={p('شكل الرسالة', 'Preview')}>
      <div className="dsh-bubble" dir="auto">
        {kind && (kind === 'IMAGE' && media?.url ? <img src={media.url} alt="" /> : <i className="dsh-bubble-file"><Icon size={26} aria-hidden />{media?.fileName && <bdi>{media.fileName}</bdi>}</i>)}
        {!kind && header?.text && <b dir="auto"><Words text={header.text} value={(token) => values[`header:${token}`]} /></b>}
        <p dir="auto"><Words text={bodyOf(template) || p('نص الرسالة', 'Message text')} value={(token) => values[`body:${token}`]} /></p>
        {footer && <small dir="auto">{footer}</small>}
        {buttons.length > 0 && (
          <ul>
            {buttons.map((b, i) => {
              const Mark = BUTTON_ICON[String(b.type).toUpperCase()] || CornerUpRight;
              return (
                <li key={i} title={b.url ? put(b.url, () => values[`button:${i}`]) : undefined}>
                  <Mark size={15} aria-hidden /> <bdi>{b.text || p('زر', 'Button')}</bdi>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </figure>
  );
}

const STATUS = {
  APPROVED: ['معتمد', 'Approved', 'good'],
  PENDING: ['قيد المراجعة', 'In review', 'warn'],
  IN_APPEAL: ['قيد الاعتراض', 'In appeal', 'warn'],
  REJECTED: ['مرفوض', 'Rejected', 'bad'],
  PAUSED: ['أوقفته Meta مؤقتًا', 'Paused by Meta', 'bad'],
  DISABLED: ['أوقفته Meta', 'Disabled by Meta', 'bad'],
};
export function TemplateStatus({ locale, template }) {
  const [ar, en, tone] = STATUS[template.status] || [template.status, template.status, 'mute'];
  return <Badge tone={tone}>{locale === 'ar' ? ar : en}</Badge>;
}
export const categoryText = (locale, category) => ({ MARKETING: t(locale)('تسويقية', 'Marketing'), UTILITY: t(locale)('خدمية', 'Utility'), AUTHENTICATION: t(locale)('رمز تحقق', 'Login code') })[category] || category;
const languages = { ar: ['العربية', 'Arabic'], en: ['الإنجليزية', 'English'], en_US: ['الإنجليزية (أمريكا)', 'English (US)'], en_GB: ['الإنجليزية (بريطانيا)', 'English (UK)'] };
export const languageText = (locale, code) => languages[code]?.[locale === 'ar' ? 0 : 1] || code;
export const nameText = (name) => String(name).replaceAll('_', ' ');

/** Templates that can be sent; pick one. */
export function TemplatePicker({ locale, templates, value, onPick }) {
  const p = t(locale);
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const shown = templates.filter((x) => !term || `${x.name} ${bodyOf(x)}`.toLowerCase().includes(term));
  return (
    <div className="dsh-stack is-tight">
      {templates.length > 6 && <SearchInput locale={locale} value={search} onChange={setSearch} placeholder={p('ابحث في القوالب', 'Search templates')} />}
      <ul className="dsh-templates is-pick">
        {shown.map((x) => (
          <li key={x.id} className={x.id === value ? 'is-used' : undefined}>
            <button type="button" aria-pressed={x.id === value} onClick={() => onPick(x)}>
              <b><bdi>{nameText(x.name)}</bdi></b>
              <span><bdi>{bodyOf(x)}</bdi></span>
            </button>
            <small className="dsh-dim">{categoryText(locale, x.category)}</small>
            {x.id === value && <CircleCheck size={18} aria-hidden />}
          </li>
        ))}
      </ul>
      {!shown.length && <p className="dsh-dim">{p('لا يوجد قالب بهذا البحث.', 'No templates match.')}</p>}
    </div>
  );
}

const slotLabel = (p, slot) => {
  if (slot.part === 'header') return p('متغير العنوان', 'Header variable');
  if (slot.part === 'button') return p(`نهاية رابط الزر «${slot.text}»`, `End of the link in “${slot.text}”`);
  if (slot.part === 'code') return p(`الكود في زر «${slot.text}»`, `The code in “${slot.text}”`);
  return `${p('المتغير', 'Variable')} {{${slot.token}}}`;
};

/**
 * What goes in each variable. value: { key: { kind: 'text' | 'name' | 'column', text, column } }.
 * With `single` (one customer) there is only the text itself. columns: the other columns of the file.
 */
export function Variables({ locale, template, value, onChange, columns = [], single }) {
  const p = t(locale);
  const set = (key, part) => onChange({ ...value, [key]: { kind: 'text', text: '', ...value[key], ...part } });
  return slotsOf(template).map((slot) => {
    const now = value[slot.key] || { kind: 'text', text: '' };
    const picked = now.kind === 'column' ? `column:${now.column}` : now.kind;
    const example = slot.sample ? p(`مثال: ${slot.sample}`, `Example: ${slot.sample}`) : undefined;
    const input = <Input value={now.text} onChange={(e) => set(slot.key, { text: e.target.value })} maxLength={500} dir="auto" placeholder={now.kind === 'text' ? example : p('مثال: عميلنا', 'Example: our customer')} />;
    if (single) {
      return (
        <Field key={slot.key} label={slotLabel(p, slot)}>
          {input}
        </Field>
      );
    }
    const from = columns.includes(now.column) || now.kind !== 'column' ? columns : [...columns, now.column];
    return (
      <div key={slot.key} className="dsh-fields">
        <Field label={slotLabel(p, slot)}>
          <Select
            locale={locale}
            value={picked}
            onChange={(v) => set(slot.key, v.startsWith('column:') ? { kind: 'column', column: v.slice(7) } : { kind: v, column: undefined })}
            options={[
              { value: 'text', label: p('نص واحد للجميع', 'The same text for everyone') },
              { value: 'name', label: p('اسم العميل', 'The person’s name') },
              ...from.map((c) => ({ value: `column:${c}`, label: p(`عمود «${c}» من الملف`, `“${c}” from the file`) })),
            ]}
          />
        </Field>
        <Field label={now.kind === 'text' ? p('النص', 'The text') : p('لمن ليس عنده قيمة', 'For people without one')}>{input}</Field>
      </div>
    );
  });
}

export const useTemplates = (accountId) => useApi(accountId ? wa(`meta/accounts/${accountId}/templates`) : null);
export const NO_MESSAGE = { template: null, fill: {}, media: null };
export const messageReady = (m) => Boolean(m?.template) && isFilled(m.template, valuesFor(m.fill), m.media);
/** The message as the server takes it. */
export const templateBody = (m) => ({ id: m.template.id, fill: Object.fromEntries(slotsOf(m.template).map((s) => [s.key, m.fill[s.key]])), media: m.media ? { id: m.media.id, fileName: m.media.fileName } : null });

/** Pick an approved template and fill it in. message: { template, fill, media }; start: { id, fill } picks one when the list arrives. */
export function OfficialMessage({ locale, accountId, message, onChange, columns, single, start }) {
  const p = t(locale);
  const { data, error, reload } = useTemplates(accountId);
  const usable = useMemo(() => data?.templates.filter((x) => x.usable), [data]);
  useEffect(() => {
    const first = !message.template && start?.id && usable?.find((x) => x.id === start.id);
    if (first) onChange({ template: first, fill: start.fill || {}, media: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the list arrives
  }, [usable]);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;
  if (!usable.length) {
    return (
      <Notice tone="warn" action={<Button kind="quiet" size="small" icon={RefreshCw} onClick={reload}>{p('حدّث', 'Refresh')}</Button>}>
        {p('لا يوجد قالب معتمد على هذا الرقم بعد.', 'This number has no approved template yet.')} <Link href={`${pages(locale)}/meta?account=${accountId}#templates`}>{p('أنشئ قالبًا وأرسله للمراجعة', 'Create one and send it for review')}</Link>
      </Notice>
    );
  }
  const kind = message.template && mediaOf(message.template);
  return (
    <div className="dsh-stack">
      <TemplatePicker locale={locale} templates={usable} value={message.template?.id} onPick={(template) => template.id !== message.template?.id && onChange({ template, fill: {}, media: null })} />
      {kind && <FileField key={message.template.id} locale={locale} accountId={accountId} kind={kind} value={message.media} onDone={(media) => onChange({ ...message, media })} label={p('الملف الذي يصل مع الرسالة', 'The file sent with the message')} />}
      {message.template && <Variables locale={locale} template={message.template} value={message.fill} onChange={(fill) => onChange({ ...message, fill })} columns={columns} single={single} />}
    </div>
  );
}
