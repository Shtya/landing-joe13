import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { currentUser } from './auth';
import { canManage } from './roles';

/** For pages an employee has no use for: sends them to their chats. The API refuses them too. */
export async function managersOnly(locale) {
  cookies(); // outside the catch below, so the page is never pre-rendered
  const user = await currentUser().catch(() => null);
  if (!user) redirect(`/${locale}/dashboard/login`);
  if (!canManage(user)) redirect(`/${locale}/dashboard/whatsapp`);
  return user;
}
