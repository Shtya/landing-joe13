import Reports from '@/components/dashboard/Reports';
import { managersOnly } from '@/lib/agent/access';

export default async function Page({ params, searchParams }) {
  await managersOnly(params.locale);
  const { of, campaign } = searchParams;
  return <Reports locale={params.locale} start={{ of: of === 'calls' ? 'calls' : 'whatsapp', campaign: typeof campaign === 'string' ? campaign : '' }} />;
}
