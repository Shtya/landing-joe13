'use client';

import { FlaskConical, PhoneOutgoing, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { localPhone, saudiMobile } from '@/lib/agent/phone';
import { useAgent } from './AgentContext';
import { api } from './api';
import { Button, Card, Choice, Field, Input, PageHead, Problem, Table, Textarea } from './kit';
import { readFile, readList } from './list';
import { num, t } from './text';

/** The kind's sample customers, laid out like a paste from Excel. */
const sampleList = (type) =>
  [['رقم الجوال', 'الاسم', ...type.contactFields.map((f) => f.label.ar)], ...type.sample.map((row, i) => [`050000000${i + 1}`, ...row])].map((row) => row.join('\t')).join('\n');

export default function NewCampaign({ locale }) {
  const p = t(locale);
  const router = useRouter();
  const { name: agentName, type, base, path } = useAgent();
  const columns = type.contactFields;
  const [name, setName] = useState('');
  const [mode, setMode] = useState('test');
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const list = useMemo(() => {
    const contacts = readList(text, columns);
    const phones = contacts.map((c) => saudiMobile(c.phone));
    const good = new Set(phones.filter(Boolean)).size;
    const bad = contacts.filter((_, i) => !phones[i]);
    return { contacts, good, bad, repeated: contacts.length - bad.length - good };
  }, [text, columns]);

  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { id } = await api(path('campaigns'), { method: 'POST', body: { name, mode, contacts: list.contacts } });
      router.push(`${base}/campaigns/${id}`);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }
  const load = async (file) => file && setText(await readFile(file));

  return (
    <form onSubmit={create} className="dsh-stack">
      <PageHead locale={locale} trail={[{ label: agentName, href: base }]} title={p('حملة جديدة', 'New campaign')} />
      <div className="dsh-new">
        <div className="dsh-stack">
          <Card>
            <Field label={p('اسم الحملة', 'Campaign name')}>
              <Input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={120} required dir="auto" placeholder={p('مثال: شرائح شهر ديسمبر', 'Example: December SIMs')} />
            </Field>
            <Choice
              label={p('نوع المكالمات', 'Kind of calls')}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'test', icon: FlaskConical, label: p('تجربة', 'Test'), about: p('مكالمات تمثيلية بنتائج عشوائية. لا يرن أي جوال.', 'Pretend calls with random results. No phone rings.') },
                { value: 'live', icon: PhoneOutgoing, label: p('حقيقية', 'Real'), about: p('اتصال فعلي بالعملاء. تعمل بعد إكمال الربط.', 'Calls the customers for real. Works once setup is complete.') },
              ]}
            />
          </Card>

          <Card
            title={p('قائمة العملاء', 'Customer list')}
            aside={
              mode === 'test' && (
                <Button kind="quiet" size="small" onClick={() => setText(sampleList(type))}>
                  {p('استخدم قائمة تجريبية', 'Use a sample list')}
                </Button>
              )
            }
          >
            <div
              className={over ? 'dsh-drop is-over' : 'dsh-drop'}
              onDragEnter={() => setOver(true)}
              onDragLeave={() => setOver(false)}
              onDrop={() => setOver(false)}
            >
              <Upload size={24} aria-hidden />
              <b>{p('اسحب ملف Excel أو CSV هنا أو اضغط لاختياره', 'Drop an Excel or CSV file here or press to choose one')}</b>
              <small>
                {p('رقم الجوال مطلوب. اختياري: ', 'The mobile number is required. Optional: ')}
                {[p('الاسم', 'Name'), ...columns.map((f) => f.label[locale])].join(p('، ', ', '))}
              </small>
              {/* the input covers the box, so dropping on it works by itself */}
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.txt,.tsv"
                aria-label={p('ملف العملاء', 'Customer file')}
                onChange={(e) => {
                  load(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <Field label={p('أو الصق الأعمدة من Excel', 'Or paste the columns from Excel')}>
              <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} dir="auto" placeholder={sampleList(type).split('\n').slice(0, 3).join('\n')} />
            </Field>
            {list.contacts.length > 0 && (
              <Table
                rows={list.contacts.slice(0, 5).map((c, i) => ({ ...c, id: i }))}
                columns={[
                  { key: 'phone', label: p('الجوال', 'Mobile'), num: true, cell: (c) => (saudiMobile(c.phone) ? <bdi>{localPhone(saudiMobile(c.phone))}</bdi> : <bdi className="is-bad-text">{c.phone || '—'}</bdi>) },
                  { key: 'name', label: p('الاسم', 'Name'), cell: (c) => c.name || '–' },
                  ...columns.map((f) => ({ key: f.key, label: f.label[locale], cell: (c) => c.fields[f.key] || '–' })),
                ]}
              />
            )}
          </Card>
        </div>

        <aside>
          <Card>
            <dl className="dsh-sum" aria-live="polite">
              <div>
                <dt>{p('سيُتصل بهم', 'Will be called')}</dt>
                <dd>{num(list.good)}</dd>
              </div>
              <div>
                <dt>{p('مكرر، يُحذف', 'Repeated, skipped')}</dt>
                <dd>{num(list.repeated)}</dd>
              </div>
              <div>
                <dt>{p('غير صحيح، يُحذف', 'Invalid, skipped')}</dt>
                <dd className={list.bad.length ? 'is-bad-text' : undefined}>{num(list.bad.length)}</dd>
              </div>
            </dl>
            {list.bad.length > 0 && (
              <small className="dsh-dim">
                <bdi>{list.bad.slice(0, 4).map((c) => c.phone || '—').join('  ')}</bdi>
              </small>
            )}
            <Problem locale={locale} error={error} />
            <Button type="submit" busy={busy} disabled={!list.good}>
              {p('إنشاء الحملة', 'Create campaign')}
            </Button>
            <small className="dsh-dim">{p('لا يبدأ الاتصال إلا عندما تضغط «ابدأ الاتصال» في صفحة الحملة.', 'Calling begins only when you press Start calling on the campaign page.')}</small>
          </Card>
        </aside>
      </div>
    </form>
  );
}
