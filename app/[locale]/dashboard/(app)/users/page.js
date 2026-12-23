import Users from '@/components/dashboard/Users';
import { managersOnly } from '@/lib/agent/access';

export default async function Page({ params }) {
  const user = await managersOnly(params.locale);
  return <Users locale={params.locale} role={user.role} />;
}
