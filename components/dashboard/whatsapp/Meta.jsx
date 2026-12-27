'use client';

import { BadgeCheck, Check, ChartColumn, CircleDashed, Ellipsis, FlaskConical, Megaphone, MessagesSquare, Pause, Pencil, Play, Plus, Power, RefreshCw, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { explainMeta } from '@/lib/whatsapp/joe13/meta/errors';
import { bodyOf } from '@/lib/whatsapp/joe13/meta/template';
import { api, useApi } from '../api';
import { Badge, Button, Card, Code, Confirm, Empty, Field, Funnel, Input, Loading, Menu, Notice, PageHead, PasswordInput, Problem, Select, useToast } from '../kit';
import { errorText, num, t, when } from '../text';
import Kinds from './Kinds';
import TemplateEditor from './TemplateEditor';
import { OfficialPreview, TemplateStatus, categoryText, languageText, nameText, useTemplates } from './official';
import { Phone, pages, wa } from './parts';

const CHECKS = [
  ['number', 'الرقم', 'The number'],
  ['account', 'حساب واتساب للأعمال', 'The WhatsApp Business account'],
  ['templates', 'القوالب', 'Templates'],
  ['secret', 'مفتاح التطبيق', 'The app secret'],
];

/** The test, one line per part: what works, and what to fix in the parts that do not. */
function Line({ locale, result, busy }) {
  const p = t(locale);
  const [shown, setShown] = useState(0);
  // The answers arrive together; they are lit one after the other so each can be read.
  useEffect(() => {
    if (!result) return setShown(0);
    const timer = setInterval(() => setShown((n) => (n < CHECKS.length ? n + 1 : n)), 180);
    return () => clearInterval(timer);
  }, [result]);
  return (
    <ol className="dsh-line" aria-live="polite" aria-busy={busy}>
      {CHECKS.map(([key, ar, en], i) => {
        const found = i < shown && result?.checks.find((c) => c.key === key);
        const state = busy ? 'busy' : found ? found.state : 'idle';
        const why = found?.state === 'bad' && (key === 'secret' && /appsecret|client secret/i.test(found.error) ? { title: p('المفتاح لا يخص تطبيق هذا التوكن', 'This secret is not from the token’s app'), fix: p('انسخه من نفس التطبيق الذي أنشأت منه التوكن.', 'Copy it from the same app the token was made in.') } : explainMeta(found.error, locale === 'ar'));
        return (
          <li key={key} className={`is-${state}`}>
            <span aria-hidden>{state === 'ok' ? <Check size={15} /> : state === 'bad' ? <X size={15} /> : state === 'busy' ? <i className="dsh-spin" /> : <CircleDashed size={15} />}</span>
            <div>
              <b>{p(ar, en)}</b>
              {found?.state === 'ok' && <small>{key === 'templates' ? p(`القوالب المعتمدة: ${num(found.info)}`, `${num(found.info)} approved`) : <bdi>{found.info || p('سليم', 'Fine')}</bdi>}</small>}
              {found?.state === 'skipped' && <small>{p('لم يُختبر', 'Not tested')}</small>}
              {found?.state === 'bad' && <small>{why ? <>{why.title}. {why.fix}</> : null} <bdi dir="ltr">{found.error}</bdi></small>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const MANAGER = 'https://business.facebook.com/latest/whatsapp_manager/phone_numbers';
const SYSTEM_USERS = 'https://business.facebook.com/settings/system-users';
const APPS = 'https://developers.facebook.com/apps';
const Out = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

/** What Meta asks for to deliver messages here: under the app's WhatsApp, Configuration. */
function WebhookDetails({ locale, path, token }) {
  const p = t(locale);
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);
  return (
    <div className="dsh-stack is-tight">
      <p className="dsh-dim">
        {p('افتح', 'Open')} <Out href={APPS}>{p('تطبيقك في Meta', 'your Meta app')}</Out>{p('، ثم WhatsApp ثم Configuration، وضع القيمتين، وفعّل', ', WhatsApp, Configuration. Enter these two and subscribe to')} <bdi>messages</bdi>.
      </p>
      <span>Callback URL</span>
      <Code locale={locale}>{`${origin}${path}`}</Code>
      <span>Verify token</span>
      <Code locale={locale}>{token}</Code>
      {origin && !origin.startsWith('https:') && (
        <Notice tone="warn">{p('Meta لا تقبل إلا عنوانًا آمنًا (https). افتح الداشبورد من دومين آمن وسيتغير العنوان هنا تلقائيًا. الإرسال والحملات لا يحتاجان إلى ذلك.', 'Meta only accepts a secure (https) address. Open the dashboard on a secure domain and the address here changes by itself. Sending and campaigns do not need this.')}</Notice>
      )}
    </div>
  );
}

/** Put in the number's details, test them, and turn it on. account: one that is being changed. */
function Connect({ locale, account, onDone, onCancel }) {
  const p = t(locale);
  const toast = useToast();
  const [form, setForm] = useState({ label: account?.label || '', phoneNumberId: account?.phoneNumberId || '', wabaId: account?.wabaId || '', token: '', appSecret: '' });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(null); // 'test' | 'save'
  const [error, setError] = useState(null);
  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (key !== 'label') setResult(null); // what was tested is no longer what is written
  };
  const filled = form.phoneNumberId.trim() && form.wabaId.trim() && (account || (form.token.trim() && form.appSecret.trim()));
  async function send(kind) {
    setBusy(kind);
    setError(null);
    if (kind === 'test') setResult(null);
    try {
      const answer = await api(wa(kind === 'test' ? 'meta/test' : 'meta/accounts'), { method: 'POST', body: { ...form, accountId: account?.id } });
      setResult(answer);
      if (kind === 'save' && answer.ok) {
        toast(p('الرقم يعمل الآن', 'The number is on'));
        await onDone(answer.accountId);
        return;
      }
    } catch (err) {
      setError(err);
    }
    setBusy(null);
  }
  const saved = account && p('محفوظ. اتركه فارغًا ليبقى كما هو.', 'Saved. Leave empty to keep it.');
  return (
    <form
      className="dsh-new is-campaign"
      onSubmit={(e) => {
        e.preventDefault();
        if (filled && !busy) send(result?.ok ? 'save' : 'test');
      }}
    >
      <Card title={account ? p('بيانات الرقم', 'The number’s details') : p('بيانات رقمك من Meta', 'Your number’s details from Meta')}>
        <div className="dsh-fields">
          <Field label={p('معرّف رقم الهاتف (Phone Number ID)', 'Phone Number ID')} hint={<>{p('من', 'In')} <Out href={MANAGER}>WhatsApp Manager</Out>{p('، وهو غير رقم الهاتف نفسه.', '. It is not the phone number itself.')}</>}>
            <Input value={form.phoneNumberId} onChange={set('phoneNumberId')} dir="ltr" inputMode="numeric" autoComplete="off" maxLength={30} />
          </Field>
          <Field label={p('معرّف حساب واتساب للأعمال (WABA ID)', 'WhatsApp Business Account ID')} hint={p('في الصفحة نفسها، أعلى قائمة الأرقام.', 'On the same page, above the list of numbers.')}>
            <Input value={form.wabaId} onChange={set('wabaId')} dir="ltr" inputMode="numeric" autoComplete="off" maxLength={30} />
          </Field>
        </div>
        <Field label={p('التوكن الدائم (Access Token)', 'Permanent access token')} hint={saved || <>{p('أنشئه من', 'Create it under')} <Out href={SYSTEM_USERS}>System users</Out> {p('بصلاحيتي', 'with')} <bdi>whatsapp_business_messaging</bdi> {p('و', 'and')} <bdi>whatsapp_business_management</bdi>.</>}>
          <PasswordInput locale={locale} value={form.token} onChange={set('token')} autoComplete="new-password" placeholder={account?.tokenHint} />
        </Field>
        <Field label={p('مفتاح التطبيق السري (App Secret)', 'App secret')} hint={saved || <>{p('من', 'In')} <Out href={APPS}>{p('تطبيقك في Meta', 'your Meta app')}</Out>{p('، ثم App settings ثم Basic. نتأكد به أن الرسائل الواردة من Meta فعلًا.', ', App settings, Basic. It proves incoming messages really are from Meta.')}</>}>
          <PasswordInput locale={locale} value={form.appSecret} onChange={set('appSecret')} autoComplete="new-password" />
        </Field>
        <Field label={p('اسم الرقم عندك (اختياري)', 'Your name for the number (optional)')} hint={p('لك ولفريقك، لا يراه العميل.', 'For you and your team; customers do not see it.')}>
          <Input value={form.label} onChange={set('label')} dir="auto" maxLength={120} placeholder={p('مثال: المبيعات', 'Example: Sales')} />
        </Field>
      </Card>
      <aside>
        <section className="dsh-card dsh-test">
          <header className="dsh-plate">
            <span className="dsh-mark" aria-hidden>{result?.phone?.name ? [...result.phone.name][0] : <BadgeCheck size={24} />}</span>
            <div>
              <b><bdi>{result?.phone?.name || p('اسم نشاطك', 'Your business')}</bdi></b>
              <Phone>{result?.phone?.number || '+966 •• ••• ••••'}</Phone>
            </div>
          </header>
          <Line locale={locale} result={result} busy={busy === 'test'} />
          <Problem locale={locale} error={error} />
          <div className="dsh-stack is-tight">
            {result?.ok ? (
              <Button type="submit" icon={Power} busy={busy === 'save'}>
                {account ? p('احفظ وشغّل الرقم', 'Save and turn on') : p('شغّل الرقم', 'Turn the number on')}
              </Button>
            ) : (
              <Button type="submit" icon={FlaskConical} busy={busy === 'test'} disabled={!filled}>
                {p('اختبر الربط', 'Test the connection')}
              </Button>
            )}
            {onCancel && (
              <Button kind="quiet" onClick={onCancel}>
                {p('إلغاء', 'Cancel')}
              </Button>
            )}
            <small className="dsh-dim">{p('الاختبار لا يرسل أي رسالة لأحد.', 'The test sends nobody a message.')}</small>
          </div>
        </section>
      </aside>
    </form>
  );
}

/** Whether Meta delivers what customers write to this site, and how to make it. */
function Receiving({ locale, account, path, reload }) {
  const p = t(locale);
  const toast = useToast();
  const [origin, setOrigin] = useState('');
  const [busy, setBusy] = useState(false);
  const [moving, setMoving] = useState(null); // the address Meta delivers to now
  useEffect(() => setOrigin(window.location.origin), []);
  const secure = origin.startsWith('https:');
  async function link(replace) {
    setBusy(true);
    try {
      await api(wa(`meta/accounts/${account.id}/webhook`), { method: 'POST', body: { url: `${origin}${path}`, replace } });
      await reload();
      toast(p('رُبط الاستقبال. أرسل رسالة إلى الرقم لتتأكد.', 'Receiving is linked. Send the number a message to make sure.'));
    } catch (err) {
      if (err.code === 'webhook_elsewhere') setMoving(err.detail);
      else toast(errorText(locale, err), 'bad');
    }
    setBusy(false);
  }
  return (
    <Card
      title={p('استقبال رسائل العملاء', 'Receiving customers’ messages')}
      aside={account.webhookAt ? <Badge tone="good">{p('يعمل', 'Working')}</Badge> : <Badge tone="warn">{p('لم يصل شيء بعد', 'Nothing received yet')}</Badge>}
    >
      <p className="dsh-dim">
        {account.webhookAt
          ? <>{p('آخر ما وصل من Meta:', 'Last received from Meta:')} <bdi>{when(locale, account.webhookAt)}</bdi></>
          : p('بدون هذه الخطوة يُرسل الرقم فقط: لا تظهر الردود، ولا من وصلته الرسالة وقرأها.', 'Without this step the number only sends: replies, deliveries and reads do not show.')}
      </p>
      {secure && (
        <div className="dsh-row">
          <Button kind="quiet" icon={RefreshCw} busy={busy} onClick={() => link(false)}>
            {account.webhookAt ? p('أعد ربط الاستقبال', 'Link receiving again') : p('اربط الاستقبال تلقائيًا', 'Link receiving automatically')}
          </Button>
        </div>
      )}
      <details className="dsh-more" open={!secure || undefined}>
        <summary>{p('الربط يدويًا من Meta', 'Link it by hand in Meta')}</summary>
        <WebhookDetails locale={locale} path={path} token={account.verifyToken} />
      </details>
      {moving && (
        <Confirm locale={locale} title={p('نقل الاستقبال إلى هنا؟', 'Move receiving here?')} action={p('انقله إلى هنا', 'Move it here')} onConfirm={() => link(true)} onClose={() => setMoving(null)}>
          <p>{p('رسائل هذا الحساب تصل الآن إلى عنوان آخر، وسيتوقف عن استقبالها:', 'This account’s messages now go to another address, which will stop getting them:')}</p>
          <p><bdi dir="ltr">{moving}</bdi></p>
        </Confirm>
      )}
    </Card>
  );
}

const REASONS = {
  PROMOTIONAL: ['فيه كلام ترويجي لا يناسب نوعه', 'It is promotional, which does not fit its kind'],
  INVALID_FORMAT: ['تنسيق المتغيرات أو النص غير صحيح', 'The variables or text are not formatted correctly'],
  TAG_CONTENT_MISMATCH: ['اللغة أو النوع لا يطابق المحتوى', 'The language or kind does not match the content'],
  ABUSIVE_CONTENT: ['محتوى مخالف لسياسات Meta', 'The content breaks Meta’s policies'],
  SCAM: ['اعتبرته Meta محتوى احتياليًا', 'Meta took it for a scam'],
};

function TemplateList({ locale, account }) {
  const p = t(locale);
  const toast = useToast();
  const { data, error, reload } = useTemplates(account.id);
  const [editing, setEditing] = useState(null); // {} for a new one
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setBusy(true);
    await api(wa(`meta/accounts/${account.id}/templates?fresh=1`)).catch((err) => toast(errorText(locale, err), 'bad'));
    await reload();
    setBusy(false);
  };
  const remove = () =>
    api(wa(`meta/accounts/${account.id}/templates/${removing.id}`), { method: 'DELETE' }).then(
      async () => {
        await reload();
        toast(p('حُذف القالب', 'Template deleted'));
      },
      (err) => toast(errorText(locale, err), 'bad'),
    );
  return (
    <section className="dsh-saved" id="templates">
      <header>
        <div>
          <h2>{p('القوالب المعتمدة', 'Approved templates')}</h2>
          <p>{p('تبدأ بها أي محادثة. وبعد أن يرد العميل تكتب له بحرية 24 ساعة.', 'They start any conversation. Once the customer replies, you write freely for 24 hours.')}</p>
        </div>
        <div className="dsh-row">
          <Button kind="ghost" icon={RefreshCw} label={p('حدّث القوالب من Meta', 'Refresh templates from Meta')} busy={busy} onClick={refresh} />
          <Button kind="quiet" icon={Plus} onClick={() => setEditing({})}>
            {p('قالب جديد', 'New template')}
          </Button>
        </div>
      </header>
      <Problem locale={locale} error={error} />
      {!data && !error && <Loading locale={locale} />}
      {data && !data.templates.length && (
        <Empty title={p('اكتب أول قالب', 'Write your first template')} action={<Button kind="quiet" icon={Plus} onClick={() => setEditing({})}>{p('قالب جديد', 'New template')}</Button>}>
          {p('تراجعه Meta غالبًا خلال دقائق، ثم تستخدمه في أي حملة.', 'Meta usually reviews it within minutes, and then any campaign can use it.')}
        </Empty>
      )}
      {data?.templates.length > 0 && (
        <ul className="dsh-official">
          {data.templates.map((x) => (
            <li key={x.id}>
              <header>
                <div>
                  <h3><bdi>{nameText(x.name)}</bdi></h3>
                  <small className="dsh-dim">{categoryText(locale, x.category)}{p('، ', ', ')}{languageText(locale, x.language)}</small>
                </div>
                <TemplateStatus locale={locale} template={x} />
              </header>
              <OfficialPreview locale={locale} template={x} />
              {x.reason && <small className="is-bad-text">{REASONS[x.reason] ? p(...REASONS[x.reason]) : <bdi>{x.reason}</bdi>}</small>}
              {x.status === 'APPROVED' && !x.usable && <small className="dsh-dim">{p('هذا النوع لا يُرسل من هنا.', 'This kind cannot be sent from here.')}</small>}
              <footer>
                {x.usable && (
                  <Button kind="quiet" size="small" icon={Megaphone} href={`${pages(locale)}/campaigns/new?account=${account.id}&official=${x.id}`}>
                    {p('استخدمه في حملة', 'Use in a campaign')}
                  </Button>
                )}
                {bodyOf(x) && x.category !== 'AUTHENTICATION' && ['APPROVED', 'REJECTED', 'PAUSED'].includes(x.status) && <Button kind="ghost" size="small" icon={Pencil} label={`${p('تعديل', 'Edit')}: ${x.name}`} onClick={() => setEditing(x)} />}
                <Button kind="ghost" size="small" icon={Trash2} label={`${p('حذف', 'Delete')}: ${x.name}`} onClick={() => setRemoving(x)} />
              </footer>
            </li>
          ))}
        </ul>
      )}
      {editing && <TemplateEditor locale={locale} accountId={account.id} template={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={reload} />}
      {removing && (
        <Confirm locale={locale} danger title={p(`حذف قالب «${nameText(removing.name)}»؟`, `Delete “${nameText(removing.name)}”?`)} action={p('حذف القالب', 'Delete template')} onConfirm={remove} onClose={() => setRemoving(null)}>
          <p>{p('يُحذف من حسابك في Meta أيضًا، وتتوقف الحملات التي لم تنته منه.', 'It is deleted from your Meta account too, and unfinished campaigns that use it will stop.')}</p>
        </Confirm>
      )}
    </section>
  );
}

const QUALITY = { GREEN: ['جودة عالية', 'High quality', 'good'], YELLOW: ['جودة متوسطة', 'Medium quality', 'warn'], RED: ['جودة منخفضة', 'Low quality', 'bad'] };
const STATE = { connected: ['يعمل', 'On', 'good'], off: ['متوقف', 'Off', 'mute'], error: ['لا يعمل', 'Not working', 'bad'], elsewhere: ['يعمل من خادم آخر', 'On another server', 'mute'] };

function OfficialNumber({ locale, account, overview, reload, onEdit }) {
  const p = t(locale);
  const toast = useToast();
  const base = pages(locale);
  const [asking, setAsking] = useState(null); // 'pause' | 'delete'
  const [busy, setBusy] = useState(false);
  const act = async (request, done) => {
    setBusy(true);
    try {
      await request;
      toast(done);
    } catch (err) {
      toast(errorText(locale, err), 'bad');
    }
    await reload();
    setBusy(false);
  };
  const connect = () => act(api(wa(`meta/accounts/${account.id}/connect`), { method: 'POST' }), p('الرقم يعمل الآن', 'The number is on'));
  const { counts } = account;
  const on = account.state === 'connected';
  const why = account.error && explainMeta(account.error, locale === 'ar');
  const [state, quality] = [STATE[account.state], QUALITY[account.quality]];
  return (
    <>
      <section className="dsh-card dsh-official-number">
        <div className="dsh-plate is-big">
          <span className="dsh-mark" aria-hidden>{[...(account.name || account.label)][0]}</span>
          <div>
            <h2>
              <bdi>{account.name || account.label}</bdi> <BadgeCheck size={20} aria-hidden />
            </h2>
            <Phone>{account.phone}</Phone>
            <div className="dsh-row">
              <Badge tone={state[2]} live={on}>{p(state[0], state[1])}</Badge>
              {quality && <Badge tone={quality[2]}>{p(quality[0], quality[1])}</Badge>}
              {account.name && account.label !== account.name && <small className="dsh-dim"><bdi>{account.label}</bdi></small>}
            </div>
          </div>
          <div className="dsh-row">
            {on ? (
              <Button icon={Megaphone} href={`${base}/campaigns/new?account=${account.id}`}>
                {p('حملة جديدة', 'New campaign')}
              </Button>
            ) : (
              account.state !== 'elsewhere' && (
                <Button icon={Play} busy={busy} onClick={connect}>
                  {p('شغّل الرقم', 'Turn the number on')}
                </Button>
              )
            )}
            <Button kind="quiet" icon={MessagesSquare} href={`${base}?accountId=${account.id}`}>
              {p('المحادثات', 'Chats')}
            </Button>
            <Menu
              label={p('خيارات الرقم', 'Number options')}
              items={[
                { icon: ChartColumn, label: p('تقارير الحملات', 'Campaign reports'), href: `/${locale}/dashboard/reports` },
                { icon: Pencil, label: p('تعديل البيانات', 'Edit details'), onClick: onEdit },
                on && { icon: Pause, label: p('إيقاف مؤقت', 'Pause'), onClick: () => setAsking('pause') },
                { icon: Trash2, label: p('حذف الرقم من هنا', 'Remove the number from here'), danger: true, onClick: () => setAsking('delete') },
              ]}
              trigger={(props) => <Button {...props} kind="quiet" icon={Ellipsis} label={p('خيارات الرقم', 'Number options')} />}
            />
          </div>
        </div>
        {account.state === 'error' && (
          <Notice tone="bad" action={<Button kind="quiet" size="small" onClick={onEdit}>{p('تعديل البيانات', 'Edit details')}</Button>}>
            {why ? `${why.title}. ${why.fix}` : <bdi>{account.error}</bdi>}
          </Notice>
        )}
        {account.state === 'elsewhere' && (
          <Notice tone="warn" action={<Button kind="quiet" size="small" onClick={onEdit}>{p('أدخل البيانات هنا', 'Enter the details here')}</Button>}>
            {p('أُضيف هذا الرقم من نسخة أخرى للموقع، والتوكن محفوظ عليها وحدها.', 'This number was added on another copy of the site, and its token is kept only there.')}
          </Notice>
        )}
        <Funnel
          steps={[
            { label: p('أُرسلت', 'Sent'), value: counts.sent },
            { label: p('وصلت', 'Delivered'), value: counts.delivered, of: counts.sent },
            { label: p('قُرئت', 'Read'), value: counts.read, of: counts.sent },
            { label: p('لم تصل', 'Not delivered'), value: counts.failed, of: counts.sent },
            { label: p('رسائل العملاء', 'From customers'), value: counts.received },
          ]}
        />
        <small className="dsh-dim">{p(`آخر ${num(overview.days)} يومًا، حملات ومحادثات.`, `The last ${num(overview.days)} days, campaigns and chats.`)}</small>
      </section>
      <Receiving key={account.id} locale={locale} account={account} path={overview.webhookPath} reload={reload} />
      {account.state !== 'elsewhere' && <TemplateList key={`t${account.id}`} locale={locale} account={account} />}
      {asking === 'pause' && (
        <Confirm locale={locale} title={p('إيقاف الرقم مؤقتًا؟', 'Pause this number?')} action={p('إيقاف مؤقت', 'Pause')} onConfirm={() => act(api(wa(`meta/accounts/${account.id}/disconnect`), { method: 'POST' }), p('توقف الرقم', 'The number is off'))} onClose={() => setAsking(null)}>
          <p>{p('تتوقف حملاته ولا يُرسل شيء حتى تشغّله من جديد. البيانات تبقى محفوظة.', 'Its campaigns stop and nothing is sent until you turn it on again. The details stay saved.')}</p>
        </Confirm>
      )}
      {asking === 'delete' && (
        <Confirm locale={locale} danger type={account.label} title={p('حذف الرقم من هنا؟', 'Remove this number from here?')} action={p('حذف نهائي', 'Delete permanently')} onConfirm={() => act(api(wa(`meta/accounts/${account.id}`), { method: 'DELETE' }), p('حُذف الرقم', 'Number removed'))} onClose={() => setAsking(null)}>
          <p>{p('تُحذف محادثاته وملفاته وحملاته من هنا ولا يمكن استرجاعها. الرقم وقوالبه في Meta لا تتأثر.', 'Its chats, files and campaigns are deleted from here and cannot be brought back. The number and its templates at Meta are not affected.')}</p>
        </Confirm>
      )}
    </>
  );
}

export default function Meta({ locale, chosen }) {
  const p = t(locale);
  const { data, error, reload } = useApi(wa('meta'), 8000);
  const [accountId, setAccountId] = useState(chosen || null);
  const [form, setForm] = useState(null); // 'new' | 'edit'
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;
  const { accounts } = data;
  const account = accounts.find((a) => a.id === accountId) || accounts[0];
  const open = !account || form;
  return (
    <div className="dsh-stack">
      <PageHead locale={locale} title={p('واتساب الرسمي', 'Official WhatsApp')} about={p('رقم مسجل عند Meta مباشرة: لا يعتمد على موبايل ولا كود، ومحادثاته وحملاته وتقاريره في نفس الصفحات.', 'A number registered with Meta itself: no phone, no code, and its chats, campaigns and reports are on the same pages.')}>
        {account && !form && (
          <>
            {accounts.length > 1 && <Select locale={locale} label={p('الرقم', 'Number')} value={account.id} onChange={setAccountId} options={accounts.map((a) => ({ value: a.id, label: a.label, about: a.phone && <Phone>{a.phone}</Phone>, tone: STATE[a.state][2] }))} />}
            <Button kind="quiet" icon={Plus} onClick={() => setForm('new')}>
              {p('أضف رقمًا رسميًا', 'Add an official number')}
            </Button>
          </>
        )}
      </PageHead>
      <Problem locale={locale} error={error} />
      <Kinds locale={locale} official />
      {open ? (
        <>
        <Connect
          key={form === 'edit' ? account.id : 'new'}
          locale={locale}
          account={form === 'edit' ? account : null}
          onCancel={account ? () => setForm(null) : undefined}
          onDone={async (id) => {
            await reload();
            setAccountId(id);
            setForm(null);
          }}
        />
        {form !== 'edit' && (
          <>
            <Card title={p('استقبال رسائل العملاء (Webhook)', 'Receiving customers’ messages (webhook)')}>
              <WebhookDetails locale={locale} path={data.webhookPath} token={data.verifyToken} />
            </Card>
            <Card title={p('محادثات الرقم الرسمي', 'The official number’s chats')}>
              <p className="dsh-dim">
                {p('بعد تشغيل الرقم تفتح محادثاته في صفحة', 'Once the number is on, its chats open on the')} <Link href={pages(locale)}>{p('المحادثات', 'Chats')}</Link>{p(' نفسها. اختر الرقم من القائمة أعلى الصفحة لتنتقل بينه وبين الأرقام المربوطة.', ' page. Pick the number from the list at the top to switch between it and the linked numbers.')}
              </p>
            </Card>
          </>
        )}
        </>
      ) : (
        <OfficialNumber locale={locale} account={account} overview={data} reload={reload} onEdit={() => setForm('edit')} />
      )}
    </div>
  );
}
