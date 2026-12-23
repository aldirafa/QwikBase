import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EditorPage } from '@/components/editor';
import { Loading } from '@/components/ui';

export const metadata: Metadata = { title: 'Tulis materi' };

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <EditorPage />
    </Suspense>
  );
}
