'use client';

import { ChartColumn, Download, Ellipsis, MessageCircle, Pause, Pencil, Play, Send, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useState } from 'react';
import { explainMeta } from '@/lib/whatsapp/joe13/meta/errors';
import { slotsOf } from '@/lib/whatsapp/joe13/meta/template';
import { api, useApi } from '../api';
import { Bars, Button, Card, Confirm, Dialog, Field, Funnel, Input, Loading, Menu, Notice, PageHead, Pager, Problem, SearchInput, Select, Table, Title, Trace, useToast } from '../kit';
import { errorText, num, t, when } from '../text';
import { MessageEditor, Preview } from './Message';
import { OfficialMessage, OfficialPreview, messageReady, templateBody } from './official';
import { Mode, PaceFields, Phone, STAGES, StageBadge, StartDialog, Status, hoursText, pages, paceBody, paceOf, traceItem, wa } from './parts';

export default function Campaign({ locale, id }) {
  const p = t(locale);
  const router = useRouter();
  const toast = useToast();
  const base = pages(locale);
  const [stage, setStage] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(null); // 'start' | 'edit' | 'me' | 'delete'
  const term = useDeferredValue(search);
  const { data, error, reload } = useApi(wa(`campaigns/${id}?${new URLSearchParams({ stage, q: term, page })}`), 3000);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  const { campaign, account, counts, hold } = data;
  const real = campaign.mode === 'live';
  const pace = paceOf(campaign);
  const editable = campaign.status === 'draft' || campaign.status === 'paused';
  const stopped = explainMeta(campaign.last_error, locale === 'ar');
  const times = hoursText(p, campaign.start_hour, campaign.end_hour);
  const filter = (value) => {
    setStage(value);
    setPage(0);
  };
  const act = async (action) => {
    try {
      await api(wa(`campaigns/${id}`), { method: 'PATCH', body: { action } });
      await reload();
      toast(action === 'start' ? p('بدأ الإرسال', 'Sending started') : p('توقفت الحملة', 'Campaign paused'));
    } catch (err) {
      toast(errorText(locale, err), 'bad');
    }
  };
  const remove = () => api(wa(`campaigns/${id}`), { method: 'DELETE' }).then(() => router.push(`${base}/campaigns`), (err) => toast(errorText(locale, err), 'bad'));
  const chat = (person) => `${base}?tab=chats&accountId=${campaign.account_id}&conversationId=${person.conversation_id}`;

  return (
    <>
      <PageHead
        locale={locale}
        trail={[{ label: p('حملات واتساب', 'WhatsApp campaigns'), href: `${base}/campaigns` }]}
        title={campaign.name}
        badge={<Status locale={locale} status={campaign.status} />}
        about={
          <>
            <Mode locale={locale} mode={campaign.mode} /> {p('من', 'from')} <bdi>{account.label}</bdi>
          </>
        }
      >
        {campaign.status === 'running' && (
          <Button icon={Pause} onClick={() => act('pause')}>
            {p('إيقاف مؤقت', 'Pause')}
          </Button>
        )}
        {editable && (
          <Button icon={Play} disabled={real && !account.connected} onClick={() => (real ? setDialog('start') : act('start'))}>
            {campaign.status === 'draft' ? p('ابدأ الإرسال', 'Start sending') : p('متابعة الإرسال', 'Resume sending')}
          </Button>
        )}
        {editable && (
          <Button kind="quiet" icon={Pencil} onClick={() => setDialog('edit')}>
            {p('تعديل', 'Edit')}
          </Button>
        )}
        {counts.remaining < counts.total && (
          <Button kind="quiet" icon={ChartColumn} href={`/${locale}/dashboard/reports?campaign=${id}`}>
            {p('تقرير الحملة', 'Campaign report')}
          </Button>
        )}
        <Menu
          label={p('خيارات الحملة', 'Campaign options')}
          items={[
            account.connected && { icon: Send, label: p('أرسلها لي أولًا', 'Send it to me first'), onClick: () => setDialog('me') },
            { icon: Download, label: p('تنزيل النتائج', 'Download results'), href: `${wa(`campaigns/${id}/export`)}?lang=${locale}`, download: '' },
            campaign.status !== 'running' && { icon: Trash2, label: p('حذف الحملة', 'Delete campaign'), danger: true, onClick: () => setDialog('delete') },
          ]}
          trigger={(props) => <Button {...props} kind="quiet" icon={Ellipsis} label={p('خيارات الحملة', 'Campaign options')} />}
        />
      </PageHead>

      <Problem locale={locale} error={error} />
      {campaign.last_error && (
        <Notice tone="bad">
          {campaign.last_error === 'no_access' ? (
            p('توقفت الحملة: من بدأها لم يعد يملك صلاحية الإرسال من هذا الرقم.', 'The campaign stopped: the person who started it can no longer send from this number.')
          ) : (
            stopped ? `${p('توقفت الحملة:', 'The campaign stopped:')} ${stopped.title}. ${stopped.fix}` : <>
              {p('توقفت الحملة لأن آخر الرسائل لم تُرسل:', 'The campaign stopped because the latest messages were not sent:')} <bdi>{campaign.last_error}</bdi>
            </>
          )}
        </Notice>
      )}
      {real && !account.connected && campaign.status !== 'done' && (
        <Notice
          tone="warn"
          action={
            <Button kind="quiet" size="small" href={account.official ? `${base}/meta?account=${account.id}` : `${base}?tab=accounts`}>
              {account.official ? p('واتساب الرسمي', 'Official WhatsApp') : p('الأرقام المربوطة', 'Linked numbers')}
            </Button>
          }
        >
          {campaign.status === 'running' ? p('الرقم غير متصل. يكمل الإرسال وحده عندما يتصل.', 'The number is not connected. Sending carries on by itself once it is.') : p('الرقم غير متصل. أعد ربطه حتى تبدأ الإرسال.', 'The number is not connected. Connect it before you start.')}
        </Notice>
      )}
      {hold === 'hours' && <Notice>{p(`خارج مواعيد الإرسال. تكمل الحملة ${times} في الأيام المحددة.`, `Outside sending hours. The campaign carries on ${times} on the chosen days.`)}</Notice>}
      {hold === 'daily_limit' && <Notice>{p(`وصل الرقم إلى ${num(campaign.daily_limit)} رسالة في آخر 24 ساعة. تكمل الحملة وحدها بعد ذلك.`, `The number has sent ${num(campaign.daily_limit)} messages in the last 24 hours. The campaign carries on by itself after that.`)}</Notice>}

      <Card>
        <Funnel
          steps={[
            { label: p('الأشخاص', 'People'), value: counts.total },
            { label: p('أُرسلت', 'Sent'), value: counts.sent, of: counts.total },
            { label: p('قُرئت', 'Read'), value: counts.read, of: counts.sent },
            { label: p('ردوا', 'Replied'), value: counts.replied, of: counts.sent },
          ]}
        />
        <Trace big size={72} items={data.trace.map((x) => traceItem(locale, x))} label={p('تقدم الحملة', 'Campaign progress')} />
        <p className="dsh-trace-key">
          <span>
            {data.traceStep > 1 ? p(`عينة: شخص من كل ${num(data.traceStep)}.`, `A sample: one person in every ${num(data.traceStep)}.`) : p('كل خط شخص.', 'Each line is a person.')} {p('كلما طال اقترب من الرد.', 'The taller it is, the closer they got to a reply.')}
          </span>
          <span>{counts.remaining ? p(`باقٍ ${num(counts.remaining)}`, `${num(counts.remaining)} left`) : p('انتهى الإرسال للجميع', 'Everyone has been sent to')}</span>
        </p>
        {data.stages.length > 0 && <Bars rows={data.stages.map((s) => ({ key: s.stage, n: s.n, label: STAGES[s.stage]?.[locale] || s.stage, tone: STAGES[s.stage]?.tone || 'mute' }))} onPick={(value) => filter(value === stage ? '' : value)} picked={stage} />}
      </Card>

      <div className="dsh-new is-even">
        <Card flush>
          <div className="dsh-tools">
            <SearchInput
              locale={locale}
              value={search}
              placeholder={p('ابحث بالاسم أو الرقم', 'Search name or number')}
              onChange={(value) => {
                setSearch(value);
                setPage(0);
              }}
            />
            <Select locale={locale} label={p('تصفية بالنتيجة', 'Filter by result')} value={stage} onChange={filter} options={[{ value: '', label: p('الكل', 'Everyone') }, { value: 'waiting', label: p('في الانتظار', 'Waiting') }, ...Object.entries(STAGES).map(([value, s]) => ({ value, label: s[locale], tone: s.tone }))]} />
          </div>
          <Table
            rows={data.contacts}
            empty={p('لا يوجد أحد بهذا البحث.', 'Nobody matches.')}
            columns={[
              {
                key: 'name',
                label: p('الشخص', 'Person'),
                cell: (c) => (
                  <Title sub={c.name && c.phone && <Phone>{c.phone}</Phone>}>
                    <bdi>{c.name || <Phone>{c.phone || p('رقم مخفي', 'Hidden number')}</Phone>}</bdi>
                  </Title>
                ),
              },
              {
                key: 'stage',
                label: p('النتيجة', 'Result'),
                cell: (c) => (
                  <span title={c.error || undefined}>
                    <StageBadge locale={locale} person={c} />
                    {c.stage === 'failed' && explainMeta(c.error, locale === 'ar') && <small className="dsh-sub">{explainMeta(c.error, locale === 'ar').title}</small>}
                    {c.status === 'pending' && c.attempts > 0 && (
                      <small className="dsh-sub">
                        {p('يعاد', 'Retry')} {when(locale, c.next_attempt_at)}
                      </small>
                    )}
                  </span>
                ),
              },
              { key: 'at', label: p('أُرسلت', 'Sent'), cell: (c) => <span className="dsh-dim">{when(locale, c.sent_at)}</span> },
              { key: 'open', label: '', end: true, cell: (c) => c.conversation_id && <Button kind="ghost" size="small" icon={MessageCircle} label={p('افتح المحادثة', 'Open chat')} href={chat(c)} /> },
            ]}
          />
          <Pager locale={locale} page={page} setPage={setPage} found={data.found} size={data.pageSize} />
        </Card>
        <aside>
          <Card title={p('الرسالة', 'Message')}>
            {campaign.meta ? <OfficialPreview locale={locale} template={campaign.meta.template} values={shownValues(p, campaign.meta)} media={campaign.meta.media} /> : <Preview locale={locale} body={campaign.body} name={data.contacts.find((c) => c.name)?.name} />}
            {real && (
              <small className="dsh-dim">
                {campaign.gap_secs ? p(`رسالة كل ${num(campaign.gap_secs)} ثانية، ${times}، وبحد أقصى ${num(campaign.daily_limit)} في اليوم.`, `One every ${num(campaign.gap_secs)} seconds, ${times}, ${num(campaign.daily_limit)} a day at most.`) : p(`بدون انتظار بين الرسائل، ${times}، وبحد أقصى ${num(campaign.daily_limit)} في اليوم.`, `No wait between messages, ${times}, ${num(campaign.daily_limit)} a day at most.`)}
              </small>
            )}
          </Card>
        </aside>
      </div>

      {dialog === 'start' && <StartDialog locale={locale} account={account} total={counts.remaining} pace={pace} action={campaign.status === 'draft' ? p('ابدأ الإرسال', 'Start sending') : p('متابعة الإرسال', 'Resume sending')} onConfirm={() => act('start')} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && (
        <Confirm locale={locale} danger title={p('حذف الحملة؟', 'Delete this campaign?')} action={p('حذف نهائي', 'Delete permanently')} onConfirm={remove} onClose={() => setDialog(null)}>
          <p>{p('تُحذف نتائجها ولا يمكن استرجاعها. الرسائل التي أُرسلت تبقى في محادثاتها.', 'Its results are deleted and cannot be brought back. Messages already sent stay in their chats.')}</p>
        </Confirm>
      )}
      {dialog === 'edit' && <Edit locale={locale} account={account} campaign={campaign} pace={pace} templates={data.templates} reload={reload} onClose={() => setDialog(null)} />}
      {dialog === 'me' && <SendToMe locale={locale} campaign={campaign} onClose={() => setDialog(null)} />}
    </>
  );
}

/** The campaign's variables as words: the text, or what takes its place for each person. */
const shownValues = (p, { template, fill }) =>
  Object.fromEntries(slotsOf(template).map(({ key }) => [key, fill[key]?.kind === 'name' ? p('[الاسم]', '[name]') : fill[key]?.kind === 'column' ? `[${fill[key].column}]` : fill[key]?.text]));

function Edit({ locale, account, campaign, pace: saved, templates, reload, onClose }) {
  const p = t(locale);
  const toast = useToast();
  const [name, setName] = useState(campaign.name);
  const [body, setBody] = useState(campaign.body);
  const [message, setMessage] = useState(campaign.meta || { template: null, fill: {}, media: null });
  const [pace, setPace] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function save() {
    setBusy(true);
    try {
      await api(wa(`campaigns/${campaign.id}`), { method: 'PUT', body: { name, ...(account.official ? { template: templateBody(message) } : { body }), ...paceBody(pace) } });
      await reload();
      toast(p('حُفظت التعديلات', 'Changes saved'));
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
      title={p('تعديل الحملة', 'Edit campaign')}
      about={campaign.status === 'paused' ? p('من وصلتهم الرسالة من قبل لا تُرسل لهم مرة أخرى.', 'People who already got the message do not get it again.') : undefined}
      onClose={onClose}
      actions={
        <>
          <Button onClick={save} busy={busy} disabled={name.trim().length < 2 || !(account.official ? messageReady(message) : body.trim())}>
            {p('حفظ التعديلات', 'Save changes')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <Field label={p('اسم الحملة', 'Campaign name')}>
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} dir="auto" />
      </Field>
      {account.official ? (
        <>
          <OfficialPreview locale={locale} template={message.template} values={message.template ? shownValues(p, message) : {}} media={message.media} />
          <OfficialMessage locale={locale} accountId={account.id} message={message} onChange={setMessage} columns={campaign.columns || []} />
        </>
      ) : (
        <MessageEditor locale={locale} body={body} onChange={setBody} templates={templates} reload={reload} />
      )}
      <PaceFields locale={locale} value={pace} onChange={setPace} official={account.official} />
      <Problem locale={locale} error={error} />
    </Dialog>
  );
}

function SendToMe({ locale, campaign, onClose }) {
  const p = t(locale);
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function send() {
    setBusy(true);
    setError(null);
    try {
      await api(wa('campaigns/test-message'), { method: 'POST', body: { accountId: campaign.account_id, phone, ...(campaign.meta ? { template: templateBody(campaign.meta) } : { body: campaign.body }) } });
      toast(p('أُرسلت. راجعها على جوالك.', 'Sent. Check your phone.'));
      onClose();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }
  return (
    <Dialog
      locale={locale}
      title={p('أرسلها لي أولًا', 'Send it to me first')}
      onClose={onClose}
      actions={
        <>
          <Button onClick={send} busy={busy} disabled={phone.replace(/\D/g, '').length < 8}>
            {p('أرسل رسالة واحدة', 'Send one message')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <Field label={p('رقمك', 'Your number')} hint={p('رقم آخر غير الذي ترسل منه الحملة، حتى ترى الرسالة كما يراها العميل.', 'Another number than the campaign’s, to see the message as a customer does.')}>
        <Input type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+966 5X XXX XXXX" />
      </Field>
      <Problem locale={locale} error={error} />
    </Dialog>
  );
}
