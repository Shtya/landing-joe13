'use client';

import { AudioLines, MessagesSquare, Mic, PhoneOutgoing } from 'lucide-react';
import { useRef, useState } from 'react';
import { openingLine } from '@/lib/agent/opening';
import { useAgent } from './AgentContext';
import { api } from './api';
import { Button, Chips, Choice, Confirm, Field, Input, Loading, Notice, NumberInput, PageHead, Problem, Section, Select, Switch, Textarea, useToast } from './kit';
import Recording from './Recording';
import SaveBar from './SaveBar';
import { errorText, t } from './text';
import { useSettings } from './useSettings';

const WIDGET = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.34.0';
const DAYS = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };

const hourName = (p, h) => {
  if (h === 0 || h === 24) return p('12:00 منتصف الليل', '12:00 midnight');
  if (h === 12) return p('12:00 ظهرًا', '12:00 noon');
  return `${h % 12}:00 ${h < 12 ? p('صباحًا', 'am') : p('مساءً', 'pm')}`;
};

export default function Agent({ locale }) {
  const p = t(locale);
  const { name, type, base } = useAgent();
  const form = useSettings();
  const { data, values, set, error } = form;
  if (!data) return error ? <Problem locale={locale} error={error} /> : <Loading locale={locale} />;

  const talk = values.delivery === 'talk';
  const text = (key, extra = {}) => ({ value: values[key], onChange: (e) => set(key, e.target.value), dir: 'auto', ...extra });
  const number = (key, min, max, unit) => <NumberInput locale={locale} value={values[key]} onChange={(v) => set(key, v)} min={min} max={max} unit={unit} />;
  const hours = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: hourName(p, from + i) }));

  return (
    <>
      <PageHead locale={locale} trail={[{ label: name, href: base }]} title={p('الإعدادات', 'Settings')} />

      <form
        id="settings"
        onSubmit={(e) => {
          e.preventDefault();
          form.save();
        }}
      >
        <Section title={p('طريقة المكالمة', 'Kind of call')} about={p('ما الذي يحدث عندما يردّ العميل.', 'What happens when a customer picks up.')}>
          <Choice
            label={p('عند الرد', 'On answer')}
            value={values.delivery}
            onChange={(v) => set('delivery', v)}
            options={[
              { value: 'message', icon: AudioLines, label: p('رسالة ثابتة', 'Fixed message'), about: p('يسمع العميل تسجيلك مرة واحدة ثم تنتهي المكالمة. بدون ذكاء اصطناعي.', 'The customer hears your recording once, then the call ends. No AI.') },
              { value: 'talk', icon: MessagesSquare, label: p('محادثة', 'Conversation'), about: p('يتحدث مع العميل ويفهم رده. يحتاج حساب ElevenLabs.', 'Talks with the customer and understands replies. Needs an ElevenLabs account.') },
            ]}
          />
        </Section>

        <Section title={p('الهوية', 'Identity')} about={p('اسمه، والشركة التي يتصل باسمها.', 'Its name, and the company it calls for.')}>
          <Field label={p('الاسم في لوحة التحكم', 'Name in the dashboard')} hint={p('لا يسمعه العميل.', 'Customers do not hear it.')}>
            <Input {...text('name', { minLength: 2, maxLength: 60, required: true })} />
          </Field>
          <div className="dsh-fields">
            <Field label={type.companyLabel[locale]} hint={talk ? p('كما يُنطق للعميل.', 'As it is said to the customer.') : undefined}>
              <Input {...text('company', { maxLength: 80 })} />
            </Field>
            {talk && (
              <Field label={p('الاسم الذي يعرّف به نفسه', 'The name it introduces itself with')}>
                <Input {...text('agentName', { minLength: 2, maxLength: 40, required: true })} />
              </Field>
            )}
          </div>
        </Section>

        {talk ? (
          <Section title={p('الكلام', 'Script')} about={p('أول ما يسمعه العميل، وما يُسمح للموظف الآلي أن يعد به.', 'The first thing a customer hears, and what the agent may promise.')}>
            <Opening locale={locale} values={values} set={set} />
            {type.settings.map((f) => (
              <Field key={f.key} label={f.label[locale]} hint={f.hint?.[locale]}>
                <Textarea rows={2} {...text(f.key, { maxLength: f.max })} placeholder={f.example?.[locale]} />
              </Field>
            ))}
            <Field label={p('تعليمات إضافية', 'Extra instructions')} hint={p('اختياري. أي شيء تريده أن يلتزم به أو يتجنبه.', 'Optional. Anything it should stick to or avoid.')}>
              <Textarea rows={3} {...text('extra', { maxLength: 2000 })} />
            </Field>
            <Field label={p('نموذج الذكاء', 'Language model')}>
              <Select
                locale={locale}
                value={values.model}
                onChange={(v) => set('model', v)}
                options={[
                  { value: 'claude-opus-5-5', label: 'Claude Opus 5.5', about: p('الأدق في الفهم', 'Understands best') },
                  { value: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', about: p('متوازن', 'Balanced') },
                  { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', about: p('الأقل تكلفة', 'Lowest cost') },
                ]}
              />
            </Field>
          </Section>
        ) : (
          <Section title={p('الرسالة', 'Message')} about={p('ما يسمعه كل عميل، بالصوت نفسه وبالكلمات نفسها.', 'What every customer hears: the same voice, the same words.')}>
            <Recording locale={locale} recording={data.recording} onSaved={form.reload} />
            <Field label={p('نص التسجيل', 'What the recording says')} hint={p('للقراءة أثناء التسجيل، ويظهر في سجل المكالمات. تغييره لا يغيّر الصوت.', 'To read from while recording; shown in the call log. Changing it does not change the audio.')}>
              <Textarea rows={4} {...text('message', { maxLength: 1000 })} />
            </Field>
          </Section>
        )}

        <Section title={p('مواعيد الاتصال', 'Calling times')} about={p('بتوقيت الرياض. لا يرن أي جوال خارجها.', 'Riyadh time. No phone rings outside them.')}>
          <Chips label={p('الأيام', 'Days')} options={DAYS[locale]} value={values.days} onChange={(v) => set('days', v)} />
          <div className="dsh-fields">
            <Field label={p('من', 'From')}>
              <Select
                locale={locale}
                value={values.startHour}
                options={hours(0, 23)}
                onChange={(v) => {
                  set('startHour', v);
                  if (values.endHour <= v) set('endHour', v + 1);
                }}
              />
            </Field>
            <Field label={p('إلى', 'To')}>
              <Select locale={locale} value={values.endHour} options={hours(values.startHour + 1, 24)} onChange={(v) => set('endHour', v)} />
            </Field>
          </div>
        </Section>

        <Section title={p('المحاولات', 'Tries')}>
          <div className="dsh-fields">
            <Field label={p('أقصى محاولات لكل عميل', 'Most tries per customer')}>{number('maxAttempts', 1, 5)}</Field>
            <Field label={p('الانتظار بين المحاولات', 'Wait between tries')}>{number('retryHours', 1, 72, p('ساعة', 'h'))}</Field>
            <Field label={p('مكالمات في نفس الوقت', 'Calls at the same time')}>{number('concurrency', 1, 50)}</Field>
          </div>
          {talk && <Switch checked={values.recordCalls} onChange={(v) => set('recordCalls', v)} label={p('تسجيل صوت المكالمات', 'Record call audio')} hint={p('النص والنتيجة يُحفظان في كل الأحوال.', 'The text and result are kept either way.')} />}
        </Section>
      </form>

      <TryIt locale={locale} canTalk={data.settings.delivery === 'talk' && data.synced} ready={!data.missing.length} />
      <SaveBar locale={locale} form={form} formId="settings" />
    </>
  );
}

/** The opening line with its fill-ins, and how it will sound. */
function Opening({ locale, values, set }) {
  const p = t(locale);
  const input = useRef(null);
  function insert(token) {
    const { selectionStart: a, selectionEnd: b, value } = input.current;
    set('opening', value.slice(0, a) + token + value.slice(b));
    requestAnimationFrame(() => {
      input.current.focus();
      input.current.setSelectionRange(a + token.length, a + token.length);
    });
  }
  return (
    <>
      <Field
        label={p('الجملة الافتتاحية', 'Opening line')}
        aside={
          <span className="dsh-insert">
            {[
              ['{name}', p('اسم العميل', 'Customer name')],
              ['{agent}', p('اسم الموظف الآلي', 'Agent name')],
              ['{company}', p('اسم الشركة', 'Company name')],
            ].map(([token, label]) => (
              <button key={token} type="button" onClick={() => insert(token)} title={p('أضفه مكان المؤشر', 'Add at the cursor')}>
                {label}
              </button>
            ))}
          </span>
        }
      >
        <Textarea ref={input} rows={3} dir="auto" minLength={10} maxLength={400} required value={values.opening} onChange={(e) => set('opening', e.target.value)} />
      </Field>
      <div className="dsh-hear">
        <small>{p('هكذا يسمعها العميل', 'How the customer hears it')}</small>
        <p lang="ar" dir="rtl">
          {openingLine(values, 'أبو فهد')}
        </p>
      </div>
    </>
  );
}

function TryIt({ locale, canTalk, ready }) {
  const p = t(locale);
  const toast = useToast();
  const { base, path } = useAgent();
  const [talk, setTalk] = useState(null);
  const [phone, setPhone] = useState('');
  const [asking, setAsking] = useState(false);
  const fail = (err) => toast(errorText(locale, err), 'bad');

  async function startTalk() {
    try {
      const session = await api(path('talk'));
      if (!document.querySelector(`script[src="${WIDGET}"]`)) document.head.append(Object.assign(document.createElement('script'), { src: WIDGET, async: true }));
      setTalk(session);
    } catch (err) {
      fail(err);
    }
  }
  const ring = () => api(path('test-call'), { method: 'POST', body: { phone } }).then(() => toast(p('يرن الآن. ستجد النتيجة في صفحة المكالمات.', 'Ringing now. The result will appear on the Calls page.')), fail);

  return (
    <Section title={p('جرّبه بنفسك', 'Try it yourself')} about={p('اسمعه قبل أن يسمعه العملاء.', 'Hear it before your customers do.')}>
      {!canTalk && !ready ? (
        <Notice
          action={
            <Button kind="quiet" size="small" href={`${base}/setup`}>
              {p('أكمل الربط', 'Finish setup')}
            </Button>
          }
        >
          {p('تعمل التجربة بعد إكمال الربط.', 'You can try it once setup is complete.')}
        </Notice>
      ) : (
        <>
          {canTalk && (
            <div>
              <Button kind="quiet" icon={Mic} onClick={startTalk}>
                {p('تحدث معه من المتصفح', 'Talk to it in the browser')}
              </Button>
            </div>
          )}
          {talk && <elevenlabs-convai key={talk.url} signed-url={talk.url} dynamic-variables={JSON.stringify(talk.variables)} />}
          <form
            className="dsh-stack"
            onSubmit={(e) => {
              e.preventDefault();
              setAsking(true);
            }}
          >
            <Field label={p('اجعله يتصل بك', 'Have it call you')}>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" placeholder="05XXXXXXXX" required />
            </Field>
            <div>
              <Button type="submit" kind="quiet" icon={PhoneOutgoing}>
                {p('اتصل برقمي', 'Call my number')}
              </Button>
            </div>
          </form>
        </>
      )}
      {asking && (
        <Confirm locale={locale} title={p('الاتصال الآن؟', 'Call now?')} action={p('اتصل', 'Call')} onConfirm={ring} onClose={() => setAsking(false)}>
          <p>
            {p('سيرن هذا الرقم فعلًا وتُحتسب المكالمة:', 'This number will really ring and the call is billed:')} <bdi>{phone}</bdi>
          </p>
        </Confirm>
      )}
    </Section>
  );
}
