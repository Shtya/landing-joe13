'use client';

import { ChartColumn, Check, ClipboardCheck, Download, Ellipsis, Pause, Play, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useState } from 'react';
import { localPhone } from '@/lib/agent/phone';
import { useAgent } from './AgentContext';
import CallPanel from './CallPanel';
import { api, useApi } from './api';
import { Mode, Numbers, OutcomeBadge, Outcomes, StatusBadge, traceItem, useOutcomeOptions } from './common';
import { Badge, Button, Card, Confirm, Dialog, Field, Loading, Menu, Notice, PageHead, Pager, Problem, SearchInput, Select, Table, Textarea, Title, Trace, useToast } from './kit';
import { readList } from './list';
import { errorText, num, t, when } from './text';

export default function Campaign({ locale, id }) {
  const p = t(locale);
  const router = useRouter();
  const toast = useToast();
  const agent = useAgent();
  const { type, base } = agent;
  const [outcome, setOutcome] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null); // a call
  const [dialog, setDialog] = useState(null); // 'start' | 'goal' | 'delete'
  const options = [
    { value: '', label: p('كل العملاء', 'All customers') },
    { value: 'waiting', label: p('في الانتظار', 'Waiting') },
    { value: 'confirmed', label: type.goal.label[locale] },
    ...useOutcomeOptions(locale, outcome),
  ];

  const term = useDeferredValue(search);
  const { data, error, reload } = useApi(`campaigns/${id}?${new URLSearchParams({ outcome, q: term, page })}`, 3000);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;
  const { campaign, counts, hours } = data;

  /** Do something, refresh, and say what happened. */
  const run = async (work, done) => {
    try {
      const result = await work();
      await reload();
      if (done) toast(typeof done === 'function' ? done(result) : done);
    } catch (err) {
      toast(errorText(locale, err), 'bad');
    }
  };
  const act = (action) => run(() => api(`campaigns/${id}`, { method: 'PATCH', body: { action } }), action === 'start' ? p('بدأ الاتصال', 'Calling started') : p('توقفت الحملة', 'Campaign paused'));
  const confirmGoal = (phones, done) => run(() => api(`campaigns/${id}/confirmed`, { method: 'POST', body: { phones } }), done);
  const remove = () => api(`campaigns/${id}`, { method: 'DELETE' }).then(() => router.push(base), (err) => toast(errorText(locale, err), 'bad'));
  const filter = (value) => {
    setOutcome(value);
    setPage(0);
  };

  const real = campaign.mode === 'live';
  const notReady = real && data.missing.length > 0;
  const setup = (
    <Button kind="quiet" size="small" href={`${base}/setup`}>
      {p('أكمل الربط', 'Finish setup')}
    </Button>
  );
  const times = p(`بين ${hours.startHour}:00 و${hours.endHour}:00 بتوقيت الرياض`, `between ${hours.startHour}:00 and ${hours.endHour}:00 Riyadh time`);

  return (
    <>
      <PageHead locale={locale} trail={[{ label: agent.name, href: base }]} title={campaign.name} badge={<StatusBadge locale={locale} status={campaign.status} />} about={<Mode locale={locale} mode={campaign.mode} />}>
        {campaign.status === 'running' && (
          <Button icon={Pause} onClick={() => act('pause')}>
            {p('إيقاف مؤقت', 'Pause')}
          </Button>
        )}
        {(campaign.status === 'draft' || campaign.status === 'paused') && (
          <Button icon={Play} disabled={notReady} onClick={() => (real ? setDialog('start') : act('start'))}>
            {campaign.status === 'draft' ? p('ابدأ الاتصال', 'Start calling') : p('متابعة الاتصال', 'Resume calling')}
          </Button>
        )}
        <Menu
          label={p('خيارات الحملة', 'Campaign options')}
          items={[
            { icon: ChartColumn, label: p('تقرير الحملة', 'Campaign report'), href: `/${locale}/dashboard/reports?of=calls&campaign=${id}` },
            { icon: Download, label: p('تنزيل النتائج', 'Download results'), href: `/api/agent/campaigns/${id}/export?lang=${locale}`, download: '' },
            { icon: ClipboardCheck, label: type.goal.add[locale], onClick: () => setDialog('goal') },
            campaign.status !== 'running' && { icon: Trash2, label: p('حذف الحملة', 'Delete campaign'), danger: true, onClick: () => setDialog('delete') },
          ]}
          trigger={(props) => <Button {...props} kind="quiet" icon={Ellipsis} label={p('خيارات الحملة', 'Campaign options')} />}
        />
      </PageHead>

      <Problem locale={locale} error={error} />
      {campaign.last_error && (
        <Notice tone="bad">
          {p('توقفت الحملة لأن مزود المكالمات رفض الاتصال:', 'The campaign stopped because the calling provider refused the call:')} <bdi>{campaign.last_error}</bdi>
        </Notice>
      )}
      {notReady && (
        <Notice tone="warn" action={setup}>
          {campaign.status === 'running' ? p('الاتصال متوقف لأن الربط لم يعد مكتملًا.', 'Calling is on hold because setup is no longer complete.') : p('أكمل الربط حتى تبدأ المكالمات الحقيقية.', 'Finish setup before real calls can start.')}
        </Notice>
      )}
      {real && !notReady && campaign.status === 'running' && !data.openNow && <Notice>{p(`خارج ساعات الاتصال. تُستأنف المكالمات ${times} في الأيام المحددة.`, `Outside calling hours. Calls resume ${times} on the chosen days.`)}</Notice>}

      <Card>
        <Numbers locale={locale} counts={counts} />
        <Trace big size={72} items={data.trace.map((c) => traceItem({ ...agent, locale }, c))} label={p('تقدم الحملة', 'Campaign progress')} />
        <p className="dsh-trace-key">
          <span>
            {data.traceStep > 1 ? p(`عينة: عميل من كل ${num(data.traceStep)}.`, `A sample: one customer in every ${num(data.traceStep)}.`) : p('كل خط عميل.', 'Each line is a customer.')} {p('كلما طال اقترب من الهدف.', 'The taller it is, the closer they got.')}
          </span>
          <span>{counts.remaining ? p(`باقٍ ${num(counts.remaining)}`, `${num(counts.remaining)} left`) : p('اكتمل الاتصال بالجميع', 'Everyone has been called')}</span>
        </p>
        {data.outcomes.length > 0 && <Outcomes locale={locale} rows={data.outcomes} onPick={(value) => filter(value === outcome ? '' : value)} picked={outcome} />}
      </Card>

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
          <Select locale={locale} label={p('تصفية بالنتيجة', 'Filter by outcome')} value={outcome} onChange={filter} options={options} />
        </div>
        <Table
          rows={data.contacts}
          empty={p('لا يوجد عملاء بهذا البحث.', 'No customers match.')}
          canOpen={(c) => c.call_id}
          onRow={(c) => setOpen(c.call_id)}
          columns={[
            {
              key: 'name',
              label: p('العميل', 'Customer'),
              cell: (c) => (
                <Title onClick={c.call_id ? () => setOpen(c.call_id) : undefined} sub={c.name && <bdi>{localPhone(c.phone)}</bdi>}>
                  {c.name || <bdi>{localPhone(c.phone)}</bdi>}
                </Title>
              ),
            },
            {
              key: 'outcome',
              label: p('النتيجة', 'Outcome'),
              cell: (c) =>
                c.status === 'calling' ? (
                  <Badge tone="info" live>
                    {p('يتصل الآن', 'Calling now')}
                  </Badge>
                ) : (
                  <span>
                    {c.outcome ? <OutcomeBadge locale={locale} outcome={c.outcome} /> : <Badge>{p('في الانتظار', 'Waiting')}</Badge>}
                    {c.status === 'pending' && c.attempts > 0 && (
                      <small className="dsh-sub">
                        {p('يعاد', 'Retry')} {when(locale, c.next_attempt_at)}
                      </small>
                    )}
                  </span>
                ),
            },
            { key: 'note', label: p('ملاحظة', 'Note'), wide: true, cell: (c) => <bdi>{c.note || '–'}</bdi> },
            { key: 'tries', label: p('المحاولات', 'Tries'), num: true, cell: (c) => c.attempts },
            {
              key: 'goal',
              label: type.goal.mark[locale],
              end: true,
              cell: (c) =>
                c.goal_at ? (
                  <Badge tone="good">{p('مؤكد', 'Confirmed')}</Badge>
                ) : (
                  <Button kind="quiet" size="small" icon={Check} onClick={() => confirmGoal([c.phone], p('تم التأكيد', 'Confirmed'))}>
                    {type.goal.mark[locale]}
                  </Button>
                ),
            },
          ]}
        />
        <Pager locale={locale} page={page} setPage={setPage} found={data.found} size={data.pageSize} />
      </Card>

      {dialog === 'start' && (
        <Confirm locale={locale} title={p(`الاتصال بالعملاء (${num(counts.remaining)})؟`, `Call customers (${num(counts.remaining)})?`)} action={p('ابدأ الاتصال', 'Start calling')} onConfirm={() => act('start')} onClose={() => setDialog(null)}>
          <p>
            {p(
              `سيتصل الموظف الآلي بأرقام حقيقية ${times}، حتى ${hours.maxAttempts} محاولات لكل عميل، وتُحتسب تكلفة المكالمات.`,
              `The agent will ring real numbers ${times}, up to ${hours.maxAttempts} tries each, and the calls are billed.`,
            )}
          </p>
          <p>{p('تأكد أن هؤلاء العملاء وافقوا على التواصل معهم.', 'Make sure these customers agreed to be contacted.')}</p>
        </Confirm>
      )}
      {dialog === 'delete' && (
        <Confirm locale={locale} danger title={p('حذف الحملة؟', 'Delete this campaign?')} action={p('حذف نهائي', 'Delete permanently')} onConfirm={remove} onClose={() => setDialog(null)}>
          <p>{p('ستُحذف كل مكالماتها ونتائجها، ولا يمكن استرجاعها.', 'All its calls and results are deleted and cannot be brought back.')}</p>
        </Confirm>
      )}
      {dialog === 'goal' && <GoalList locale={locale} type={type} onClose={() => setDialog(null)} onSave={(phones) => confirmGoal(phones, ({ updated }) => p(`تم تأكيد ${num(updated)}`, `${num(updated)} confirmed`))} />}
      {open && <CallPanel locale={locale} id={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function GoalList({ locale, type, onSave, onClose }) {
  const p = t(locale);
  const [text, setText] = useState('');
  return (
    <Dialog
      locale={locale}
      title={type.goal.addTitle[locale]}
      onClose={onClose}
      actions={
        <>
          <Button disabled={!text.trim()} onClick={() => onSave(readList(text).map((r) => r.phone)).then(onClose)}>
            {p('تأكيد الأرقام', 'Confirm numbers')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <Field label={p('الأرقام', 'Numbers')} hint={p('رقم في كل سطر. لن يتصل بهم الموظف الآلي مرة أخرى في هذه الحملة.', 'One per line. The agent will not call them again in this campaign.')}>
        <Textarea rows={7} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="05XXXXXXXX" />
      </Field>
    </Dialog>
  );
}
