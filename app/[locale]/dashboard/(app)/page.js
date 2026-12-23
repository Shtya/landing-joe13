import Agents from '@/components/dashboard/Agents';
import { managersOnly } from '@/lib/agent/access';

export default async function Page({ params }) {
  await managersOnly(params.locale);
  return <Agents locale={params.locale} />;
}
