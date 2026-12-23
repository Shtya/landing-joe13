'use client';
// Linking a number with the QR code: the whole page when no number is linked (LinkScreen), and the
// same code inside a number's card (LinkCode, NumbersPage.jsx).
import { Loader2, RefreshCw, Smartphone } from 'lucide-react';
import ThemeSwitch from './ThemeSwitch';

const TEXT = {
  en: {
    title: 'Link a WhatsApp number',
    steps: ['Open WhatsApp on the phone', 'Tap Linked devices, then Link a device', 'Point the phone at this code'],
    loading: 'Getting the code…',
    expired: 'This code has expired',
    refresh: 'Get a new code',
    start: 'Show the code',
    phone: 'Link with a phone number instead',
    alt: 'WhatsApp QR code',
    ask: 'No number is linked yet. Ask an admin to link one.',
  },
  ar: {
    title: 'اربط رقم واتساب',
    steps: ['افتح واتساب على الموبايل', 'ادخل على الأجهزة المرتبطة، وبعدها ربط جهاز', 'وجّه الموبايل ناحية الكود ده'],
    loading: 'بنجهز الكود…',
    expired: 'الكود ده انتهت صلاحيته',
    refresh: 'هات كود جديد',
    start: 'اعرض الكود',
    phone: 'اربط برقم الموبايل بدل الكود',
    alt: 'كود QR لواتساب',
    ask: 'مفيش رقم مربوط لسه. اطلب من الأدمن يربط رقم.',
  },
};

export function LinkCode({ locale, qr, expired, busy, canLink, onRefresh, onUsePhone, children }) {
  const t = TEXT[locale] || TEXT.en;
  return (
    <div className="j13-link__body">
      <div className="j13-link__code" aria-live="polite">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt={t.alt} />
        ) : busy ? (
          <p>
            <Loader2 size={30} className="animate-spin" aria-hidden="true" />
            {t.loading}
          </p>
        ) : canLink ? (
          <p>
            {expired ? t.expired : null}
            <button type="button" className="j13-btn is-main" onClick={onRefresh}>
              <RefreshCw size={17} aria-hidden="true" />
              {expired ? t.refresh : t.start}
            </button>
          </p>
        ) : (
          <p>{t.ask}</p>
        )}
      </div>
      <div className="j13-link__how">
        {children}
        <ol>
          {t.steps.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {canLink ? (
          <button type="button" className="j13-link__other" onClick={onUsePhone}>
            <Smartphone size={18} aria-hidden="true" />
            {t.phone}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function LinkScreen(props) {
  const t = TEXT[props.locale] || TEXT.en;
  return (
    <section className="j13-link" aria-labelledby="j13-link-title">
      <div className="j13-link__tools">
        <ThemeSwitch />
      </div>
      <LinkCode {...props}>
        <h1 id="j13-link-title">{t.title}</h1>
      </LinkCode>
    </section>
  );
}
