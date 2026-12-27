'use client';
// Official numbers (Meta): a customer can be written to freely for 24 hours after their last
// message. This is the line over the message box that says so, and the dialog that sends a template.
import { BadgeCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../../dashboard/api';
import { Button, Dialog, Problem } from '../../dashboard/kit';
import { t } from '../../dashboard/text';
import { NO_MESSAGE, OfficialMessage, OfficialPreview, messageReady, templateBody } from '../../dashboard/whatsapp/official';
import { valuesFor } from '@/lib/whatsapp/joe13/meta/template';

// The chat shows the times of this computer, so this does too.
const localTime = (locale, date) => new Date(date).toLocaleString(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true });

const chat = (id) => `/api/v1/joe13/meta/chats/${id}`;

/** { until, open } for a chat on an official number, or null. Asked again when the customer writes. */
export function useOfficialWindow(conversationId, official, lastMessageId) {
  const [state, setState] = useState(null);
  const load = useCallback(async () => {
    if (!official || !conversationId) return setState(null);
    try {
      const { official: isOfficial, until } = await api(chat(conversationId));
      return setState(isOfficial ? { conversationId, until, open: Boolean(until) && new Date(until) > new Date() } : null);
    } catch {
      return setState(null); // the message box stays; sending says what is wrong
    }
  }, [conversationId, official]);
  useEffect(() => {
    void load();
  }, [load, lastMessageId]);
  useEffect(() => {
    if (!state?.open) return undefined;
    const timer = setTimeout(load, new Date(state.until) - Date.now() + 1000);
    return () => clearTimeout(timer);
  }, [state, load]);
  return state?.conversationId === conversationId ? state : null;
}

function SendTemplate({ locale, accountId, conversationId, name, onClose }) {
  const p = t(locale);
  const [message, setMessage] = useState(NO_MESSAGE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const values = valuesFor(message.fill, { name });
  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const { id: templateId, media } = templateBody(message);
      await api(`${chat(conversationId)}/template`, { method: 'POST', body: { templateId, values, media } });
      onClose();
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };
  return (
    <Dialog
      locale={locale}
      side
      title={p('أرسل قالبًا', 'Send a template')}
      about={name ? <bdi>{name}</bdi> : undefined}
      onClose={onClose}
      actions={
        <>
          <Button busy={busy} disabled={!messageReady(message)} onClick={send}>{p('أرسل', 'Send')}</Button>
          <Button kind="quiet" onClick={onClose}>{p('إلغاء', 'Cancel')}</Button>
        </>
      }
    >
      {error && <Problem locale={locale} error={error} />}
      <OfficialMessage locale={locale} accountId={accountId} message={message} onChange={setMessage} single />
      {message.template && <OfficialPreview locale={locale} template={message.template} values={values} media={message.media} />}
    </Dialog>
  );
}

export function OfficialWindow({ locale, accountId, conversationId, name, window: state }) {
  const p = t(locale);
  const [sending, setSending] = useState(false);
  useEffect(() => setSending(false), [conversationId]);
  if (!state) return null;
  return (
    <div className={`j13-window${state.open ? '' : ' is-closed'}`}>
      <BadgeCheck size={17} aria-hidden="true" />
      <p>
        {state.open
          ? <>{p('تكتب له بحرية حتى', 'You can write freely until')} {localTime(locale, state.until)}</>
          : state.until
            ? p('مرّت 24 ساعة على آخر رسالة من العميل. ابدأ بقالب معتمد، وبعد رده تكتب بحرية.', '24 hours have passed since the customer’s last message. Start with an approved template; once they reply, you can write freely.')
            : p('هذا العميل لم يراسل الرقم بعد. ابدأ بقالب معتمد، وبعد رده تكتب بحرية.', 'This customer has not written to this number yet. Start with an approved template; once they reply, you can write freely.')}
      </p>
      <button type="button" className={`j13-btn${state.open ? '' : ' is-main'}`} onClick={() => setSending(true)}>{p('أرسل قالبًا', 'Send a template')}</button>
      {sending && createPortal(<SendTemplate locale={locale} accountId={accountId} conversationId={conversationId} name={name} onClose={() => setSending(false)} />, document.querySelector('.dsh-shell') || document.body)}
    </div>
  );
}
