'use client';

import { Ellipsis, FlaskConical, PhoneOutgoing, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge, Bars, Button, Card, Chips, Choice, Code, Confirm, Dialog, Empty, Field, Funnel, Input, Menu, Notice, NumberInput, PageHead, SearchInput, Select, Switch, Table, Textarea, Title, Trace, useToast } from './kit';
import { t } from './text';

const COLORS = ['canvas', 'surface', 'raised', 'blue', 'good', 'info', 'warn', 'bad', 'mute'];
const LINE = [2, 4, 3, 5, 2, 4, 5, 2, 3, 4, 5, 4, 2, 5, 3].map((level) => ({ level, tone: { 2: 'mute', 3: 'warn', 4: 'good', 5: 'good' }[level] }));

/** Every building block in one place, live. Copy from here when making a screen. */
export default function Kit({ locale }) {
  const p = t(locale);
  const toast = useToast();
  const [v, setV] = useState({ pick: 'b', long: 3, days: [0, 2], n: 3, on: true, kind: 'a', q: '' });
  const [open, setOpen] = useState(null);
  const set = (key) => (value) => setV((s) => ({ ...s, [key]: value }));
  const options = [
    { value: 'a', label: p('خيار أول', 'First option'), tone: 'good' },
    { value: 'b', label: p('خيار ثانٍ', 'Second option'), about: p('مع سطر يشرحه', 'With a line that explains it'), tone: 'warn' },
    { value: 'c', label: p('خيار ثالث', 'Third option'), tone: 'mute' },
  ];

  return (
    <>
      <PageHead locale={locale} title={p('عناصر التصميم', 'Design kit')} about={p('كل شاشة جديدة تُبنى من هذه العناصر، فتخرج بالشكل نفسه.', 'Every new screen is built from these, so it comes out looking the same.')}>
        <Button kind="quiet">{p('إجراء ثانوي', 'Second action')}</Button>
        <Button icon={Plus}>{p('إجراء أساسي', 'Main action')}</Button>
      </PageHead>

      <div className="dsh-kit">
        <Card title={p('الألوان', 'Colours')}>
          <div className="dsh-swatches">
            {COLORS.map((c) => (
              <span key={c}>
                <i style={{ background: `var(--${c})` }} />
                <bdi>{c}</bdi>
              </span>
            ))}
          </div>
        </Card>

        <Card title={p('الأزرار', 'Buttons')}>
          <div className="dsh-row">
            <Button>{p('أساسي', 'Primary')}</Button>
            <Button kind="quiet">{p('هادئ', 'Quiet')}</Button>
            <Button kind="ghost">{p('خفيف', 'Ghost')}</Button>
            <Button kind="danger" icon={Trash2}>
              {p('حذف', 'Delete')}
            </Button>
          </div>
          <div className="dsh-row">
            <Button size="small">{p('صغير', 'Small')}</Button>
            <Button busy>{p('جارٍ العمل', 'Working')}</Button>
            <Button disabled>{p('معطّل', 'Disabled')}</Button>
            <Menu
              label={p('خيارات', 'Options')}
              items={[{ icon: Plus, label: p('إضافة', 'Add') }, { icon: Trash2, label: p('حذف', 'Delete'), danger: true }]}
              trigger={(props) => <Button {...props} kind="quiet" icon={Ellipsis} label={p('خيارات', 'Options')} />}
            />
          </div>
        </Card>

        <Card title={p('الحقول', 'Fields')}>
          <Field label={p('نص', 'Text')} hint={p('سطر يشرح الحقل.', 'A line that explains the field.')}>
            <Input placeholder={p('اكتب هنا', 'Type here')} dir="auto" />
          </Field>
          <Field label={p('نص طويل', 'Long text')}>
            <Textarea rows={2} dir="auto" />
          </Field>
          <Field label={p('رقم', 'Number')}>
            <NumberInput locale={locale} value={v.n} onChange={set('n')} min={1} max={9} unit={p('ساعة', 'h')} />
          </Field>
          <SearchInput locale={locale} value={v.q} onChange={set('q')} placeholder={p('بحث', 'Search')} />
          <Switch checked={v.on} onChange={set('on')} label={p('مفتاح', 'Switch')} hint={p('يعمل أو لا يعمل', 'On or off')} />
        </Card>

        <Card title={p('الاختيار', 'Choosing')}>
          <Field label={p('قائمة منسدلة', 'Dropdown')}>
            <Select locale={locale} value={v.pick} onChange={set('pick')} options={options} />
          </Field>
          <Field label={p('قائمة طويلة مع بحث', 'Long list with search')}>
            <Select locale={locale} value={v.long} onChange={set('long')} options={Array.from({ length: 24 }, (_, i) => ({ value: i, label: p(`عنصر ${i + 1}`, `Item ${i + 1}`) }))} />
          </Field>
          <Choice
            label={p('اختيار واحد مع شرح', 'One choice, explained')}
            value={v.kind}
            onChange={set('kind')}
            options={[
              { value: 'a', icon: FlaskConical, label: p('تجربة', 'Test'), about: p('لا يرن أي جوال', 'No phone rings') },
              { value: 'b', icon: PhoneOutgoing, label: p('حقيقية', 'Real'), about: p('اتصال فعلي', 'Really calls') },
            ]}
          />
          <Chips label={p('اختيار متعدد', 'Several choices')} options={[p('الأحد', 'Sunday'), p('الاثنين', 'Monday'), p('الثلاثاء', 'Tuesday')]} value={v.days} onChange={set('days')} />
        </Card>

        <Card title={p('الحالات والتنبيهات', 'States and notices')}>
          <div className="dsh-row">
            <Badge tone="good">{p('نجاح', 'Good')}</Badge>
            <Badge tone="info" live>
              {p('جارٍ الآن', 'Live')}
            </Badge>
            <Badge tone="warn">{p('انتباه', 'Attention')}</Badge>
            <Badge tone="bad">{p('مشكلة', 'Problem')}</Badge>
            <Badge>{p('محايد', 'Neutral')}</Badge>
          </div>
          <Notice>{p('معلومة تساعد على المتابعة.', 'Something that helps you go on.')}</Notice>
          <Notice tone="warn">{p('شيء يحتاج إكمالًا.', 'Something that needs finishing.')}</Notice>
          <Notice tone="bad">{p('ما الذي حدث، وكيف يُصلح.', 'What went wrong, and how to fix it.')}</Notice>
          <Code locale={locale}>npm run agent:worker</Code>
        </Card>

        <Card title={p('النوافذ', 'Windows')}>
          <div className="dsh-row">
            <Button kind="quiet" onClick={() => setOpen('dialog')}>
              {p('نافذة', 'Dialog')}
            </Button>
            <Button kind="quiet" onClick={() => setOpen('side')}>
              {p('لوحة جانبية', 'Side panel')}
            </Button>
            <Button kind="quiet" onClick={() => setOpen('confirm')}>
              {p('تأكيد', 'Confirm')}
            </Button>
            <Button kind="quiet" onClick={() => toast(p('تم الحفظ', 'Saved'))}>
              {p('إشعار', 'Toast')}
            </Button>
          </div>
          <Empty title={p('شاشة فارغة', 'Empty screen')}>{p('تقول ما الخطوة التالية.', 'Says what to do next.')}</Empty>
        </Card>
      </div>

      <Card title={p('الأرقام وخط المكالمات', 'Numbers and the call line')}>
        <Funnel
          steps={[
            { label: p('العملاء', 'Customers'), value: 1200 },
            { label: p('ردّوا', 'Answered'), value: 780, of: 1200 },
            { label: p('وافقوا', 'Agreed'), value: 412, of: 780 },
            { label: p('مؤكد', 'Confirmed'), value: 305, of: 1200 },
          ]}
        />
        <Trace big size={60} items={[...LINE, ...LINE, ...LINE]} label={p('مثال', 'Example')} />
        <Bars rows={options.map((o, i) => ({ key: o.value, label: o.label, tone: o.tone, n: 60 - i * 22 }))} />
      </Card>
      <Card flush title={p('الجدول', 'Table')}>
        <Table
          rows={options.map((o) => ({ ...o, id: o.value }))}
          onRow={() => setOpen('side')}
          columns={[
            { key: 'name', label: p('الاسم', 'Name'), cell: (r) => <Title onClick={() => setOpen('side')} sub={p('سطر ثانٍ', 'Second line')}>{r.label}</Title> },
            { key: 'state', label: p('الحالة', 'State'), cell: (r) => <Badge tone={r.tone}>{r.label}</Badge> },
            { key: 'n', label: p('العدد', 'Count'), num: true, cell: () => '1,204' },
          ]}
        />
      </Card>

      {(open === 'dialog' || open === 'side') && (
        <Dialog locale={locale} side={open === 'side'} title={p('عنوان واضح', 'A clear title')} onClose={() => setOpen(null)} actions={<Button onClick={() => setOpen(null)}>{p('تم', 'Done')}</Button>}>
          <Field label={p('قائمة داخل نافذة', 'Dropdown inside a window')}>
            <Select locale={locale} value={v.pick} onChange={set('pick')} options={options} />
          </Field>
        </Dialog>
      )}
      {open === 'confirm' && (
        <Confirm locale={locale} danger title={p('حذف العنصر؟', 'Delete this item?')} action={p('حذف', 'Delete')} type={p('حذف', 'delete')} onConfirm={() => {}} onClose={() => setOpen(null)}>
          <p>{p('لا يمكن التراجع.', 'This cannot be undone.')}</p>
        </Confirm>
      )}
    </>
  );
}
