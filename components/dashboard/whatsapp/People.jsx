'use client';

import { FileSpreadsheet, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { latinDigits } from '@/lib/agent/phone';
import { api, useApi } from '../api';
import { Button, Field, Loading, Problem, SearchInput, Select, Table, Textarea } from '../kit';
import { readFile, readList } from '../list';
import { num, t, when } from '../text';
import { Phone, wa } from './parts';

const SHOWN = 150;
const MONTH = 30 * 86400000;
const isPhone = (cell) => /^\+?\d{8,15}$/.test(latinDigits(cell).replace(/[\s().-]/g, ''));

/** Tick people from the number's own chats. chosen: a Set of chat ids. */
export function ChatPicker({ locale, accountId, chosen, onChange, onLoaded }) {
  const p = t(locale);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const { data, error } = useApi(wa(`campaigns/chats?account=${accountId}`));
  useEffect(() => {
    if (data) onLoaded(data.chats);
  }, [data, onLoaded]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const digits = latinDigits(term).replace(/\D/g, '').replace(/^0+/, '');
    return (data?.chats || []).filter(
      (c) =>
        (filter === 'all' || (filter === 'unread' && c.unread > 0) || (filter === 'favorite' && c.favorite) || (filter === 'recent' && Date.now() - new Date(c.at) < MONTH) || (filter === 'chosen' && chosen.has(c.id))) &&
        (!term || c.name.toLowerCase().includes(term) || (digits && c.phone?.includes(digits))),
    );
  }, [data, search, filter, chosen]);

  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;
  if (!data.chats.length) return <p className="dsh-dim">{p('لا توجد محادثات على هذا الرقم بعد. أضف أرقامًا بدلًا منها.', 'This number has no chats yet. Add numbers instead.')}</p>;

  const all = rows.length > 0 && rows.every((c) => chosen.has(c.id));
  const set = (ids, on) => {
    const next = new Set(chosen);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    onChange(next);
  };
  return (
    <div className="dsh-people">
      <div className="dsh-people-tools">
        <SearchInput locale={locale} value={search} onChange={setSearch} placeholder={p('ابحث بالاسم أو الرقم', 'Search name or number')} />
        <Select
          locale={locale}
          label={p('تصفية المحادثات', 'Filter chats')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: p('كل المحادثات', 'All chats') },
            { value: 'recent', label: p('آخر 30 يومًا', 'Last 30 days') },
            { value: 'favorite', label: p('المفضلة', 'Favorites') },
            { value: 'unread', label: p('غير المقروءة', 'Unread') },
            { value: 'chosen', label: p('المختارة', 'Chosen') },
          ]}
        />
      </div>
      <label className="is-all">
        <input type="checkbox" checked={all} disabled={!rows.length} onChange={() => set(rows.map((c) => c.id), !all)} />
        <b>{p(`اختر الكل (${num(rows.length)})`, `Choose all (${num(rows.length)})`)}</b>
        <span>{p(`المختار ${num(chosen.size)}`, `${num(chosen.size)} chosen`)}</span>
      </label>
      <ul tabIndex={0} aria-label={p('المحادثات', 'Chats')}>
        {rows.slice(0, SHOWN).map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={chosen.has(c.id)} onChange={(e) => set([c.id], e.target.checked)} />
              <span>
                <b>{c.name ? <bdi>{c.name}</bdi> : <Phone>{c.phone || p('رقم مخفي', 'Hidden number')}</Phone>}</b>
                {c.name && c.phone && (
                  <small>
                    <Phone>{c.phone}</Phone>
                  </small>
                )}
              </span>
              <small>{when(locale, c.at)}</small>
            </label>
          </li>
        ))}
        {rows.length > SHOWN && <li className="is-note">{p(`و${num(rows.length - SHOWN)} غيرهم. ابحث لتصل إلى شخص بعينه.`, `And ${num(rows.length - SHOWN)} more. Search to find someone.`)}</li>}
        {!rows.length && <li className="is-note">{p('لا توجد محادثات بهذا البحث.', 'No chats match.')}</li>}
      </ul>
    </div>
  );
}

const sample = 'رقم الجوال\tالاسم\n+966 50 000 0001\tأبو فهد\n+966 50 000 0002\tنورة';

/** Numbers from a file or a paste. Calls onChange([{ phone, name, e164 }]) once the server has read them. */
export function NumberList({ locale, accountId, onChange, value, official }) {
  const p = t(locale);
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false);
  const rows = useMemo(() => readList(text, [], isPhone), [text]);

  useEffect(() => {
    setError(null);
    if (!rows.length) {
      setChecking(false);
      onChange([]);
      return undefined;
    }
    let live = true;
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const { phones } = await api(wa('campaigns/check'), { method: 'POST', body: { accountId, phones: rows.map((r) => r.phone.slice(0, 40)) } });
        if (live) onChange(rows.map((r, i) => ({ phone: r.phone.slice(0, 40), name: r.name.slice(0, 200), vars: r.vars, e164: phones[i] })));
      } catch (err) {
        if (live) setError(err);
      }
      if (live) setChecking(false);
    }, 350);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [rows, accountId, onChange]);

  const load = async (file) => {
    if (!file) return;
    try {
      setText(await readFile(file));
    } catch {
      setError({ code: 'bad_file' });
    }
  };
  return (
    <div className="dsh-stack">
      <div className={over ? 'dsh-drop is-over' : 'dsh-drop'} onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)}>
        <Upload size={24} aria-hidden />
        <b>{p('اسحب ملف Excel أو CSV هنا أو اضغط لاختياره', 'Drop an Excel or CSV file here or press to choose one')}</b>
        <small>{official ? p('عمود للرقم، وعمود للاسم، وأي أعمدة أخرى لمتغيرات القالب.', 'One column for the number, one for the name, and any others for the template’s variables.') : p('عمود للرقم، وعمود للاسم إن أردت.', 'One column for the number, and one for the name if you like.')}</small>
        <input
          type="file"
          accept=".xlsx,.xls,.csv,.txt,.tsv"
          aria-label={p('ملف الأرقام', 'File of numbers')}
          onChange={(e) => {
            load(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>
      <Field
        label={p('أو الصق الأرقام', 'Or paste the numbers')}
        hint={p('رقم في كل سطر. الرقم بدون مفتاح دولة يُقرأ على دولة رقمك المربوط.', 'One per line. A number without a country code is read as being from your linked number’s country.')}
        aside={
          text && (
            <Button kind="ghost" size="small" onClick={() => setText('')}>
              {p('امسح القائمة', 'Clear the list')}
            </Button>
          )
        }
      >
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} dir="auto" placeholder={sample} />
      </Field>
      <Problem locale={locale} error={error} />
      {value.length > 0 && !checking && (
        <>
          <Table
            rows={value.slice(0, 5).map((r, i) => ({ ...r, id: i }))}
            columns={[
              { key: 'phone', label: p('الرقم', 'Number'), num: true, cell: (r) => (r.e164 ? <Phone>{r.e164}</Phone> : <bdi className="is-bad-text">{r.phone || '—'}</bdi>) },
              { key: 'name', label: p('الاسم', 'Name'), cell: (r) => <bdi>{r.name || '–'}</bdi> },
            ]}
          />
          {value.length > 5 && (
            <small className="dsh-dim dsh-row">
              <FileSpreadsheet size={16} aria-hidden /> {p(`و${num(value.length - 5)} سطرًا آخر`, `And ${num(value.length - 5)} more rows`)}
            </small>
          )}
        </>
      )}
    </div>
  );
}
