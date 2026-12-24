'use client';

import { FileSpreadsheet, MessageCircle, Phone as PhoneIcon } from 'lucide-react';
import { useDeferredValue, useEffect, useState } from 'react';
import { LINE, allOutcomes } from '@/lib/agent/outcomes';
import { TYPES } from '@/lib/agent/types';
import { CALL_LISTS, FURTHEST, WHATSAPP_LISTS } from '@/lib/reports/lists.mjs';
import { useApi } from './api';
import { Badge, Bars, Button, Card, Days, Empty, Funnel, Loading, Notice, PageHead, Pager, Problem, SearchInput, Select, Table, Title } from './kit';
import { STATUS, num, percent, t, when } from './text';
import { STAGES } from './whatsapp/parts';

/*
 * What came out of the campaigns: one report for WhatsApp messages and one for
 * calls, in the same shape. Every list on it can be taken away as an Excel file.
 */
const WAITING = { ar: 'في الانتظار', en: 'Waiting', tone: 'mute' };
const REPORTS = {
  whatsapp: {
    api: '/api/v1/joe13/reports/whatsapp',
    lists: WHATSAPP_LISTS,
    stages: {
      ...STAGES,
      read: { ...FURTHEST.read, tone: 'info' },
      delivered: { ...FURTHEST.delivered, tone: 'info' },
      sent: { ...FURTHEST.sent, tone: 'warn' },
      waiting: WAITING,
    },
    reached: ['وصلتهم', 'Got it'],
    missed: ['لم تصلهم', 'Did not get it'],
    steps: (p, c) => [
      { label: p('الأشخاص', 'People'), value: c.total },
      { label: p('وصلتهم الرسالة', 'Got the message'), value: c.reached, of: c.total },
      { label: p('لم تصلهم', 'Did not get it'), value: c.missed, of: c.total },
      { label: p('ردوا', 'Replied'), value: c.replied, of: c.reached },
      { label: p('لم يردوا', 'No reply'), value: c.no_reply, of: c.reached },
    ],
    href: (base, c) => `${base}/whatsapp/campaigns/${c.id}`,
  },
  calls: {
    api: 'reports/calls',
    lists: CALL_LISTS,
    stages: { ...Object.assign({}, ...TYPES.map(allOutcomes)), waiting: WAITING, skipped: { ar: 'في قائمة عدم الاتصال', en: 'On the do-not-call list', tone: 'mute' } },
    reached: ['ردوا', 'Answered'],
    missed: ['لم يردوا', 'No answer'],
    steps: (p, c) => [
      { label: p('الأشخاص', 'People'), value: c.total },
      { label: p('ردوا على المكالمة', 'Answered'), value: c.reached, of: c.total },
      { label: p('لم يردوا', 'No answer'), value: c.missed, of: c.total },
      { label: p('لم نتصل بهم بعد', 'Not called yet'), value: c.waiting, of: c.total },
    ],
    href: (base, c) => `${base}/agents/${c.agent_id}/campaigns/${c.id}`,
  },
};
const PERIODS = [
  [0, 'كل الوقت', 'All time'],
  [1, 'اليوم', 'Today'],
  [7, 'آخر 7 أيام', 'Last 7 days'],
  [30, 'آخر 30 يومًا', 'Last 30 days'],
  [90, 'آخر 90 يومًا', 'Last 90 days'],
];
const url = (path) => (path.startsWith('/') ? path : `/api/agent/${path}`);

export default function Reports({ locale, start }) {
  const p = t(locale);
  const [of, setOf] = useState(start.of);
  const [campaign, setCampaign] = useState(start.campaign);
  const [days, setDays] = useState(0);
  // The address follows what is open, so a report can be kept or sent.
  useEffect(() => {
    const at = new URLSearchParams({ ...(of === 'calls' && { of }), ...(campaign && { campaign }) }).toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${at ? `?${at}` : ''}`);
  }, [of, campaign]);
  const kinds = [
    ['whatsapp', MessageCircle, p('رسائل واتساب', 'WhatsApp messages')],
    ['calls', PhoneIcon, p('المكالمات', 'Calls')],
  ];
  const scope = new URLSearchParams({ lang: locale, ...(campaign && { campaign }), ...(!campaign && days && { days }) }).toString();

  return (
    <>
      <PageHead locale={locale} title={p('التقارير', 'Reports')} about={p('من وصلته الرسالة ومن رد ومن لم نصل إليه، وكل قائمة تنزل ملف Excel.', 'Who got the message, who replied and who was not reached. Every list downloads as an Excel file.')}>
        <Button icon={FileSpreadsheet} href={`${url(REPORTS[of].api)}/export?${scope}`} download="">
          {p('تنزيل التقرير Excel', 'Download Excel report')}
        </Button>
      </PageHead>
      <div className="dsh-tabs" role="tablist" aria-label={p('نوع التقرير', 'Report')}>
        {kinds.map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={of === key}
            onClick={() => {
              if (of === key) return;
              setOf(key);
              setCampaign('');
            }}
          >
            <Icon size={18} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <Report key={of} locale={locale} kind={REPORTS[of]} scope={scope} campaign={campaign} setCampaign={setCampaign} days={days} setDays={setDays} />
    </>
  );
}

function Report({ locale, kind, scope, campaign, setCampaign, days, setDays }) {
  const p = t(locale);
  const base = `/${locale}/dashboard`;
  const { data, error } = useApi(`${kind.api}?${scope}`, 10000);
  const [last, setLast] = useState(null); // keeps the page in place while another campaign loads
  useEffect(() => {
    if (data) setLast(data);
  }, [data]);
  const [show, setShow] = useState(`list:${kind.lists[0].key}`);
  const shown = data || last;
  if (!shown) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  const { counts, campaigns } = shown;
  const picked = campaigns.find((c) => c.id === campaign);
  const pick = (value) => {
    setShow(value);
    document.getElementById('report-people')?.scrollIntoView({ block: 'start' });
  };
  const file = (value) => `${url(kind.api)}/export?${scope}&show=${encodeURIComponent(value)}`;
  const stage = (key) => kind.stages[key] || { ar: key, en: key, tone: 'mute' };
  const real = campaigns.filter((c) => c.mode === 'live');

  return (
    <>
      <Problem locale={locale} error={error} />
      {campaigns.length > 0 && (
        <div className="dsh-report-scope">
          <Select
            locale={locale}
            label={p('الحملة', 'Campaign')}
            value={campaign}
            onChange={setCampaign}
            options={[
              { value: '', label: p('كل الحملات الحقيقية', 'All real campaigns'), about: num(real.length) },
              ...campaigns.map((c) => ({ value: c.id, label: c.name, about: `${c.mode === 'test' ? p('تجربة، ', 'Test, ') : ''}${when(locale, c.created_at)}`, tone: STATUS[c.status].tone })),
            ]}
          />
          {!campaign && <Select locale={locale} label={p('الفترة', 'Period')} value={days} onChange={setDays} options={PERIODS.map(([value, ar, en]) => ({ value, label: p(ar, en) }))} />}
        </div>
      )}
      {picked?.mode === 'test' && <Notice>{p('هذه حملة تجربة: لم يُرسل شيء، والأرقام هنا مثال على شكل التقرير.', 'This is a test campaign: nothing was sent, and these numbers only show what a report looks like.')}</Notice>}

      {!counts.total ? (
        <Empty title={campaigns.length ? p('لا توجد نتائج هنا', 'No results here') : p('التقرير يبدأ مع أول حملة', 'The report starts with your first campaign')}>
          {!campaigns.length
            ? p('شغّل حملة، وتظهر النتائج هنا لحظة بلحظة.', 'Start a campaign and its results show up here as they come in.')
            : campaign || days
              ? p('اختر حملة أخرى أو فترة أطول.', 'Choose another campaign or a longer period.')
              : p('لم تبدأ حملة حقيقية بعد. لترى شكل التقرير، اختر حملة تجربة من القائمة أعلاه.', 'No real campaign has started yet. To see what a report looks like, choose a test campaign above.')}
        </Empty>
      ) : (
        <>
          <Card>
            <Funnel steps={kind.steps(p, counts)} />
            <Bars rows={shown.stages.map((s) => ({ key: s.stage, n: s.n, label: stage(s.stage)[locale], tone: stage(s.stage).tone }))} onPick={(key) => pick(`stage:${key}`)} picked={show.startsWith('stage:') ? show.slice(6) : ''} />
          </Card>

          <Card flush title={p('قوائم جاهزة', 'Ready lists')}>
            <Table
              rows={kind.lists}
              rowKey={(l) => l.key}
              columns={[
                {
                  key: 'name',
                  label: p('القائمة', 'List'),
                  cell: (l) => (
                    <Title onClick={() => pick(`list:${l.key}`)} sub={p(l.aboutAr, l.aboutEn)}>
                      {l[locale]}
                    </Title>
                  ),
                },
                { key: 'n', label: p('العدد', 'People'), num: true, cell: (l) => <b>{num(counts[l.key])}</b> },
                {
                  key: 'file',
                  label: '',
                  end: true,
                  cell: (l) =>
                    counts[l.key] > 0 && (
                      <Button kind="quiet" size="small" icon={FileSpreadsheet} href={file(`list:${l.key}`)} download="" aria-label={`Excel: ${l[locale]}`}>
                        Excel
                      </Button>
                    ),
                },
              ]}
            />
          </Card>

          {shown.days.length > 1 && (
            <Card title={p('يومًا بيوم', 'Day by day')}>
              <Days locale={locale} days={shown.days} reached={p(...kind.reached)} missed={p(...kind.missed)} />
            </Card>
          )}

          {!campaign && real.length > 1 && (
            <Card flush title={p('مقارنة الحملات', 'Campaigns compared')}>
              <Table
                rows={real}
                columns={[
                  {
                    key: 'name',
                    label: p('الحملة', 'Campaign'),
                    cell: (c) => (
                      <Title onClick={() => setCampaign(c.id)} sub={<><bdi>{c.about}</bdi>{p('، ', ', ')}<bdi>{when(locale, c.created_at)}</bdi></>}>
                        <bdi>{c.name}</bdi>
                      </Title>
                    ),
                  },
                  { key: 'total', label: p('الأشخاص', 'People'), num: true, cell: (c) => num(c.total) },
                  { key: 'reached', label: p(...kind.reached), num: true, cell: (c) => <Share n={c.reached} of={c.total} /> },
                  { key: 'missed', label: p(...kind.missed), num: true, cell: (c) => <Share n={c.missed} of={c.total} /> },
                  ...(kind.lists === WHATSAPP_LISTS
                    ? [
                        { key: 'off', label: p('ليس على واتساب', 'Not on WhatsApp'), num: true, cell: (c) => <Share n={c.off} of={c.total} /> },
                        { key: 'replied', label: p('ردوا', 'Replied'), num: true, cell: (c) => <Share n={c.replied} of={c.reached} /> },
                      ]
                    : []),
                  { key: 'status', label: p('الحالة', 'Status'), cell: (c) => <Badge tone={STATUS[c.status].tone}>{STATUS[c.status][locale]}</Badge> },
                ]}
              />
            </Card>
          )}
          <section id="report-people" className="dsh-report-people">
            <People key={`${scope}|${show}`} locale={locale} kind={kind} scope={scope} show={show} setShow={setShow} stages={shown.stages} stage={stage} file={file} />
          </section>

          {picked && (
            <p className="dsh-dim">
              <a href={kind.href(base, picked)}>{p('افتح الحملة نفسها', 'Open the campaign itself')}</a>
            </p>
          )}
        </>
      )}
    </>
  );
}

const Share = ({ n, of }) => (
  <>
    {num(n)} <small className="dsh-dim">{percent(n, of)}</small>
  </>
);

/** The people behind one list or one result. */
function People({ locale, kind, scope, show, setShow, stages, stage, file }) {
  const p = t(locale);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const term = useDeferredValue(search);
  const { data, error } = useApi(`${kind.api}/people?${scope}&${new URLSearchParams({ show, q: term, page })}`, 10000);
  const calls = kind.lists === CALL_LISTS;
  const options = [
    { value: 'all', label: p('الكل', 'Everyone') },
    ...kind.lists.map((l) => ({ value: `list:${l.key}`, label: l[locale], group: p('القوائم', 'Lists') })),
    ...stages.map((s) => ({ value: `stage:${s.stage}`, label: stage(s.stage)[locale], tone: stage(s.stage).tone, group: p('النتائج', 'Results') })),
  ];
  return (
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
        <Select locale={locale} label={p('من يظهر', 'Who to show')} value={show} onChange={setShow} options={options} />
        <Button kind="quiet" icon={FileSpreadsheet} href={file(show)} download="">
          Excel
        </Button>
      </div>
      <Problem locale={locale} error={error} />
      {!data && !error && <Loading locale={locale} />}
      {data && (
        <Table
          rows={data.people}
          empty={term ? p('لا يوجد أحد بهذا البحث.', 'Nobody matches.') : p('لا أحد في هذه القائمة.', 'Nobody on this list.')}
          columns={[
            {
              key: 'name',
              label: p('الشخص', 'Person'),
              cell: (r) => (
                <Title sub={r.name && r.phone && <bdi dir="ltr">{r.phone}</bdi>}>
                  <bdi dir={r.name ? undefined : 'ltr'}>{r.name || r.phone || p('رقم مخفي', 'Hidden number')}</bdi>
                </Title>
              ),
            },
            {
              key: 'stage',
              label: p('النتيجة', 'Result'),
              cell: (r) => (
                <span title={(r.stage === 'failed' && r.error) || undefined}>
                  <Badge tone={stage(r.stage).tone}>{stage(r.stage)[locale]}</Badge>
                </span>
              ),
            },
            calls
              ? { key: 'tries', label: p('المحاولات', 'Tries'), num: true, cell: (r) => num(r.attempts) }
              : { key: 'call', label: p('الاتصال بعد الرسالة', 'Call after the message'), cell: (r) => (r.call ? <Badge tone={r.call_answered ? 'good' : LINE[r.call_outcome]?.tone || 'mute'}>{r.call}</Badge> : <span className="dsh-dim">{p('لم نتصل', 'Not called')}</span>) },
            { key: 'campaign', label: p('الحملة', 'Campaign'), cell: (r) => <bdi className="dsh-dim">{r.campaign}</bdi> },
            { key: 'at', label: calls ? p('آخر اتصال', 'Last call') : p('آخر محاولة', 'Last try'), cell: (r) => <span className="dsh-dim">{when(locale, r.at)}</span> },
          ]}
        />
      )}
      {data && <Pager locale={locale} page={page} setPage={setPage} found={data.found} size={data.pageSize} />}
    </Card>
  );
}
