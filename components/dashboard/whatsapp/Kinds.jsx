import { BadgeCheck, Smartphone } from 'lucide-react';
import Link from 'next/link';
import { t } from '../text';
import { pages } from './parts';

/** The two ways to be on WhatsApp. Both can run side by side, each with its own numbers. */
export default function Kinds({ locale, official }) {
  const p = t(locale);
  return (
    <nav className="dsh-kinds" aria-label={p('طريقة الربط', 'Way of linking')}>
      <Link href={`${pages(locale)}?tab=accounts`} aria-current={official ? undefined : 'page'}>
        <Smartphone size={22} aria-hidden />
        <span>
          <b>{p('رقم مربوط من الموبايل', 'A number linked from the phone')}</b>
          {p('بكود QR، وبدون رسوم على الرسائل.', 'With a QR code, and no charge per message.')}
        </span>
      </Link>
      <Link href={`${pages(locale)}/meta`} aria-current={official ? 'page' : undefined}>
        <BadgeCheck size={22} aria-hidden />
        <span>
          <b>{p('واتساب الرسمي من Meta', 'Official WhatsApp by Meta')}</b>
          {p('حملات كبيرة بقوالب معتمدة.', 'Large campaigns with approved templates.')}
        </span>
      </Link>
    </nav>
  );
}
