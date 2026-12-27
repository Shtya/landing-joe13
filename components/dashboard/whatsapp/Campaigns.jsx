'use client';

import { Copy, Download, Ellipsis, FlaskConical, MessageSquareText, Pause, Play, Plus, Send, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { api, useApi } from '../api';
import { Button, Confirm, Empty, Loading, Menu, PageHead, Problem, SearchInput, useToast } from '../kit';
import { errorText, num, percent, t, when } from '../text';
import { TemplateDialog, Templates } from './Message';
import { StartDialog, Status, pages, paceOf, wa } from './parts';

const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

/** How far real messages got, over every campaign: each step beside the one before it. */
function Reach({ locale, campaigns }) {
  const p = t(locale);
  const real = campaigns.filter((c) => c.mode === 'live');
  const sum = (key) => real.reduce((total, c) => total + c[key], 0);
  const sent = sum('sent');
  const steps = [
    ['sent', p('أُرسلت', 'Sent')],
    ['delivered', p('وصلت', 'Delivered')],
    ['read', p('قُرئت', 'Read')],
    ['replied', p('ردوا', 'Replied')],
  ];
  return (
    <section className="dsh-reach" aria-label={p('نتائج كل الحملات الحقيقية', 'Results of all real campaigns')}>
      <dl>
        {steps.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {num(sum(key))}
              {key !== 'sent' && sent > 0 && <small>{share(sum(key), sent)}%</small>}
            </dd>
            <i aria-hidden>
              <b style={{ width: `${share(sum(key), sent)}%` }} />
            </i>
          </div>
        ))}
      </dl>
    </section>
  );
}

const HOLD = {
  hours: ['تنتظر مواعيد الإرسال', 'Waiting for its sending hours'],
  daily_limit: ['وصلت حد اليوم وتكمل وحدها', 'Daily limit reached; carries on by itself'],
  not_connected: ['الرقم غير متصل', 'The number is not connected'],
};

export default function Campaigns({ locale }) {
  const p = t(locale);
  const toast = useToast();
  const base = pages(locale);
  const [adding, setAdding] = useState(false);
  const [dialog, setDialog] = useState(null); // { kind: 'start' | 'delete', campaign }
  const [show, setShow] = useState('all');
  const [search, setSearch] = useState('');
  const { data, error, reload } = useApi(wa('campaigns'), 4000);
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  const { accounts, campaigns, templates } = data;
  const send = async (request, done) => {
    try {
      await request;
      await reload();
      toast(done);
    } catch (err) {
      toast(errorText(locale, err), 'bad');
    }
  };
  const act = (c, action) => send(api(wa(`campaigns/${c.id}`), { method: 'PATCH', body: { action } }), action === 'start' ? p('بدأ الإرسال', 'Sending started') : p('توقفت الحملة', 'Campaign paused'));
  const start = (c) => (c.mode === 'live' ? setDialog({ kind: 'start', campaign: c }) : act(c, 'start'));

  const groups = [
    ['all', p('الكل', 'All'), () => true],
    ['running', p('تعمل', 'Running'), (c) => c.status === 'running'],
    ['waiting', p('لم تبدأ أو متوقفة', 'Not started or paused'), (c) => c.status === 'draft' || c.status === 'paused'],
    ['done', p('انتهت', 'Finished'), (c) => c.status === 'done'],
  ];
  const term = search.trim().toLowerCase();
  const inGroup = groups.find(([key]) => key === show)[2];
  const shown = campaigns.filter((c) => inGroup(c) && (!term || `${c.name} ${c.body}`.toLowerCase().includes(term)));
  const create = (
    <Button icon={Plus} href={`${base}/campaigns/new`}>
      {p('حملة جديدة', 'New campaign')}
    </Button>
  );

  return (
    <>
      <PageHead locale={locale} title={p('حملات واتساب', 'WhatsApp campaigns')} about={p('رسالة واحدة إلى محادثاتك أو إلى قائمة أرقام، وترى من وصلته ومن قرأ ومن رد.', 'One message to your chats or to a list of numbers, and you see who got it, read it and replied.')}>
        {campaigns.length > 0 && create}
      </PageHead>
      <Problem locale={locale} error={error} />

      {!accounts.length ? (
        <Empty title={p('اربط رقم واتساب أولًا', 'Link a WhatsApp number first')} action={<div className="dsh-row"><Button href={`${base}?tab=chats`}>{p('اربط رقمًا', 'Link a number')}</Button><Button kind="quiet" href={`${base}/meta`}>{p('أضف رقمًا رسميًا', 'Add an official number')}</Button></div>}>
          {p('الحملات تُرسل من رقم مربوط من موبايلك، أو من رقم رسمي عند Meta.', 'Campaigns are sent from a number linked from your phone, or an official one at Meta.')}
        </Empty>
      ) : !campaigns.length ? (
        <Empty title={p('ابدأ بأول حملة', 'Start your first campaign')} action={create}>
          {p('اختر من محادثاتك أو ارفع ملف أرقام، واكتب الرسالة، ثم أرسلها الآن أو في أوقات تحددها.', 'Choose from your chats or upload a file of numbers, write the message, then send it now or at set times.')}
        </Empty>
      ) : (
        <>
          {campaigns.some((c) => c.mode === 'live' && c.sent > 0) && <Reach locale={locale} campaigns={campaigns} />}
          <section className="dsh-camps" aria-label={p('الحملات', 'Campaigns')}>
            <div className="dsh-camps-tools">
              <div className="dsh-filter" role="group" aria-label={p('تصفية بالحالة', 'Filter by status')}>
                {groups.map(([key, label, test]) => (
                  <button key={key} type="button" aria-pressed={show === key} onClick={() => setShow(key)}>
                    {label} <small>{num(campaigns.filter(test).length)}</small>
                  </button>
                ))}
              </div>
              {campaigns.length > 4 && <SearchInput locale={locale} value={search} onChange={setSearch} placeholder={p('ابحث باسم الحملة أو نصها', 'Search name or message')} />}
            </div>
            {shown.length ? (
              <ul>
                {shown.map((c) => {
                  const done = c.total - c.remaining;
                  const note = c.status === 'running' ? c.hold : c.last_error && c.status === 'paused' ? 'stopped' : null;
                  const again = `${base}/campaigns/new?from=${c.id}`;
                  return (
                    <li key={c.id}>
                      <div className="dsh-camp-name">
                        <span className={c.mode === 'live' ? 'dsh-camp-mark' : 'dsh-camp-mark is-test'} aria-hidden>
                          {c.mode === 'live' ? <Send size={19} /> : <FlaskConical size={19} />}
                        </span>
                        <div>
                          <h2>
                            <Link href={`${base}/campaigns/${c.id}`}>
                              <bdi>{c.name}</bdi>
                            </Link>
                          </h2>
                          <p dir="auto">{c.body}</p>
                          <small>
                            <span>{when(locale, c.created_at)}</span>
                            {c.mode === 'test' && <span>{p('تجربة بدون إرسال', 'Test, nothing sent')}</span>}
                            {accounts.length > 1 && <bdi>{c.account}</bdi>}
                            {c.template && <span>{p('رسمي', 'Official')}</span>}
                          </small>
                        </div>
                      </div>
                      <div className="dsh-camp-progress">
                        <div>
                          <Status locale={locale} status={c.status} />
                          <span>{p(`${num(done)} من ${num(c.total)}`, `${num(done)} of ${num(c.total)}`)}</span>
                        </div>
                        <i aria-hidden>
                          <b style={{ width: `${share(done, c.total)}%` }} />
                        </i>
                        {note && <small>{note === 'stopped' ? p('توقفت لأن رسائل لم تُرسل', 'Stopped: messages were not sent') : p(...HOLD[note])}</small>}
                      </div>
                      <dl>
                        {[
                          ['read', p('قرأ', 'Read')],
                          ['replied', p('رد', 'Replied')],
                        ].map(([key, label]) => (
                          <div key={key}>
                            <dt>{label}</dt>
                            <dd>
                              {num(c[key])} <small>{percent(c[key], c.sent)}</small>
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <div className="dsh-camp-end">
                        {c.status === 'running' && (
                          <Button kind="quiet" size="small" icon={Pause} onClick={() => act(c, 'pause')}>
                            {p('إيقاف مؤقت', 'Pause')}
                          </Button>
                        )}
                        {(c.status === 'draft' || c.status === 'paused') && (
                          <Button size="small" icon={Play} onClick={() => start(c)}>
                            {c.status === 'draft' ? p('ابدأ', 'Start') : p('متابعة', 'Resume')}
                          </Button>
                        )}
                        {c.status === 'done' && (
                          <Button kind="quiet" size="small" icon={Copy} href={again}>
                            {p('استخدمها مرة أخرى', 'Use again')}
                          </Button>
                        )}
                        <Menu
                          label={`${p('خيارات', 'Options')}: ${c.name}`}
                          items={[
                            c.status !== 'done' && { icon: Copy, label: p('استخدمها مرة أخرى', 'Use again'), href: again },
                            { icon: Download, label: p('تنزيل النتائج', 'Download results'), href: `${wa(`campaigns/${c.id}/export`)}?lang=${locale}`, download: '' },
                            c.status !== 'running' && { icon: Trash2, label: p('حذف الحملة', 'Delete campaign'), danger: true, onClick: () => setDialog({ kind: 'delete', campaign: c }) },
                          ]}
                          trigger={(props) => <Button {...props} kind="ghost" size="small" icon={Ellipsis} label={`${p('خيارات', 'Options')}: ${c.name}`} />}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="dsh-none">{term ? p('لا توجد حملة بهذا البحث.', 'No campaigns match.') : p('لا توجد حملات بهذه الحالة.', 'No campaigns with this status.')}</p>
            )}
          </section>
        </>
      )}

      <section className="dsh-saved">
        <header>
          <div>
            <h2>{p('قوالب الرسائل', 'Message templates')}</h2>
            <p>{p('رسائل جاهزة لحملات الأرقام المربوطة. قوالب الرقم الرسمي في صفحته.', 'Ready messages for campaigns from linked numbers. An official number’s templates are on its own page.')}</p>
          </div>
          {templates.length > 0 && (
            <Button kind="quiet" icon={Plus} onClick={() => setAdding(true)}>
              {p('قالب جديد', 'New template')}
            </Button>
          )}
        </header>
        {templates.length ? (
          <Templates locale={locale} templates={templates} reload={reload} useHref={(x) => `${base}/campaigns/new?template=${x.id}`} />
        ) : (
          <button type="button" className="dsh-saved-first" onClick={() => setAdding(true)}>
            <MessageSquareText size={22} aria-hidden />
            <span>
              <b>{p('اكتب أول قالب', 'Write your first template')}</b>
              {p('احفظ الرسالة التي تكررها، واخترها بضغطة في كل حملة.', 'Save a message you send often, and pick it in one press for each campaign.')}
            </span>
          </button>
        )}
      </section>

      {adding && <TemplateDialog locale={locale} onClose={() => setAdding(false)} onSaved={reload} />}
      {dialog?.kind === 'start' && (
        <StartDialog
          locale={locale}
          account={accounts.find((a) => a.id === dialog.campaign.account_id)}
          total={dialog.campaign.remaining}
          pace={paceOf(dialog.campaign)}
          action={dialog.campaign.status === 'draft' ? p('ابدأ الإرسال', 'Start sending') : p('متابعة الإرسال', 'Resume sending')}
          onConfirm={() => act(dialog.campaign, 'start')}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <Confirm locale={locale} danger title={p(`حذف حملة «${dialog.campaign.name}»؟`, `Delete “${dialog.campaign.name}”?`)} action={p('حذف نهائي', 'Delete permanently')} onConfirm={() => send(api(wa(`campaigns/${dialog.campaign.id}`), { method: 'DELETE' }), p('حُذفت الحملة', 'Campaign deleted'))} onClose={() => setDialog(null)}>
          <p>{p('تُحذف نتائجها ولا يمكن استرجاعها. الرسائل التي أُرسلت تبقى في محادثاتها.', 'Its results are deleted and cannot be brought back. Messages already sent stay in their chats.')}</p>
        </Confirm>
      )}
    </>
  );
}
