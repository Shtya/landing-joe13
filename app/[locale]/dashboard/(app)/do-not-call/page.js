import DoNotCall from '@/components/dashboard/DoNotCall';
import { managersOnly } from '@/lib/agent/access';

export default async function Page({ params }) {
  await managersOnly(params.locale);
  return <DoNotCall locale={params.locale} />;
}
