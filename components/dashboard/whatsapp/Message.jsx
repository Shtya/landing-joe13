'use client';

import { BookmarkPlus, Pencil, Trash2, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { MAX_TEXT, render, usesName } from '@/lib/whatsapp/joe13/campaign-text';
import { api } from '../api';
import { Button, Confirm, Dialog, Field, Input, Problem, Textarea, useToast } from '../kit';
import { errorText, num, t } from '../text';
import { wa } from './parts';

/** The message as it will look on the customer's phone. */
export function Preview({ locale, body, name }) {
  const p = t(locale);
  const text = render(body, { name });
  return (
    <figure className="dsh-wa-preview" aria-label={p('شكل الرسالة', 'Preview')}>
      <p dir="auto" className={text ? undefined : 'is-empty'}>
        {text || p('اكتب الرسالة لتراها هنا كما تصل للعميل.', 'Write the message to see it here as the customer gets it.')}
      </p>
    </figure>
  );
}

/** Puts {name} where the cursor is. */
function useInsertName(ref, value, onChange) {
  return () => {
    const el = ref.current;
    const [from, to] = [el.selectionStart ?? value.length, el.selectionEnd ?? value.length];
    onChange(`${value.slice(0, from)}{name}${value.slice(to)}`);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + 6, from + 6);
    });
  };
}

function Body({ locale, value, onChange, tools, rows = 7, label }) {
  const p = t(locale);
  const ref = useRef(null);
  const insertName = useInsertName(ref, value, onChange);
  return (
    <div className="dsh-stack is-tight">
      <Field label={label} hint={usesName(value) ? p('{name} يتحول إلى اسم كل عميل، ويُحذف لمن لا اسم له.', '{name} becomes each person’s name, and is left out for people without one.') : undefined}>
        <Textarea ref={ref} value={value} onChange={(e) => onChange(e.target.value)} rows={rows} maxLength={MAX_TEXT} required dir="auto" placeholder={p('مرحبًا {name}، عندنا عرض جديد هذا الأسبوع…', 'Hello {name}, we have a new offer this week…')} />
      </Field>
      <div className="dsh-row">
        <Button kind="quiet" size="small" icon={UserRound} onClick={insertName}>
          {p('أضف اسم العميل', 'Add the person’s name')}
        </Button>
        {tools}
      </div>
    </div>
  );
}

/** Make or change a ready message. */
export function TemplateDialog({ locale, template, onClose, onSaved }) {
  const p = t(locale);
  const [name, setName] = useState(template?.name || '');
  const [body, setBody] = useState(template?.body || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function save() {
    setBusy(true);
    setError(null);
    try {
      const saved = await api(wa(template?.id ? `templates/${template.id}` : 'templates'), { method: template?.id ? 'PUT' : 'POST', body: { name, body } });
      await onSaved(saved);
      onClose();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }
  return (
    <Dialog
      locale={locale}
      title={template?.id ? p('تعديل القالب', 'Edit template') : p('قالب جديد', 'New template')}
      onClose={onClose}
      actions={
        <>
          <Button onClick={save} busy={busy} disabled={name.trim().length < 2 || !body.trim()}>
            {p('حفظ القالب', 'Save template')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <Field label={p('اسم القالب', 'Template name')} hint={p('لك فقط، لا يصل للعميل.', 'For you only; customers do not see it.')}>
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} dir="auto" placeholder={p('مثال: عرض نهاية الأسبوع', 'Example: Weekend offer')} />
      </Field>
      <Body locale={locale} label={p('الرسالة', 'Message')} value={body} onChange={setBody} />
      <Problem locale={locale} error={error} />
    </Dialog>
  );
}

/** The ready messages. onUse: pressing one uses it; without it they are only managed here. */
export function Templates({ locale, templates, reload, onUse, current, useHref }) {
  const p = t(locale);
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const remove = () =>
    api(wa(`templates/${removing.id}`), { method: 'DELETE' }).then(
      async () => {
        await reload();
        toast(p('حُذف القالب', 'Template deleted'));
      },
      (err) => toast(errorText(locale, err), 'bad'),
    );
  return (
    <>
      <ul className={useHref ? 'dsh-templates is-wide' : 'dsh-templates'}>
        {templates.map((x) => {
          const words = (
            <>
              <b><bdi>{x.name}</bdi></b>
              <span><bdi>{x.body}</bdi></span>
            </>
          );
          return (
            <li key={x.id} className={current === x.body ? 'is-used' : undefined}>
              {onUse ? (
                <button type="button" aria-pressed={current === x.body} onClick={() => onUse(x)}>
                  {words}
                </button>
              ) : (
                <div>{words}</div>
              )}
              {useHref && (
                <Button kind="quiet" size="small" href={useHref(x)}>
                  {p('استخدمه في حملة', 'Use in a campaign')}
                </Button>
              )}
              <Button kind="ghost" size="small" icon={Pencil} label={`${p('تعديل', 'Edit')}: ${x.name}`} onClick={() => setEditing(x)} />
              <Button kind="ghost" size="small" icon={Trash2} label={`${p('حذف', 'Delete')}: ${x.name}`} onClick={() => setRemoving(x)} />
            </li>
          );
        })}
      </ul>
      {editing && <TemplateDialog locale={locale} template={editing} onClose={() => setEditing(null)} onSaved={reload} />}
      {removing && (
        <Confirm locale={locale} danger title={p(`حذف قالب «${removing.name}»؟`, `Delete “${removing.name}”?`)} action={p('حذف القالب', 'Delete template')} onConfirm={remove} onClose={() => setRemoving(null)}>
          <p>{p('الحملات التي استخدمته لا تتأثر.', 'Campaigns that used it are not affected.')}</p>
        </Confirm>
      )}
    </>
  );
}

/** Write a message, or start from a ready one, and see how it will look. */
export function MessageEditor({ locale, body, onChange, templates, reload, name, preview = true }) {
  const p = t(locale);
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const known = templates.some((x) => x.body === body.trim());
  return (
    <div className={preview ? 'dsh-message' : 'dsh-message is-alone'}>
      <div className="dsh-stack is-tight">
        {templates.length > 0 && (
          <div className="dsh-stack is-tight">
            <b>{p('ابدأ من قالب جاهز', 'Start from a template')}</b>
            <Templates locale={locale} templates={templates} reload={reload} current={body.trim()} onUse={(x) => onChange(x.body)} />
          </div>
        )}
        <Body
          locale={locale}
          label={templates.length ? p('أو اكتب رسالتك', 'Or write your message') : p('اكتب رسالتك', 'Write your message')}
          value={body}
          onChange={onChange}
          tools={
            <>
              <Button kind="quiet" size="small" icon={BookmarkPlus} disabled={!body.trim() || known} onClick={() => setSaving(true)}>
                {known ? p('محفوظة كقالب', 'Saved as a template') : p('احفظها كقالب', 'Save as a template')}
              </Button>
              <small className="dsh-dim">{p(`${num(body.length)} حرف`, `${num(body.length)} characters`)}</small>
            </>
          }
        />
      </div>
      {preview && <Preview locale={locale} body={body} name={name || p('أحمد', 'Ahmed')} />}
      {saving && (
        <TemplateDialog
          locale={locale}
          template={{ body }}
          onClose={() => setSaving(false)}
          onSaved={async () => {
            await reload();
            toast(p('حُفظ القالب', 'Template saved'));
          }}
        />
      )}
    </div>
  );
}
