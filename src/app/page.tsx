import { Suspense } from 'react';
import { Library } from '@/components/library';
import { Loading } from '@/components/ui';

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Library />
    </Suspense>
  );
}
