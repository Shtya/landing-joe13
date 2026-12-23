import { managersOnly } from '@/lib/agent/access';

export default async function CampaignsLayout({ children, params: { locale } }) {
  await managersOnly(locale);
  return children;
}
