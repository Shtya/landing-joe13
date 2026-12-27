import { managersOnly } from '@/lib/agent/access';

export default async function OfficialLayout({ children, params: { locale } }) {
  await managersOnly(locale);
  return children;
}
