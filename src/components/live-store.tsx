'use client';

import type { ReactNode } from 'react';
import { LiveContext, type Store } from '@/lib/store';

/** Meneruskan data dari server ke komponen yang memakai useStore. */
export function LiveStore({ value, children }: { value: Store; children: ReactNode }) {
  return <LiveContext value={value}>{children}</LiveContext>;
}
