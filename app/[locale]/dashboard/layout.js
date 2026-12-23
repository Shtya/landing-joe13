import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import { setRequestLocale } from 'next-intl/server';
import './dashboard.css';

// One family for both scripts, so Arabic and English match in size and weight.
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--dsh-font' });

export const dynamic = 'force-dynamic';
export const metadata = { title: 'JOE13 Dashboard', robots: { index: false, follow: false } };

export default function DashboardRoot({ children, params: { locale } }) {
  setRequestLocale(locale);
  return <div className={`dsh ${plex.variable}`}>{children}</div>;
}
