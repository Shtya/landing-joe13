'use client';
// The one loading screen of the WhatsApp page, from the first moment until it is known whether to
// show the chats or the code for linking a number.
import { Loader2 } from 'lucide-react';

export default function OpeningScreen({ locale }) {
  return (
    <div className="j13-opening" role="status">
      <Loader2 size={30} className="animate-spin" aria-hidden="true" />
      {locale === 'ar' ? 'بنفتح واتساب…' : 'Opening WhatsApp…'}
    </div>
  );
}
