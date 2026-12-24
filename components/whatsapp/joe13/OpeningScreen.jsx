'use client';
// The one loading screen of the WhatsApp page, from the first moment until it is known whether to
// show the chats or the code for linking a number. Also says so when WhatsApp is not running.
import { Loader2 } from 'lucide-react';

export default function OpeningScreen({ locale, down = false, onRetry }) {
  if (down) {
    const ar = locale === 'ar';
    return (
      <div className="j13-opening" role="alert">
        <strong>{ar ? 'واتساب مش شغال دلوقتي' : 'WhatsApp is not running'}</strong>
        <p>
          {ar
            ? 'حسابك مفتوح وباقي الداشبورد شغال. واتساب محتاج سيرفر شغال طول الوقت، ومش بيشتغل على Vercel.'
            : 'You are still signed in and the rest of the dashboard works. WhatsApp needs a server that stays on; it cannot run on Vercel.'}
        </p>
        <button type="button" className="j13-btn" onClick={onRetry}>
          {ar ? 'جرّب تاني' : 'Try again'}
        </button>
      </div>
    );
  }
  return (
    <div className="j13-opening" role="status">
      <Loader2 size={30} className="animate-spin" aria-hidden="true" />
      {locale === 'ar' ? 'بنفتح واتساب…' : 'Opening WhatsApp…'}
    </div>
  );
}
