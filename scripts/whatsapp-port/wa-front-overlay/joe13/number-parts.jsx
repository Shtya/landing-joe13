'use client';
// What the Profile and Linked numbers pages both show about a WhatsApp number.
import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export const toneOf = status =>
  status === 'connected' ? 'on' : ['connecting', 'qr_pending'].includes(status) ? 'wait' : status === 'error' ? 'bad' : 'off';

export const phoneOf = account => (account?.phoneNumber ? `+${String(account.phoneNumber).replace(/^\+/, '')}` : '');

const STATUS = {
  en: { on: 'Connected', wait: 'Waiting to be linked', bad: 'Connection lost', off: 'Not connected' },
  ar: { on: 'متصل', wait: 'مستني الربط', bad: 'الاتصال وقع', off: 'مش متصل' },
};

export function StatusPill({ status, locale }) {
  const tone = toneOf(status);
  return <span className={`j13-status is-${tone}`}>{(STATUS[locale] || STATUS.en)[tone]}</span>;
}

/** The number's photo, or its first letter. */
export function Face({ label, src, large }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  return (
    <span className={`j13-face${large ? ' is-large' : ''}`} aria-hidden="true">
      {src && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" onError={() => setBroken(true)} />
      ) : (
        String(label || 'W').trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}

export function PhoneCopy({ account, locale }) {
  const phone = phoneOf(account);
  const ar = locale === 'ar';
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  if (!phone) return null;
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      className="j13-phone"
      aria-label={`${ar ? 'انسخ الرقم' : 'Copy number'} ${phone}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(phone);
          setCopied(true);
        } catch {
          toast.error(ar ? 'مقدرناش ننسخ الرقم' : 'Could not copy the number');
        }
      }}
    >
      <bdi dir="ltr">{phone}</bdi>
      <Icon size={15} aria-hidden="true" />
    </button>
  );
}

/** "3 days ago" */
export function ago(value, locale) {
  const time = value ? new Date(value).getTime() : NaN;
  if (!Number.isFinite(time)) return '';
  const ar = locale === 'ar';
  const diff = time - Date.now();
  const abs = Math.abs(diff);
  if (abs < 60_000) return ar ? 'دلوقتي' : 'just now';
  const rtf = new Intl.RelativeTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en', { numeric: 'auto' });
  if (abs < 3_600_000) return rtf.format(Math.round(diff / 60_000), 'minute');
  if (abs < 86_400_000) return rtf.format(Math.round(diff / 3_600_000), 'hour');
  return rtf.format(Math.round(diff / 86_400_000), 'day');
}

export function Facts({ account, locale }) {
  const ar = locale === 'ar';
  const stats = account?.stats;
  const count = value => Number(value || 0).toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en');
  const method = { pairing_code: ar ? 'رقم الموبايل' : 'Phone number', qr: ar ? 'كود QR' : 'QR code' }[account?.connectionMethod];
  const rows = [
    stats && [ar ? 'المحادثات' : 'Chats', count(stats.chats)],
    stats && [ar ? 'رسايل مش مقروءة' : 'Unread messages', count(stats.unread)],
    stats?.lastMessageAt && [ar ? 'آخر رسالة' : 'Last message', ago(stats.lastMessageAt, locale), stats.lastMessageAt],
    account?.lastConnectedAt && [ar ? 'آخر اتصال' : 'Last connected', ago(account.lastConnectedAt, locale), account.lastConnectedAt],
    method && [ar ? 'اتربط عن طريق' : 'Linked with', method],
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <dl className="j13-facts">
      {rows.map(([name, value, date]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd title={date ? new Date(date).toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en') : undefined}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
