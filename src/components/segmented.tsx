'use client';

import { useLayoutEffect, useRef, useState } from 'react';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  buttonClass: string;
  /** Warna penanda dan teks di atasnya. */
  markerClass: string;
}

/** Pilihan tunggal dengan penanda yang bergeser dari pilihan lama ke pilihan baru. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
  buttonClass,
  markerClass,
}: Props<T>) {
  const group = useRef<HTMLFieldSetElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const element = group.current;
    if (!element) return;
    const measure = () => {
      const active = element.querySelector<HTMLElement>(`[data-value="${value}"]`);
      if (active) setBox({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    // Lebar tombol berubah saat font selesai dimuat atau layar diputar.
    const observer = new ResizeObserver(measure);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [value]);

  return (
    <fieldset ref={group} aria-label={label} className={`relative flex ${className}`}>
      {box && (
        <span
          aria-hidden
          className={`absolute inset-y-0 left-0 rounded-sm transition-[transform,width] duration-300 ease-geser ${markerClass}`}
          style={{ width: box.width, transform: `translateX(${box.left}px)` }}
        />
      )}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          data-value={option.value}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`relative shrink-0 font-semibold transition-colors ${buttonClass}`}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
