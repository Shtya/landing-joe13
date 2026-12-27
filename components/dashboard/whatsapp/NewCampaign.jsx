'use client';

import { Check, FlaskConical, MessagesSquare, NotebookTabs, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { valuesFor } from '@/lib/whatsapp/joe13/meta/template';
import { api, useApi } from '../api';
import { Button, Choice, Empty, Field, Input, Loading, Notice, PageHead, Problem, Select, useToast } from '../kit';
import { errorText, num, t } from '../text';
import { MessageEditor, Preview } from './Message';
import { NO_MESSAGE, OfficialMessage, OfficialPreview, messageReady, templateBody } from './official';
import { ChatPicker, NumberList } from './People';
import { PACE, PaceFields, Phone, StartDialog, daysText, duration, hoursText, pages, paceBody, paceFor, paceOf, people as peopleText, wa } from './parts';

/** One step of the form; its mark fills in once the step has what it needs. */
const Step = ({ n, title, about, done, children }) => (
  <section className={done ? 'dsh-card dsh-part is-done' : 'dsh-card dsh-part'}>
    <header>
      <span className="dsh-step-mark" aria-hidden>
        {done ? <Check size={16} /> : n}
      </span>
      <div>
        <h2>{title}</h2>
        {about && <p>{about}</p>}
      </div>
    </header>
    {children}
  </section>
);

export default function NewCampaign({ locale, template, from, wanted, official: officialTemplate }) {
  const p = t(locale);
  const router = useRouter();
  const toast = useToast();
  const base = pages(locale);
  const { data, error: loadError, reload } = useApi(wa('campaigns'));
  const [name, setName] = useState('');
  const [accountId, setAccountId] = useState('');
  const [mode, setMode] = useState('live');
  const [source, setSource] = useState('chats');
  const [chosen, setChosen] = useState(() => new Set());
  const [chats, setChats] = useState([]);
  const [numbers, setNumbers] = useState([]);
  const [body, setBody] = useState('');
  const [message, setMessage] = useState(NO_MESSAGE); // an official number's template
  const [start, setStart] = useState(officialTemplate ? { id: officialTemplate } : null);
  const [pace, setPace] = useState(PACE);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // 'start' | 'save'
  const [asking, setAsking] = useState(false);
  const filled = useRef(false);

  const accounts = data?.accounts;
  useEffect(() => {
    if (!data || filled.current) return;
    filled.current = true;
    const ready = data.templates.find((x) => x.id === template);
    if (ready) setBody(ready.body);
    // From an earlier campaign: its message, number and pace, for new people.
    const earlier = data.campaigns.find((c) => c.id === from);
    if (earlier) {
      setBody(earlier.body);
      setPace(paceOf(earlier));
      setMode(earlier.mode);
      // Its header file is asked for again: Meta drops files after 30 days.
      if (earlier.template) setStart({ id: earlier.template.id, fill: earlier.template.fill });
    }
    const own = accounts.find((a) => a.id === (earlier?.account_id || wanted)) || accounts.find((a) => a.connected) || accounts[0];
    if (own) setAccountId(own.id);
    if (own?.official && !earlier) setPace(paceFor(PACE, true));
  }, [data, accounts, template, from, wanted]);
  const onLoaded = useCallback((list) => setChats(list), []);

  // The same count the server makes: a person on both lists gets one message.
  const people = useMemo(() => {
    const fromChats = chats.filter((c) => chosen.has(c.id));
    const seen = new Set(fromChats.map((c) => c.phone || c.id));
    const good = numbers.filter((n) => n.e164);
    good.forEach((n) => seen.add(n.e164));
    return { chats: fromChats, total: seen.size, repeated: fromChats.length + good.length - seen.size, bad: numbers.filter((n) => !n.e164) };
  }, [chats, chosen, numbers]);

  if (!data) return loadError ? <Problem locale={locale} error={loadError} /> : <Loading locale={locale} />;
  const head = <PageHead locale={locale} trail={[{ label: p('حملات واتساب', 'WhatsApp campaigns'), href: `${base}/campaigns` }]} title={p('حملة جديدة', 'New campaign')} />;
  if (!accounts.length) {
    return (
      <>
        {head}
        <Empty title={p('اربط رقم واتساب أولًا', 'Link a WhatsApp number first')} action={<Button href={`${base}?tab=chats`}>{p('اربط رقمًا', 'Link a number')}</Button>}>
          {p('الحملات تُرسل من رقمك المربوط.', 'Campaigns are sent from your linked number.')}
        </Empty>
      </>
    );
  }
  const account = accounts.find((a) => a.id === accountId) || accounts[0];
  const live = mode === 'live';
  const named = name.trim().length >= 2;
  const { official } = account;
  const written = official ? messageReady(message) : Boolean(body.trim());
  const columns = [...new Set(numbers.flatMap((n) => Object.keys(n.vars || {})))];
  const example = numbers.find((n) => n.name || Object.values(n.vars || {}).some(Boolean));
  const missing = [!named && p('اسم الحملة', 'a campaign name'), !people.total && p('من تصلهم', 'people'), !written && p('الرسالة', 'the message')].filter(Boolean);
  const offline = live && !account.connected;
  const startLabel = !live ? p('شغّل التجربة', 'Run the test') : pace.anytime ? p('أرسل الآن', 'Send now') : p('ابدأ في الأوقات المحددة', 'Start at the set times');
  const sampleName = (people.chats.find((c) => c.name) || numbers.find((n) => n.name))?.name || p('أحمد', 'Ahmed');

  async function save(start) {
    setBusy(start ? 'start' : 'save');
    setError(null);
    let id;
    try {
      ({ id } = await api(wa('campaigns'), {
        method: 'POST',
        body: { name, mode, accountId: account.id, ...(official ? { template: templateBody(message) } : { body }), ...paceBody(pace), chats: people.chats.map((c) => c.id), numbers: numbers.map(({ phone, name: who, vars }) => ({ phone, name: who, ...(official ? { vars } : {}) })) },
      }));
    } catch (err) {
      setError(err);
      setBusy(null);
      return;
    }
    // Saved by now: whatever happens next, go to its page, so it is never made twice.
    if (start) {
      try {
        await api(wa(`campaigns/${id}`), { method: 'PATCH', body: { action: 'start' } });
        toast(live && !pace.anytime ? p('بدأت الحملة، وتُرسل في أوقاتها', 'Campaign started; it sends at its set times') : p('بدأ الإرسال', 'Sending started'));
      } catch (err) {
        toast(errorText(locale, err), 'bad');
      }
    }
    router.push(`${base}/campaigns/${id}`);
  }

  return (
    <div className="dsh-stack">
      {head}
      {offline && <Notice tone="warn">{p('هذا الرقم غير متصل الآن. احفظ الحملة، وابدأها بعد أن يتصل.', 'This number is not connected right now. Save the campaign and start it once it is.')}</Notice>}
      <div className="dsh-new is-campaign">
        <div className="dsh-stack">
          <Step n={1} done={named} title={p('الأساسيات', 'The basics')}>
            <div className="dsh-fields">
              <Field label={p('اسم الحملة', 'Campaign name')} hint={p('لك فقط، لا يصل للعميل.', 'For you only; customers do not see it.')}>
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} dir="auto" placeholder={p('مثال: عرض العملاء الحاليين', 'Example: Offer for current customers')} />
              </Field>
              <Field label={p('تُرسل من', 'Sent from')}>
                <Select
                  locale={locale}
                  value={account.id}
                  onChange={(id) => {
                    setAccountId(id);
                    const next = accounts.find((a) => a.id === id);
                    setMessage(NO_MESSAGE); // templates belong to one number
                    if (Boolean(next.official) !== Boolean(official)) setPace(paceFor(pace, next.official));
                    setChosen(new Set());
                    setChats([]);
                  }}
                  options={accounts.map((a) => ({ value: a.id, label: a.label, about: (a.phone || a.official) && <>{a.phone && <Phone>{a.phone}</Phone>} {a.official && p('رسمي', 'Official')}</>, tone: a.connected ? 'info' : 'warn' }))}
                />
              </Field>
            </div>
            <Choice
              label={p('نوع الحملة', 'Kind of campaign')}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'live', icon: Send, label: p('حقيقية', 'Real'), about: p('رسائل واتساب فعلية من رقمك.', 'Actual WhatsApp messages from your number.') },
                { value: 'test', icon: FlaskConical, label: p('تجربة', 'Test'), about: p('نتائج تمثيلية. لا تصل أي رسالة لأحد.', 'Made-up results. Nobody gets a message.') },
              ]}
            />
          </Step>

          <Step n={2} done={people.total > 0} title={p('من تصلهم الرسالة', 'Who gets it')} about={p('من محادثاتك، أو من ملف، أو من الاثنين معًا.', 'From your chats, from a file, or both together.')}>
            <div className="dsh-tabs" role="tablist">
              {[
                ['chats', MessagesSquare, p('من محادثاتي', 'From my chats'), people.chats.length],
                ['numbers', NotebookTabs, p('أرقام من ملف', 'Numbers from a file'), numbers.length - people.bad.length],
              ].map(([key, Icon, label, n]) => (
                <button key={key} type="button" role="tab" aria-selected={source === key} onClick={() => setSource(key)}>
                  <Icon size={18} aria-hidden />
                  {label}
                  {n > 0 && <small>{num(n)}</small>}
                </button>
              ))}
            </div>
            {/* Both stay loaded: a campaign can use chats and a file together. */}
            <div hidden={source !== 'chats'}>
              <ChatPicker key={account.id} locale={locale} accountId={account.id} chosen={chosen} onChange={setChosen} onLoaded={onLoaded} />
            </div>
            <div hidden={source !== 'numbers'}>
              <NumberList locale={locale} accountId={account.id} value={numbers} onChange={setNumbers} official={official} />
            </div>
          </Step>

          <Step n={3} done={written} title={p('الرسالة', 'The message')} about={official ? p('الرقم الرسمي يبدأ المحادثة بقالب معتمد من Meta.', 'An official number starts a conversation with a template approved by Meta.') : undefined}>
            {official ? (
              <OfficialMessage key={account.id} locale={locale} accountId={account.id} message={message} onChange={setMessage} columns={columns} start={start} />
            ) : (
              <MessageEditor locale={locale} body={body} onChange={setBody} templates={data.templates} reload={reload} preview={false} />
            )}
          </Step>

          {live && (
            <Step n={4} done title={p('موعد الإرسال وسرعته', 'When and how fast')} about={official ? undefined : p('واتساب قد يوقف رقمًا يرسل كثيرًا وبسرعة لأشخاص لا يعرفونه.', 'WhatsApp may ban a number that sends a lot, fast, to people who do not know it.')}>
              <PaceFields locale={locale} value={pace} onChange={setPace} official={official} />
            </Step>
          )}
        </div>

        <aside>
          <section className="dsh-card dsh-review">
            <div className="dsh-phone">
              <header>
                <span className="dsh-mark" aria-hidden>{[...sampleName][0]}</span>
                <b><bdi>{sampleName}</bdi></b>
              </header>
              {official ? <OfficialPreview locale={locale} template={message.template} values={valuesFor(message.fill, { name: sampleName, vars: example?.vars })} media={message.media} /> : <Preview locale={locale} body={body} name={sampleName} />}
            </div>
            <dl className="dsh-sum" aria-live="polite">
              <div>
                <dt>{p('ستصلهم الرسالة', 'Will get the message')}</dt>
                <dd>{num(people.total)}</dd>
              </div>
              {people.repeated > 0 && (
                <div>
                  <dt>{p('مكرر، يُحذف', 'Repeated, skipped')}</dt>
                  <dd>{num(people.repeated)}</dd>
                </div>
              )}
              {people.bad.length > 0 && (
                <div>
                  <dt>{p('غير صحيح، يُحذف', 'Invalid, skipped')}</dt>
                  <dd className="is-bad-text">{num(people.bad.length)}</dd>
                </div>
              )}
              {live && (
                <div>
                  <dt>{p('تُرسل', 'Sends')}</dt>
                  <dd>{pace.anytime ? p('الآن', 'Now') : daysText(locale, pace.days)}</dd>
                </div>
              )}
            </dl>
            {people.bad.length > 0 && (
              <small className="dsh-dim">
                {p('غير الصحيح:', 'Invalid:')} <bdi>{people.bad.slice(0, 4).map((c) => c.phone || '—').join('  ')}</bdi>
              </small>
            )}
            {live && (people.total > 0 || !pace.anytime) && (
              <small className="dsh-dim">{[!pace.anytime && hoursText(p, pace.startHour, pace.endHour), people.total > 0 && duration(locale, people.total, pace)].filter(Boolean).map((x) => <span key={x}>{x}</span>)}</small>
            )}
            <Problem locale={locale} error={error} />
            <div className="dsh-stack is-tight">
              {!offline && (
                <Button icon={live ? Send : FlaskConical} onClick={() => (live ? setAsking(true) : save(true))} busy={busy === 'start'} disabled={missing.length > 0 || Boolean(busy)}>
                  {startLabel}
                </Button>
              )}
              <Button kind={offline ? 'primary' : 'quiet'} onClick={() => save(false)} busy={busy === 'save'} disabled={missing.length > 0 || Boolean(busy)}>
                {p('احفظها بدون إرسال', 'Save without sending')}
              </Button>
              {missing.length > 0 && <small className="dsh-dim">{p(`باقٍ: ${missing.join('، ')}.`, `Still needed: ${missing.join(', ')}.`)}</small>}
            </div>
          </section>
        </aside>
      </div>
      {asking && <StartDialog locale={locale} account={account} total={people.total} pace={pace} action={startLabel} onConfirm={() => save(true)} onClose={() => setAsking(false)} />}
    </div>
  );
}
