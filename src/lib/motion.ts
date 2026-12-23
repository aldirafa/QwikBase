'use client';

import { type RefObject, useLayoutEffect, useRef } from 'react';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Memperlihatkan apa yang berubah saat isi atau urutan daftar berganti:
 * item yang bertahan bergeser ke tempat barunya, item baru muncul.
 * Anak yang dianimasikan harus punya atribut data-flip berisi id unik.
 */
export function useListMotion<T extends HTMLElement>(ids: string[]): RefObject<T | null> {
  const ref = useRef<T>(null);
  const positions = useRef<Map<string, number> | null>(null);
  const lastOrder = useRef('');
  const order = ids.join();

  // Tanpa daftar dependensi: posisi selalu dicatat, animasi hanya saat urutan berubah.
  useLayoutEffect(() => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[data-flip]') ?? [])];
    const previous = positions.current;
    const next = new Map(items.map((item) => [item.dataset.flip ?? '', item.offsetTop]));
    const changed = previous !== null && lastOrder.current !== order;
    positions.current = next;
    lastOrder.current = order;
    if (!changed || reducedMotion()) return;

    for (const item of items) {
      const id = item.dataset.flip ?? '';
      const from = previous.get(id);
      const to = next.get(id) ?? 0;
      if (from === undefined) {
        item.animate(
          { opacity: [0, 1], transform: ['translateY(12px)', 'none'] },
          { duration: 260, easing: EASE },
        );
      } else if (from !== to) {
        item.animate(
          { transform: [`translateY(${from - to}px)`, 'none'] },
          { duration: 320, easing: EASE },
        );
      }
    }
  });
  return ref;
}
