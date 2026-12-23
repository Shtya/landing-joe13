import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Shell from '@/components/dashboard/Shell';
import { currentUser } from '@/lib/agent/auth';

export default async function SignedInLayout({ children, params: { locale } }) {
  // The site's [locale] layout pre-renders its pages. Reading cookies outside the
  // catch below opts these out, so the check runs on every request.
  cookies();
  // Without a database nobody can sign in; the login form explains that.
  const user = await currentUser().catch(() => null);
  if (!user) redirect(`/${locale}/dashboard/login`);
  return (
    <Shell locale={locale} user={user.name} role={user.role}>
      {children}
    </Shell>
  );
}
