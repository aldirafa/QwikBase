import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SignInPage } from '@/components/account';
import { LIVE } from '@/lib/mode';
import { getSession } from '@/server/session';

export const metadata: Metadata = { title: 'Masuk' };

export default async function Page() {
  if (!LIVE || (await getSession()).user) redirect('/');
  return <SignInPage />;
}
