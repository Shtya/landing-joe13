'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { localPhone } from '@/lib/agent/phone';
import { api, useApi } from './api';
import { Button, Card, Confirm, Dialog, Empty, Field, Loading, PageHead, Problem, SearchInput, Table, Textarea, Title, useToast } from './kit';
import { readList } from './list';
import { errorText, t, when } from './text';

export default function DoNotCall({ locale }) {
  const p = t(locale);
  const toast = useToast();
  const { data, error, reload } = useApi('do-not-call');
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);

  const run = (method, body, done) =>
    api('do-not-call', { method, body }).then(
      async () => {
        await reload();
        toast(done);
        return true;
      },
      (err) => toast(errorText(locale, err), 'bad'),
    );
  const add = async () => {
    if (!(await run('POST', { phones: readList(text).map((r) => r.phone) }, p('تمت الإضافة', 'Added')))) return;
    setText('');
    setAdding(false);
  };

  const digits = search.replace(/\D/g, '');
  const rows = (data?.numbers || []).filter((n) => !search || (digits && localPhone(n.phone).includes(digits)));
  const addButton = (
    <Button icon={Plus} onClick={() => setAdding(true)}>
      {p('إضافة أرقام', 'Add numbers')}
    </Button>
  );

  return (
    <>
      <PageHead locale={locale} title={p('عدم الاتصال', 'Do not call')} about={p('لا يتصل أي موظف آلي بهذه الأرقام ولا تصلها حملات واتساب. من يطلب ذلك في المكالمة أو برسالة يُضاف تلقائيًا.', 'No agent calls these numbers and no WhatsApp campaign reaches them. Customers who ask for this in a call or a message are added automatically.')}>
        {data?.numbers.length > 0 && addButton}
      </PageHead>
      <Problem locale={locale} error={error} />
      {!data && !error && <Loading locale={locale} />}
      {data && !data.numbers.length && (
        <Empty title={p('لا توجد أرقام ممنوعة', 'No blocked numbers')} action={addButton}>
          {p('أضف من طلبوا سابقًا عدم التواصل معهم قبل أن تبدأ أول حملة.', 'Before the first campaign, add anyone who already asked not to be contacted.')}
        </Empty>
      )}
      {data?.numbers.length > 0 && (
        <Card flush>
          <div className="dsh-tools">
            <SearchInput locale={locale} value={search} onChange={setSearch} placeholder={p('ابحث برقم الجوال', 'Search by mobile number')} />
          </div>
          <Table
            rows={rows}
            rowKey={(n) => n.phone}
            empty={p('هذا الرقم ليس في القائمة.', 'This number is not on the list.')}
            columns={[
              { key: 'phone', label: p('الجوال', 'Mobile'), cell: (n) => <Title><bdi className="dsh-num">{localPhone(n.phone)}</bdi></Title> },
              { key: 'reason', label: p('السبب', 'Reason'), wide: true, cell: (n) => <bdi>{n.reason || p('أُضيف يدويًا', 'Added by hand')}</bdi> },
              { key: 'added', label: p('أُضيف', 'Added'), cell: (n) => <span className="dsh-dim">{when(locale, n.created_at)}</span> },
              { key: 'remove', label: '', end: true, cell: (n) => <Button kind="ghost" size="small" icon={Trash2} label={p(`إزالة ${localPhone(n.phone)}`, `Remove ${localPhone(n.phone)}`)} onClick={() => setRemoving(n.phone)} /> },
            ]}
          />
        </Card>
      )}

      {adding && (
        <Dialog
          locale={locale}
          title={p('إضافة أرقام', 'Add numbers')}
          onClose={() => setAdding(false)}
          actions={
            <>
              <Button disabled={!text.trim()} onClick={add}>
                {p('إضافة', 'Add')}
              </Button>
              <Button kind="quiet" onClick={() => setAdding(false)}>
                {p('إلغاء', 'Cancel')}
              </Button>
            </>
          }
        >
          <Field label={p('الأرقام', 'Numbers')} hint={p('رقم في كل سطر.', 'One per line.')}>
            <Textarea rows={6} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="05XXXXXXXX" />
          </Field>
        </Dialog>
      )}
      {removing && (
        <Confirm locale={locale} danger title={p('إزالة الرقم من القائمة؟', 'Remove this number from the list?')} action={p('إزالة', 'Remove')} onConfirm={() => run('DELETE', { phone: removing }, p('تمت الإزالة', 'Removed'))} onClose={() => setRemoving(null)}>
          <p>
            {p('ستتمكن الحملات من الاتصال به مرة أخرى:', 'Campaigns will be able to call it again:')} <bdi>{localPhone(removing)}</bdi>
          </p>
        </Confirm>
      )}
    </>
  );
}
