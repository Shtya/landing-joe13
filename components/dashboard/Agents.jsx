'use client';

import { AudioLines, Ellipsis, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { allOutcomes } from '@/lib/agent/outcomes';
import { TYPES, typeOf } from '@/lib/agent/types';
import { api, useApi } from './api';
import { traceItem } from './common';
import { Badge, Button, Choice, Confirm, Dialog, Empty, Field, Input, Loading, Menu, PageHead, Problem, Trace, useToast } from './kit';
import { errorText, num, t } from './text';

export default function Agents({ locale }) {
  const p = t(locale);
  const toast = useToast();
  const base = `/${locale}/dashboard/agents`;
  const { data, error, reload } = useApi('agents', 5000);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  const add = (
    <Button icon={Plus} onClick={() => setAdding(true)}>
      {p('إضافة موظف آلي', 'Add agent')}
    </Button>
  );
  const remove = () =>
    api(`agents/${removing.id}`, { method: 'DELETE' }).then(
      () => {
        toast(p('تم الحذف', 'Deleted'));
        return reload();
      },
      (err) => toast(errorText(locale, err), 'bad'),
    );

  return (
    <>
      <PageHead locale={locale} title={p('الموظفون الآليون', 'Agents')} about={p('كل موظف آلي له كلامه وصوته ورقمه وحملاته.', 'Each agent has its own script, voice, number and campaigns.')}>
        {data.agents.length > 0 && add}
      </PageHead>
      <Problem locale={locale} error={error} />

      {!data.agents.length ? (
        <Empty title={p('أضف أول موظف آلي', 'Add your first agent')} action={add}>
          {p('اختر وظيفته، ثم جرّبه بحملة تجريبية قبل أن يتصل بأي عميل.', 'Choose what it does, then try it with a test campaign before it calls anyone.')}
        </Empty>
      ) : (
        <ul className="dsh-agents">
          {data.agents.map((a) => {
            const type = typeOf(a.type);
            const kind = { type, outcomes: allOutcomes(type), locale };
            // real calls as soon as there are any, test ones until then
            const live = a.recent.some((c) => c.mode === 'live');
            const calls = a.recent.filter((c) => (c.mode === 'live') === live);
            return (
              <li key={a.id}>
                <div className="dsh-agent-name">
                  <span className="dsh-mark">
                    <AudioLines size={22} aria-hidden />
                  </span>
                  <div>
                    <h2>
                      <Link href={`${base}/${a.id}`}>{a.name}</Link>
                    </h2>
                    <p>{a.company || type.name[locale]}</p>
                  </div>
                </div>
                <Trace size={48} items={calls.map((c) => traceItem(kind, c))} label={p(`آخر المكالمات: ${num(calls.length)}`, `Latest calls: ${num(calls.length)}`)} />
                <dl>
                  <div>
                    <dt>{p('العملاء', 'Customers')}</dt>
                    <dd>{num(a.customers)}</dd>
                  </div>
                  <div>
                    <dt>{type.goal.label[locale]}</dt>
                    <dd>{num(a.confirmed)}</dd>
                  </div>
                </dl>
                <div className="dsh-agent-end">
                  {a.running ? (
                    <Badge tone="info" live>
                      {p('يعمل', 'Running')}
                    </Badge>
                  ) : a.ready ? (
                    <Badge tone="good">{p('جاهز', 'Ready')}</Badge>
                  ) : (
                    <Badge tone="warn">{p('الربط غير مكتمل', 'Setup not finished')}</Badge>
                  )}
                  <Menu
                    label={a.name}
                    items={[
                      { icon: SlidersHorizontal, label: p('الإعدادات', 'Settings'), href: `${base}/${a.id}/settings` },
                      { icon: Trash2, label: p('حذف', 'Delete'), danger: true, onClick: () => setRemoving(a) },
                    ]}
                    trigger={(props) => <Button {...props} kind="ghost" size="small" icon={Ellipsis} label={p(`خيارات ${a.name}`, `Options for ${a.name}`)} />}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {adding && <AddAgent locale={locale} base={base} onClose={() => setAdding(false)} />}
      {removing && (
        <Confirm locale={locale} danger title={p(`حذف «${removing.name}»؟`, `Delete “${removing.name}”?`)} action={p('حذف نهائي', 'Delete permanently')} type={removing.name.trim()} onConfirm={remove} onClose={() => setRemoving(null)}>
          <p>{p('ستُحذف كل حملاته ومكالماته ونتائجه، ولا يمكن استرجاعها.', 'All its campaigns, calls and results are deleted and cannot be brought back.')}</p>
        </Confirm>
      )}
    </>
  );
}

function AddAgent({ locale, base, onClose }) {
  const p = t(locale);
  const router = useRouter();
  const [name, setName] = useState('');
  const [type, setType] = useState(TYPES[0].id);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { id } = await api('agents', { method: 'POST', body: { name, type } });
      router.push(`${base}/${id}/settings`);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <Dialog
      locale={locale}
      title={p('إضافة موظف آلي', 'Add agent')}
      onClose={onClose}
      actions={
        <>
          <Button type="submit" form="add-agent" busy={busy}>
            {p('إضافة', 'Add')}
          </Button>
          <Button kind="quiet" onClick={onClose}>
            {p('إلغاء', 'Cancel')}
          </Button>
        </>
      }
    >
      <form id="add-agent" onSubmit={submit} className="dsh-stack">
        <Field label={p('الاسم في لوحة التحكم', 'Name in the dashboard')} hint={p('لا يسمعه العميل.', 'Customers do not hear it.')}>
          <Input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={60} required dir="auto" autoFocus />
        </Field>
        <Choice label={p('وظيفته', 'What it does')} value={type} onChange={setType} options={TYPES.map((kind) => ({ value: kind.id, label: kind.name[locale], about: kind.about[locale] }))} />
        <Problem locale={locale} error={error} />
      </form>
    </Dialog>
  );
}
