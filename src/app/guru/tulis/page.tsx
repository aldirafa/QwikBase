import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EditorPage } from '@/components/editor';
import { Loading } from '@/components/ui';
import { LIVE } from '@/lib/mode';
import { getMaterial } from '@/server/session';

export const metadata: Metadata = { title: 'Tulis materi' };

export default async function Page({ searchParams }: PageProps<'/guru/tulis'>) {
  // Di pratinjau halaman ini tetap statis, jadi searchParams tidak boleh dibaca.
  const id = LIVE ? (await searchParams).id : undefined;
  return (
    <Suspense fallback={<Loading />}>
      <EditorPage stored={typeof id === 'string' ? await getMaterial(id) : undefined} />
    </Suspense>
  );
}
