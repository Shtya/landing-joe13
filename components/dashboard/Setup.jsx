'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAgent } from './AgentContext';
import { api } from './api';
import { Button, Code, Field, Loading, PageHead, Player, Problem, Select } from './kit';
import SaveBar from './SaveBar';
import { num, t } from './text';
import { useSettings } from './useSettings';

export default function Setup({ locale }) {
  const p = t(locale);
  const { id, name, type, base } = useAgent();
  const form = useSettings();
  const { data, values, set, error } = form;
  const talk = data?.settings.delivery === 'talk';
  const connected = talk ? data.keys.elevenlabs : data?.keys.twilio;
  const [voices, setVoices] = useState([]);
  const [numbers, setNumbers] = useState([]);
  const [failed, setFailed] = useState(null);

  useEffect(() => {
    if (!connected) return;
    if (!talk) {
      api('caller-ids').then((r) => setNumbers(r.numbers), setFailed);
      return;
    }
    api('voices').then((r) => setVoices(r.voices), setFailed);
    api('phone-numbers').then((r) => setNumbers(r.numbers), setFailed);
  }, [connected, talk]);

  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;
  const local = !data.keys.publicSite;

  // A saved choice stays visible even when the provider no longer lists it.
  const withSaved = (options, value) => (value && !options.some((o) => o.value === value) ? [{ value, label: value }, ...options] : options);
  const voiceOptions = withSaved(
    [...voices]
      // Arabic first; the rest stay available, multilingual models can use them
      .sort((a, b) => (b.language === 'ar') - (a.language === 'ar') || a.name.localeCompare(b.name))
      .map((v) => ({ value: v.id, label: v.name, about: [v.accent, v.gender].filter(Boolean).join(', '), group: v.language === 'ar' ? p('عربي', 'Arabic') : p('لغات أخرى', 'Other languages') })),
    values.voiceId,
  );
  const numberOptions = withSaved((talk ? numbers : []).map((n) => ({ value: n.id, label: <bdi>{n.number}</bdi>, about: n.label })), values.phoneNumberId);
  const voice = voices.find((v) => v.id === values.voiceId);
  const choose = p('اختر', 'Choose');

  const openSettings = (
    <div>
      <Button kind="quiet" size="small" href={`${base}/settings`}>
        {p('افتح الإعدادات', 'Open settings')}
      </Button>
    </div>
  );

  const messageSteps = [
    {
      done: Boolean(data.recording),
      title: p('تسجيل الرسالة', 'The recorded message'),
      body: (
        <>
          <p>{p('سجّل الرسالة مرة واحدة بصوت واضح، ثم ارفعها من الإعدادات.', 'Record the message once in a clear voice, then upload it in Settings.')}</p>
          {openSettings}
        </>
      ),
    },
    {
      done: connected,
      title: p('حساب Twilio للاتصال', 'Twilio account for the calls'),
      body: (
        <>
          <p>{p('الخط الذي يتصل ويشغّل التسجيل. فعّل الاتصال بالسعودية من Geo Permissions هناك، ثم ضع بيانات الحساب في ملف ⁦.env.local⁩ وأعد تشغيل الموقع.', 'The line that rings and plays the recording. Turn on Saudi Arabia under Geo Permissions there, then put the account details in .env.local and restart the site.')}</p>
          <Code locale={locale}>TWILIO_ACCOUNT_SID=</Code>
          <Code locale={locale}>TWILIO_AUTH_TOKEN=</Code>
        </>
      ),
    },
    {
      done: Boolean(data.settings.callerId),
      title: p('الرقم الذي يظهر للعميل', 'The number customers see'),
      body: (
        <>
          <p>{p('رقم اشتريته من Twilio، أو رقم الشركة بعد توثيقه هناك في Verified Caller IDs.', 'A number bought from Twilio, or the company’s own once verified there under Verified Caller IDs.')}</p>
          {connected && (
            <Field label={p('الرقم', 'Number')}>
              <Select
                locale={locale}
                value={values.callerId}
                placeholder={choose}
                options={withSaved(numbers.map((n) => ({ value: n.number, label: <bdi>{n.number}</bdi>, about: n.label })), values.callerId)}
                onChange={(v) => set('callerId', v)}
              />
            </Field>
          )}
        </>
      ),
    },
    {
      done: !local,
      title: p('عنوان عام للموقع', 'A public address for the site'),
      body: (
        <>
          <p>{p('يأخذ Twilio التسجيل من الموقع نفسه، فلا بد أن يكون منشورًا على الإنترنت.', 'Twilio fetches the recording from this site, so the site must be online.')}</p>
          <Code locale={locale}>NEXT_PUBLIC_SITE_URL=</Code>
        </>
      ),
    },
  ];

  const talkSteps = [
    {
      done: connected,
      title: p('حساب ElevenLabs', 'ElevenLabs account'),
      body: (
        <>
          <p>{p('منصة الصوت التي تتحدث وتسمع. حساب واحد يكفي كل الموظفين الآليين. أنشئ مفتاح API وضعه في ملف ⁦.env.local⁩ ثم أعد تشغيل الموقع.', 'The voice platform that speaks and listens. One account serves all agents. Create an API key, put it in .env.local, then restart the site.')}</p>
          <Code locale={locale}>ELEVENLABS_API_KEY=</Code>
        </>
      ),
    },
    {
      done: Boolean(data.settings.company),
      title: p('اسم الشركة والعرض', 'Company name and offer'),
      body: (
        <>
          <p>{p('ما يقوله الموظف الآلي عن الشركة وعرضها.', 'What the agent says about the company and its offer.')}</p>
          {openSettings}
        </>
      ),
    },
    {
      done: Boolean(data.settings.voiceId),
      title: p('الصوت السعودي', 'Saudi voice'),
      body: (
        <>
          <p>{p('أضف صوتًا سعوديًا من مكتبة ElevenLabs إلى أصواتك هناك، ثم اختره هنا.', 'Add a Saudi voice from the ElevenLabs library to your voices there, then choose it here.')}</p>
          {connected && (
            <Field label={p('الصوت', 'Voice')}>
              <Select locale={locale} value={values.voiceId} placeholder={choose} options={voiceOptions} onChange={(v) => set('voiceId', v)} />
            </Field>
          )}
          {voice?.preview && <Player key={voice.id} locale={locale} src={voice.preview} />}
        </>
      ),
    },
    {
      done: Boolean(data.settings.phoneNumberId),
      title: p('رقم سعودي للاتصال', 'Saudi number to call from'),
      body: (
        <>
          <p>
            {p(
              'اطلب SIP Trunk برقم ⁦+966⁩ من مشغّل مرخّص في السعودية، ويمكن أن توفره شركة الاتصالات العميلة نفسها. أضفه في ElevenLabs من Phone Numbers ثم اختره هنا.',
              'Get a SIP trunk with a +966 number from a carrier licensed in Saudi Arabia; your telecom client may provide it. Add it in ElevenLabs under Phone Numbers, then choose it here.',
            )}
          </p>
          {connected && (
            <Field label={p('الرقم', 'Number')}>
              <Select
                locale={locale}
                value={values.phoneNumberId}
                placeholder={choose}
                options={numberOptions}
                onChange={(v) => {
                  set('phoneNumberId', v);
                  set('phoneProvider', numbers.find((n) => n.id === v)?.provider || '');
                }}
              />
            </Field>
          )}
        </>
      ),
    },
  ];

  const required = talk ? talkSteps : messageSteps;

  const optional = [
    {
      done: data.keys.worker,
      title: p('تشغيل مستمر', 'Always-on calling'),
      body: (
        <>
          <p>{p('الحملات تتقدم ما دامت هذه اللوحة مفتوحة. لتعمل دون فتحها، ضع قيمة عشوائية طويلة في الملف وشغّل هذا الأمر بجانب الموقع.', 'Campaigns move while this dashboard is open. To run without it, set a long random value in the file and keep this command running beside the site.')}</p>
          <Code locale={locale}>CRON_SECRET=</Code>
          <Code locale={locale}>npm run agent:worker</Code>
        </>
      ),
    },
    talk && {
      done: data.keys.webhook,
      title: p('وصول النتائج فورًا', 'Instant results'),
      body: (
        <>
          <p>{p('بدونه تُجلب النتائج كل بضع ثوانٍ. أنشئ Webhook في ElevenLabs لهذا الرابط، واختر أحداث نهاية المكالمة وفشل الاتصال، ثم ضع السر في الملف.', 'Without it, results are fetched every few seconds. In ElevenLabs, create a webhook to this address for post-call transcription and call initiation failure, then put its secret in the file.')}</p>
          <Code locale={locale}>{`${data.publicUrl}/api/agent/webhook`}</Code>
          <Code locale={locale}>ELEVENLABS_WEBHOOK_SECRET=</Code>
          {local && <small>{p('يحتاج رابطًا عامًا، فلن يعمل على localhost.', 'It needs a public address, so it will not work on localhost.')}</small>}
        </>
      ),
    },
    {
      done: data.keys.feed,
      title: type.goal.feed[locale],
      body: (
        <>
          <p>{type.goal.feedAbout[locale]}</p>
          <Code locale={locale}>RECHARGE_API_KEY=</Code>
          <Code locale={locale}>{`curl -X POST ${data.publicUrl}/api/agent/agents/${id}/confirmed \\\n  -H "Authorization: Bearer RECHARGE_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"phones":["0500000001"]}'`}</Code>
        </>
      ),
    },
  ].filter(Boolean);

  const done = required.filter((s) => s.done).length;
  const next = required.findIndex((s) => !s.done);
  const steps = (list, openAt, ordered) => (
    <ol className="dsh-steps">
      {list.map((s, i) => (
        <li key={s.title}>
          <details className={s.done ? 'is-done' : undefined} open={i === openAt || undefined}>
            <summary>
              <span className="dsh-step-mark" role="img" aria-label={s.done ? p('تم', 'Done') : p('لم يكتمل', 'Not done')}>
                {s.done ? <Check size={16} /> : ordered ? i + 1 : null}
              </span>
              <h2>{s.title}</h2>
              <ChevronDown size={18} aria-hidden />
            </summary>
            <div className="dsh-step-body">{s.body}</div>
          </details>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <PageHead
        locale={locale}
        trail={[{ label: name, href: base }]}
        title={p('الربط', 'Setup')}
        about={done === required.length ? p('جاهز للاتصال بالعملاء.', 'Ready to call customers.') : p(`أكملت ${num(done)} من ${num(required.length)} قبل الاتصال بعملاء حقيقيين.`, `${num(done)} of ${num(required.length)} done before real customers can be called.`)}
      >
        <span className="dsh-progress" aria-hidden>
          {required.map((s, i) => (
            <i key={s.title} className={i < done ? 'is-on' : undefined} />
          ))}
        </span>
      </PageHead>
      <Problem locale={locale} error={failed} />
      {steps(required, next, true)}
      <h2>{p('اختياري', 'Optional')}</h2>
      {steps(optional, -1)}
      {talk && connected && !form.dirty && values.voiceId && !data.synced && (
        <div>
          <Button onClick={form.save} busy={form.busy}>
            {p('تحديث الموظف الآلي في ElevenLabs', 'Update the agent in ElevenLabs')}
          </Button>
        </div>
      )}
      <SaveBar locale={locale} form={form} />
    </>
  );
}
