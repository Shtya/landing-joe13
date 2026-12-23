'use client';
// WhatsApp's light / dark switch. It was in So7baFit's side rail; here it sits at the top of the
// screen, next to "New ticket".
import { useLocale } from 'next-intl';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../app/[locale]/theme';

export default function ThemeSwitch() {
  const ar = useLocale() === 'ar';
  const { mode, setMode } = useTheme();
  const dark = mode === 'dark';
  const label = dark ? (ar ? 'الوضع الفاتح' : 'Light mode') : ar ? 'الوضع الداكن' : 'Dark mode';
  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" className="j13-theme" onClick={() => setMode(dark ? 'light' : 'dark')}>
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
