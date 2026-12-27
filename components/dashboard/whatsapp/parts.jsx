'use client';

import { CalendarClock, Zap } from 'lucide-react';
import { Badge, Chips, Choice, Confirm, Field, NumberInput, Select } from '../kit';
import { num, t } from '../text';

// What the WhatsApp campaign pages share.

export const wa = (path) => `/api/v1/joe13/${path}`;
export const pages = (locale) => `/${locale}/dashboard/whatsapp`;

/** How far a person got. `level` is the height of their line in the progress picture. */
export const STAGES = {
  replied: { ar: 'رد على الرسالة', en: 'Replied', tone: 'info', level: 5 },
  read: { ar: 'قُرئت', en: 'Read', tone: 'info', level: 4 },
  delivered: { ar: 'وصلت', en: 'Delivered', tone: 'info', level: 3 },
  sent: { ar: 'أُرسلت', en: 'Sent', tone: 'info', level: 2 },
  opted_out: { ar: 'طلب الإيقاف', en: 'Asked to stop', tone: 'bad', level: 5 },
  not_on_whatsapp: { ar: 'ليس على واتساب', en: 'Not on WhatsApp', tone: 'mute', level: 2 },
  do_not_contact: { ar: 'في قائمة عدم الاتصال', en: 'On the do-not-call list', tone: 'mute', level: 2 },
  failed: { ar: 'لم تُرسل', en: 'Not sent', tone: 'bad', level: 2 },
  unknown: { ar: 'غير مؤكد', en: 'Not confirmed', tone: 'warn', level: 2 },
};

export function StageBadge({ locale, person }) {
  const p = t(locale);
  if (person.status === 'sending') return <Badge tone="info" live>{p('تُرسل الآن', 'Sending now')}</Badge>;
  const stage = person.status === 'done' && STAGES[person.stage];
  return stage ? <Badge tone={stage.tone}>{stage[locale]}</Badge> : <Badge>{p('في الانتظار', 'Waiting')}</Badge>;
}

export function traceItem(locale, person) {
  const p = t(locale);
  if (person.status === 'sending') return { tone: 'info', level: 5, label: p('تُرسل الآن', 'Sending now') };
  const stage = person.status === 'done' && STAGES[person.stage];
  return stage ? { tone: stage.tone, level: stage.level, label: stage[locale] } : { tone: 'mute', level: 1, label: p('في الانتظار', 'Waiting') };
}

const STATUS = {
  draft: { ar: 'لم تبدأ', en: 'Not started', tone: 'mute' },
  running: { ar: 'تعمل', en: 'Running', tone: 'info' },
  paused: { ar: 'متوقفة', en: 'Paused', tone: 'warn' },
  done: { ar: 'انتهت', en: 'Finished', tone: 'mute' },
};
export const Status = ({ locale, status }) => (
  <Badge tone={STATUS[status].tone} live={status === 'running'}>
    {STATUS[status][locale]}
  </Badge>
);

export const Mode = ({ locale, mode }) => <span className={mode === 'live' ? 'dsh-mode is-live-calls' : 'dsh-mode'}>{mode === 'live' ? t(locale)('رسائل حقيقية', 'Real messages') : t(locale)('تجربة بدون إرسال', 'Test, nothing sent')}</span>;

/** A phone the way people write it, whichever country it is from. */
export const Phone = ({ children }) => <bdi dir="ltr">{children}</bdi>;

// ------------------------------------------------------------------ pace

// `anytime`: no hours to wait for. The server knows it as every hour of every day.
export const PACE = { anytime: true, gapSecs: 45, dailyLimit: 200, startHour: 10, endHour: 21, days: [0, 1, 2, 3, 4, 5, 6] };
const DAYS = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
const hourName = (p, hour) => (hour === 24 ? p('منتصف الليل', 'Midnight') : `${hour % 12 || 12}:00 ${hour < 12 ? p('ص', 'am') : p('م', 'pm')}`);
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const hoursText = (p, start, end) => (start === 0 && end === 24 ? p('في أي ساعة', 'at any hour') : p(`بين ${hourName(p, start)} و${hourName(p, end)} بتوقيت الرياض`, `between ${hourName(p, start)} and ${hourName(p, end)} Riyadh time`));

const hoursOf = (pace) => (pace.anytime ? { startHour: 0, endHour: 24, days: ALL_DAYS } : { startHour: pace.startHour, endHour: pace.endHour, days: pace.days });
/** The pace as the server takes it. */
export const paceBody = (pace) => ({ gapSecs: pace.gapSecs, dailyLimit: Number(pace.dailyLimit) || 1, ...hoursOf(pace) });
/** The pace of a saved campaign. */
export function paceOf(c) {
  const anytime = c.start_hour === 0 && c.end_hour === 24 && c.days.length === 7;
  return { ...PACE, gapSecs: c.gap_secs, dailyLimit: c.daily_limit, anytime, ...(anytime ? {} : { startHour: c.start_hour, endHour: c.end_hour, days: c.days }) };
}
/** "Sunday, Monday", or every day. */
export const daysText = (locale, days) => (days.length === 7 ? t(locale)('كل يوم', 'every day') : days.map((d) => DAYS[locale][d]).join(locale === 'ar' ? '، ' : ', '));

/** An official number (Meta) may send with no gap at all. */
export const OFFICIAL_PACE = { ...PACE, gapSecs: 0, dailyLimit: 1000 };
/** The same pace, within what the kind of number allows. */
export const paceFor = (pace, official) => (official ? { ...pace, gapSecs: 0, dailyLimit: Math.max(Number(pace.dailyLimit) || 0, OFFICIAL_PACE.dailyLimit) } : { ...pace, gapSecs: pace.gapSecs >= 20 ? pace.gapSecs : PACE.gapSecs, dailyLimit: Math.min(Number(pace.dailyLimit) || PACE.dailyLimit, PACE.dailyLimit) });
/** Seconds a message takes; with no gap, about four leave every second. */
const secondsOf = (pace) => pace.gapSecs || 0.25;

export function perDay(pace) {
  const { dailyLimit } = pace;
  const { startHour, endHour } = hoursOf(pace);
  return Math.min(Number(dailyLimit) || 0, Math.floor(((endHour - startHour) * 3600) / secondsOf(pace)));
}

/** When to send and how fast. */
export function PaceFields({ locale, value, onChange, official }) {
  const p = t(locale);
  const set = (part) => onChange({ ...value, ...part });
  const hours = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: hourName(p, from + i) }));
  return (
    <>
      <Choice
        label={p('متى تُرسل', 'When to send')}
        value={value.anytime ? 'now' : 'times'}
        onChange={(when) => set({ anytime: when === 'now' })}
        options={[
          { value: 'now', icon: Zap, label: p('الآن', 'Send now'), about: p('يبدأ الإرسال فور تأكيدك، في أي ساعة.', 'Sending begins as soon as you confirm, at any hour.') },
          { value: 'times', icon: CalendarClock, label: p('في أوقات محددة', 'At set times'), about: p('يُرسل في الساعات والأيام التي تختارها فقط.', 'Only sends in the hours and on the days you choose.') },
        ]}
      />
      {!value.anytime && (
        <div className="dsh-times">
          <div className="dsh-fields">
            <Field label={p('من', 'From')}>
              <Select locale={locale} value={value.startHour} options={hours(0, 23)} onChange={(startHour) => set({ startHour, endHour: Math.max(value.endHour, startHour + 1) })} />
            </Field>
            <Field label={p('إلى', 'To')}>
              <Select locale={locale} value={value.endHour} options={hours(value.startHour + 1, 24)} onChange={(endHour) => set({ endHour })} />
            </Field>
          </div>
          <Chips label={p('الأيام', 'Days')} options={DAYS[locale]} value={value.days} onChange={(days) => set({ days })} />
          <small className="dsh-dim">{p('الساعات بتوقيت الرياض.', 'Hours are in Riyadh time.')}</small>
        </div>
      )}
      <div className="dsh-fields">
        <Field label={p('الوقت بين كل رسالة والتي بعدها', 'Time between messages')} hint={official ? p('الرقم الرسمي لا يحتاج إلى انتظار.', 'An official number does not need to wait.') : p('كلما طال الوقت كان رقمك أكثر أمانًا.', 'The longer the gap, the safer your number.')}>
          <Select
            locale={locale}
            value={value.gapSecs}
            onChange={(gapSecs) => set({ gapSecs })}
            options={official ? [
              { value: 0, label: p('بدون انتظار (الأسرع)', 'No wait (fastest)') },
              { value: 5, label: p('5 ثوانٍ', '5 seconds') },
              { value: 20, label: p('20 ثانية', '20 seconds') },
              { value: 60, label: p('دقيقة', 'A minute') },
            ] : [
              { value: 20, label: p('20 ثانية', '20 seconds') },
              { value: 45, label: p('45 ثانية (مناسب لأغلب الأرقام)', '45 seconds (right for most numbers)') },
              { value: 90, label: p('دقيقة ونصف', 'A minute and a half') },
              { value: 180, label: p('3 دقائق', '3 minutes') },
            ]}
          />
        </Field>
        <Field label={p('أكثر عدد في اليوم', 'Most messages a day')} hint={official ? p('ولدى Meta حد يومي أيضًا لعدد الأشخاص، حسب مستوى رقمك.', 'Meta has its own daily limit on people too, by your number’s level.') : p('عند الوصول إليه يكمل الإرسال وحده في اليوم التالي.', 'Once reached, sending carries on by itself the next day.')}>
          <NumberInput locale={locale} value={value.dailyLimit} onChange={(dailyLimit) => set({ dailyLimit })} min={1} max={official ? 100000 : 1000} by={official ? 100 : 10} />
        </Field>
      </div>
    </>
  );
}

/** Asked before real messages go out, wherever sending is started from. */
export function StartDialog({ locale, account, total, pace, action, onConfirm, onClose }) {
  const p = t(locale);
  const { startHour, endHour, days } = hoursOf(pace);
  return (
    <Confirm locale={locale} title={p(`إرسال الرسالة إلى ${people(locale, total)}؟`, `Send the message to ${people(locale, total)}?`)} action={action} onConfirm={onConfirm} onClose={onClose}>
      <p>
        {p('ستصل رسائل حقيقية من', 'Real messages will go out from')} <bdi>{account.label}</bdi> {account.phone && <Phone>{account.phone}</Phone>}
        {pace.anytime ? p('، ويبدأ الإرسال الآن.', ', starting now.') : ` ${hoursText(p, startHour, endHour)}${p('،', ',')} ${daysText(locale, days)}.`} {duration(locale, total, pace)}.
      </p>
      <p>{p('أرسل لمن يعرفونك ووافقوا على رسائلك. البلاغات من غيرهم قد توقف رقمك على واتساب.', 'Send to people who know you and agreed to hear from you. Reports from others can get your number banned.')}</p>
      {account.official && <p>{p('تحاسبك Meta مباشرة على رسائل القوالب حسب أسعارها.', 'Meta charges you directly for template messages at its own rates.')}</p>}
    </Confirm>
  );
}

/** Arabic counts 1, 2, 3-10 and 11+ differently. */
const count = (n, [one, two, few, many]) => (n === 1 ? one : n === 2 ? two : `${num(n)} ${n <= 10 ? few : many}`);
export const people = (locale, n) => (locale === 'ar' ? count(n, ['شخص واحد', 'شخصين', 'أشخاص', 'شخص']) : `${num(n)} ${n === 1 ? 'person' : 'people'}`);
const MINUTES = ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'];
const HOURS = ['ساعة', 'ساعتين', 'ساعات', 'ساعة'];
const DAY_COUNT = ['يوم', 'يومين', 'أيام', 'يومًا'];

/** "About 3 days at this pace" */
export function duration(locale, people, pace) {
  const p = t(locale);
  const daily = perDay(pace);
  if (!people || !daily) return '';
  const minutes = Math.ceil((people * secondsOf(pace)) / 60);
  const hours = Math.ceil(minutes / 60);
  if (people <= daily) return minutes < 90 ? p(`تنتهي خلال ${count(minutes, MINUTES)} تقريبًا`, `Done in about ${num(minutes)} min`) : p(`تنتهي خلال ${count(hours, HOURS)} تقريبًا`, `Done in about ${num(hours)} hours`);
  const days = Math.ceil(people / daily);
  return p(`تحتاج ${count(days, DAY_COUNT)} من الإرسال، بحد ${num(daily)} في اليوم`, `Takes ${num(days)} sending days, ${num(daily)} messages a day`);
}
