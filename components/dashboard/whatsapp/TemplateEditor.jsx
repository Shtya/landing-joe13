'use client';

import { CornerUpRight, ExternalLink, Phone as PhoneIcon, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { LIMITS, MEDIA, bodyOf, buttonsOf, checkDraft, footerOf, headerOf, slotsOf, varsIn } from '@/lib/whatsapp/joe13/meta/template';
import { api } from '../api';
import { Button, Choice, Dialog, Field, Input, Notice, Problem, Select, Textarea, useToast } from '../kit';
import { num, t } from '../text';
import { FileField, OfficialPreview } from './official';
import { wa } from './parts';

const EMPTY = { name: '', language: 'ar', category: 'MARKETING', header: { format: 'NONE', text: '', sample: '', handle: '' }, body: '', samples: [], footer: '', buttons: [] };

/** A template Meta already has, back in the form. */
function draftOf(template) {
  const header = headerOf(template);
  const slots = slotsOf(template);
  return {
    name: template.name,
    language: template.language,
    category: template.category === 'UTILITY' ? 'UTILITY' : 'MARKETING',
    header: { format: header?.format || 'NONE', text: header?.text || '', sample: slots.find((s) => s.part === 'header')?.sample || '', handle: '' },
    body: bodyOf(template),
    samples: slots.filter((s) => s.part === 'body').map((s) => s.sample),
    footer: footerOf(template),
    buttons: buttonsOf(template)
      .filter((b) => ['QUICK_REPLY', 'URL', 'PHONE_NUMBER'].includes(b.type))
      .map((b) => ({ type: b.type, text: b.text, url: b.url || '', sample: varsIn(b.url).length ? String([].concat(b.example || '')[0]).slice(b.url.indexOf('{{')) : '', phone: b.phone_number || '' })),
  };
}

/** Write a template and send it to Meta for review. */
export default function TemplateEditor({ locale, accountId, template, onClose, onSaved }) {
  const p = t(locale);
  const toast = useToast();
  const [draft, setDraft] = useState(() => (template ? draftOf(template) : EMPTY));
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [tried, setTried] = useState(false);
  const area = useRef(null);
  const set = (part) => setDraft((d) => ({ ...d, ...part }));
  const setHeader = (part) => setDraft((d) => ({ ...d, header: { ...d.header, ...part } }));
  const setButton = (i, part) => set({ buttons: draft.buttons.map((b, at) => (at === i ? { ...b, ...part } : b)) });
  const { errors, warnings } = checkDraft(draft);
  const say = ([ar, en]) => p(ar, en);
  const variables = varsIn(draft.body);

  // The form's own shape, shown as the customer will see it, with the examples filled in.
  const shown = {
    components: [
      ...(draft.header.format === 'NONE' ? [] : [{ type: 'HEADER', format: draft.header.format, text: draft.header.text }]),
      { type: 'BODY', text: draft.body },
      { type: 'FOOTER', text: draft.footer },
      { type: 'BUTTONS', buttons: draft.buttons },
    ],
  };
  const values = Object.fromEntries([...variables.map((v, i) => [`body:${v}`, draft.samples[i]]), ['header:1', draft.header.sample]]);

  function addVariable() {
    const el = area.current;
    const next = `{{${variables.length + 1}}}`;
    const at = el.selectionStart ?? draft.body.length;
    set({ body: `${draft.body.slice(0, at)}${next}${draft.body.slice(el.selectionEnd ?? at)}` });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at + next.length, at + next.length);
    });
  }

  async function save() {
    setTried(true);
    if (errors.length) return;
    setBusy(true);
    setError(null);
    try {
      await api(wa(`meta/accounts/${accountId}/templates${template ? `/${template.id}` : ''}`), { method: template ? 'PUT' : 'POST', body: draft });
      await onSaved();
      toast(p('أُرسل القالب للمراجعة', 'Template sent for review'));
      onClose();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <Dialog
      locale={locale}
      side
      title={template ? p('تعديل القالب', 'Edit template') : p('قالب جديد', 'New template')}
      about={template ? p('أي تعديل يعيد القالب إلى مراجعة Meta.', 'Any change sends the template back to Meta for review.') : p('تراجعه Meta قبل أول استخدام، وغالبًا خلال دقائق.', 'Meta reviews it before its first use, usually within minutes.')}
      onClose={onClose}
      actions={
        <>
          <Button onClick={save} busy={busy}>
            {p('أرسله للمراجعة', 'Send for review')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <OfficialPreview locale={locale} template={shown} values={values} media={file} />
      <div className="dsh-fields">
        <Field label={p('اسم القالب', 'Template name')} hint={p('بالإنجليزية، ولا يراه العميل.', 'In English; customers do not see it.')}>
          <Input value={draft.name} disabled={Boolean(template)} onChange={(e) => set({ name: e.target.value.toLowerCase().replace(/[\s-]+/g, '_').replace(/[^a-z0-9_]/g, '') })} dir="ltr" maxLength={100} placeholder="summer_offer" />
        </Field>
        <Field label={p('لغة الرسالة', 'Message language')}>
          {template ? (
            <Input value={draft.language} disabled dir="ltr" />
          ) : (
            <Select locale={locale} value={draft.language} onChange={(language) => set({ language })} options={[{ value: 'ar', label: p('العربية', 'Arabic') }, { value: 'en', label: p('الإنجليزية', 'English') }, { value: 'en_US', label: p('الإنجليزية (أمريكا)', 'English (US)') }]} />
          )}
        </Field>
      </div>
      {template?.status !== 'APPROVED' && (
        <Choice
          label={p('نوع الرسالة', 'Kind of message')}
          value={draft.category}
          onChange={(category) => set({ category })}
          options={[
            { value: 'MARKETING', label: p('تسويقية', 'Marketing'), about: p('عروض وإعلانات ودعوات.', 'Offers, news and invitations.') },
            { value: 'UTILITY', label: p('خدمية', 'Utility'), about: p('عن طلب أو موعد يخص العميل.', 'About the customer’s own order or appointment.') },
          ]}
        />
      )}
      <Field label={p('بداية الرسالة', 'Top of the message')}>
        <Select
          locale={locale}
          value={draft.header.format}
          onChange={(format) => {
            setHeader({ format, handle: '' });
            setFile(null);
          }}
          options={[
            { value: 'NONE', label: p('بدون', 'None') },
            { value: 'TEXT', label: p('عنوان', 'A heading') },
            { value: 'IMAGE', label: p('صورة', 'An image') },
            { value: 'VIDEO', label: p('فيديو', 'A video') },
            { value: 'DOCUMENT', label: p('ملف PDF', 'A PDF') },
          ]}
        />
      </Field>
      {draft.header.format === 'TEXT' && (
        <Field label={p('العنوان', 'Heading')}>
          <Input value={draft.header.text} onChange={(e) => setHeader({ text: e.target.value })} maxLength={LIMITS.header} dir="auto" />
        </Field>
      )}
      {draft.header.format === 'TEXT' && varsIn(draft.header.text).length > 0 && (
        <Field label={p('مثال لمتغير العنوان', 'Example for the heading’s variable')}>
          <Input value={draft.header.sample} onChange={(e) => setHeader({ sample: e.target.value })} dir="auto" />
        </Field>
      )}
      {MEDIA.includes(draft.header.format) && (
        <FileField
          key={draft.header.format}
          locale={locale}
          accountId={accountId}
          kind={draft.header.format}
          sample
          value={file}
          onDone={(done) => {
            setFile(done);
            setHeader({ handle: done.handle });
          }}
          label={p('مثال تراه Meta في المراجعة', 'An example for Meta’s review')}
        />
      )}
      <div className="dsh-stack is-tight">
        <Field label={p('نص الرسالة', 'Message text')} aside={<small className="dsh-dim">{num([...draft.body].length)} / {num(LIMITS.body)}</small>}>
          <Textarea ref={area} value={draft.body} onChange={(e) => set({ body: e.target.value })} rows={6} dir="auto" placeholder={p('مرحبًا {{1}}، عندنا عرض جديد هذا الأسبوع.', 'Hello {{1}}, we have a new offer this week.')} />
        </Field>
        <div className="dsh-row">
          <Button kind="quiet" size="small" icon={Plus} onClick={addVariable}>
            {p('أضف متغيرًا', 'Add a variable')}
          </Button>
          <small className="dsh-dim">{p('المتغير مكان يتغير من عميل لآخر، مثل الاسم.', 'A variable is a place that changes per customer, such as the name.')}</small>
        </div>
      </div>
      {variables.length > 0 && (
        <div className="dsh-fields">
          {variables.map((v, i) => (
            <Field key={v} label={`${p('مثال للمتغير', 'Example for')} {{${v}}}`}>
              <Input
                value={draft.samples[i] || ''}
                onChange={(e) => {
                  const samples = [...draft.samples];
                  samples[i] = e.target.value;
                  set({ samples: Array.from(samples, (x) => x || '') });
                }}
                dir="auto"
              />
            </Field>
          ))}
        </div>
      )}
      <Field label={p('سطر صغير في الآخر (اختياري)', 'Small line at the end (optional)')}>
        <Input value={draft.footer} onChange={(e) => set({ footer: e.target.value })} maxLength={LIMITS.footer} dir="auto" />
      </Field>
      <div className="dsh-stack is-tight">
        <b>{p('أزرار تحت الرسالة (اختياري)', 'Buttons under the message (optional)')}</b>
        {draft.buttons.map((b, i) => (
          <div key={i} className="dsh-button-edit">
            <Field label={{ QUICK_REPLY: p('رد سريع', 'Quick reply'), URL: p('زر رابط', 'Link button'), PHONE_NUMBER: p('زر اتصال', 'Call button') }[b.type]}>
              <Input value={b.text} onChange={(e) => setButton(i, { text: e.target.value })} maxLength={LIMITS.button} dir="auto" placeholder={p('نص الزر', 'Button text')} />
            </Field>
            {b.type === 'URL' && (
              <Field label={p('الرابط', 'Link')}>
                <Input value={b.url} onChange={(e) => setButton(i, { url: e.target.value.trim() })} dir="ltr" placeholder="https://" />
              </Field>
            )}
            {b.type === 'URL' && varsIn(b.url).length > 0 && (
              <Field label={p('مثال لنهاية الرابط', 'Example for the end of the link')}>
                <Input value={b.sample} onChange={(e) => setButton(i, { sample: e.target.value })} dir="ltr" />
              </Field>
            )}
            {b.type === 'PHONE_NUMBER' && (
              <Field label={p('الرقم', 'Number')}>
                <Input type="tel" value={b.phone} onChange={(e) => setButton(i, { phone: e.target.value })} dir="ltr" placeholder="+966" />
              </Field>
            )}
            <Button kind="ghost" size="small" icon={Trash2} label={p('احذف الزر', 'Remove button')} onClick={() => set({ buttons: draft.buttons.filter((_, at) => at !== i) })} />
          </div>
        ))}
        <div className="dsh-row">
          {[
            ['QUICK_REPLY', CornerUpRight, p('رد سريع', 'Quick reply')],
            ['URL', ExternalLink, p('زر رابط', 'Link button')],
            ['PHONE_NUMBER', PhoneIcon, p('زر اتصال', 'Call button')],
          ].map(([type, Icon, label]) => (
            <Button key={type} kind="quiet" size="small" icon={Icon} disabled={draft.buttons.length >= LIMITS.buttons} onClick={() => set({ buttons: [...draft.buttons, { type, text: '', url: '', sample: '', phone: '' }] })}>
              {label}
            </Button>
          ))}
        </div>
      </div>
      {tried && errors.length > 0 && (
        <Notice tone="bad">
          <ul>{errors.map((x) => <li key={x[1]}>{say(x)}</li>)}</ul>
        </Notice>
      )}
      {warnings.length > 0 && draft.body && (
        <Notice tone="warn">
          <ul>{warnings.map((x) => <li key={x[1]}>{say(x)}</li>)}</ul>
        </Notice>
      )}
      <Problem locale={locale} error={error} />
    </Dialog>
  );
}
