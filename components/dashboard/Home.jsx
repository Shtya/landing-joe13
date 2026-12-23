'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAgent } from './AgentContext';
import { useApi } from './api';
import { Mode, Numbers, Outcomes, StatusBadge, traceItem } from './common';
import { Button, Card, Empty, Loading, Notice, PageHead, Problem, Table, Title, Trace } from './kit';
import { num, percent, t, when } from './text';

export default function Home({ locale }) {
  const p = t(locale);
  const router = useRouter();
  const { name, base, type, successLabel, outcomes, path } = useAgent();
  const { data, error } = useApi(path('overview'), 4000);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  // Test runs never mix with real numbers: show real ones as soon as they exist.
  const mode = data.totals.live.total ? 'live' : 'test';
  const calls = data.recent.filter((c) => c.mode === mode);
  const create = (
    <Button icon={Plus} href={`${base}/campaigns/new`}>
      {p('حملة جديدة', 'New campaign')}
    </Button>
  );

  return (
    <>
      <PageHead locale={locale} title={name}>
        {data.campaigns.length > 0 && create}
      </PageHead>
      <Problem locale={locale} error={error} />

      {data.missing.length > 0 && (
        <Notice
          action={
            <Button kind="quiet" size="small" href={`${base}/setup`}>
              {p('أكمل الربط', 'Finish setup')}
            </Button>
          }
        >
          {p('المكالمات الحقيقية غير مفعّلة بعد. يمكنك تجربة كل شيء بحملة تجريبية.', 'Real calls are not connected yet. You can try everything with a test campaign.')}
        </Notice>
      )}

      {!data.campaigns.length ? (
        <Empty title={p('ابدأ بأول حملة', 'Start your first campaign')} action={create}>
          {p('الصق قائمة العملاء من Excel، وشاهد نتيجة كل مكالمة لحظة انتهائها.', 'Paste a customer list from Excel and watch each result arrive as calls end.')}
        </Empty>
      ) : (
        <>
          <Card>
            <Numbers locale={locale} counts={data.totals[mode]} />
            {calls.length > 0 && (
              <>
                <Trace big size={72} items={calls.map((c) => traceItem({ type, outcomes, locale }, c))} label={p(`آخر ${num(calls.length)} مكالمة`, `Latest ${num(calls.length)} calls`)} />
                <p className="dsh-trace-key">
                  <span>{p(`آخر المكالمات (${num(calls.length)}). كلما طال الخط اقترب العميل من الهدف.`, `Latest calls (${num(calls.length)}). The taller the line, the closer the customer got.`)}</span>
                  <Mode locale={locale} mode={mode} />
                </p>
                <Outcomes locale={locale} rows={data.outcomes.filter((o) => o.mode === mode)} />
              </>
            )}
          </Card>

          <Card flush title={p('الحملات', 'Campaigns')}>
            <Table
              rows={data.campaigns}
              onRow={(c) => router.push(`${base}/campaigns/${c.id}`)}
              columns={[
                {
                  key: 'name',
                  label: p('الحملة', 'Campaign'),
                  cell: (c) => (
                    <Title href={`${base}/campaigns/${c.id}`} sub={<Mode locale={locale} mode={c.mode} />}>
                      {c.name}
                    </Title>
                  ),
                },
                { key: 'status', label: p('الحالة', 'Status'), cell: (c) => <StatusBadge locale={locale} status={c.status} /> },
                { key: 'progress', label: p('تم الاتصال', 'Called'), num: true, cell: (c) => p(`${num(c.total - c.remaining)} من ${num(c.total)}`, `${num(c.total - c.remaining)} of ${num(c.total)}`) },
                {
                  key: 'agreed',
                  label: successLabel[locale],
                  num: true,
                  cell: (c) => (
                    <span>
                      {num(c.agreed)} <small>{percent(c.agreed, c.answered)}</small>
                    </span>
                  ),
                },
                { key: 'confirmed', label: type.goal.label[locale], num: true, cell: (c) => num(c.confirmed) },
                { key: 'created', label: p('أُنشئت', 'Created'), cell: (c) => <span className="dsh-dim">{when(locale, c.created_at)}</span> },
              ]}
            />
          </Card>
        </>
      )}
    </>
  );
}
