'use client';

import { useState } from 'react';
import { localPhone } from '@/lib/agent/phone';
import { useAgent } from './AgentContext';
import CallPanel from './CallPanel';
import { useApi } from './api';
import { Mode, OutcomeBadge, useOutcomeOptions } from './common';
import { Badge, Card, Loading, PageHead, Pager, Problem, Select, Table, Title } from './kit';
import { length, t, when } from './text';

export default function Calls({ locale }) {
  const p = t(locale);
  const { name, base, path } = useAgent();
  const [outcome, setOutcome] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const options = [{ value: '', label: p('كل المكالمات', 'All calls') }, { value: 'active', label: p('جارية الآن', 'In progress'), tone: 'info' }, ...useOutcomeOptions(locale, outcome)];
  const { data, error } = useApi(path(`calls?${new URLSearchParams({ outcome, page })}`), 4000);

  return (
    <>
      <PageHead locale={locale} trail={[{ label: name, href: base }]} title={p('المكالمات', 'Calls')}>
        <div style={{ width: 220 }}>
          <Select
            locale={locale}
            label={p('تصفية بالنتيجة', 'Filter by outcome')}
            value={outcome}
            options={options}
            onChange={(value) => {
              setOutcome(value);
              setPage(0);
            }}
          />
        </div>
      </PageHead>
      <Problem locale={locale} error={error} />
      {!data && !error && <Loading locale={locale} />}
      {data && (
        <Card flush>
          <Table
            rows={data.calls}
            onRow={(c) => setOpen(c.id)}
            empty={outcome ? p('لا توجد مكالمات بهذه النتيجة.', 'No calls with this outcome.') : p('ستظهر المكالمات هنا بعد بدء أول حملة.', 'Calls appear here once the first campaign starts.')}
            columns={[
              {
                key: 'name',
                label: p('العميل', 'Customer'),
                cell: (c) => (
                  <Title onClick={() => setOpen(c.id)} sub={c.name && <bdi>{localPhone(c.phone)}</bdi>}>
                    {c.name || <bdi>{localPhone(c.phone)}</bdi>}
                  </Title>
                ),
              },
              {
                key: 'outcome',
                label: p('النتيجة', 'Outcome'),
                cell: (c) =>
                  c.status === 'active' ? (
                    <Badge tone="info" live>
                      {p('جارية', 'In progress')}
                    </Badge>
                  ) : (
                    <OutcomeBadge locale={locale} outcome={c.outcome} />
                  ),
              },
              { key: 'note', label: p('ملاحظة', 'Note'), wide: true, cell: (c) => <bdi>{c.note || c.error || '–'}</bdi> },
              { key: 'length', label: p('المدة', 'Length'), num: true, cell: (c) => length(c.duration_secs) },
              { key: 'time', label: p('الوقت', 'Time'), cell: (c) => <span className="dsh-dim">{when(locale, c.started_at)}</span> },
              {
                key: 'campaign',
                label: p('الحملة', 'Campaign'),
                cell: (c) => (
                  <span>
                    {c.campaign || p('مكالمة اختبار', 'Test call')}
                    <span className="dsh-sub">
                      <Mode locale={locale} mode={c.mode} />
                    </span>
                  </span>
                ),
              },
            ]}
          />
          <Pager locale={locale} page={page} setPage={setPage} found={data.found} size={data.pageSize} />
        </Card>
      )}
      {open && <CallPanel locale={locale} id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
