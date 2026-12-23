import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountPage } from '@/components/account';
import { LIVE } from '@/lib/mode';
import { getSession } from '@/server/session';

export const metadata: Metadata = { title: 'Akun' };

export default async function Page() {
  if (!LIVE) redirect('/');
  if (!(await getSession()).user) redirect('/masuk');
  return <AccountPage />;
}
