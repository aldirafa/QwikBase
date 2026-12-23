'use client';

import { useEffect, useSyncExternalStore } from 'react';

let current: { id: number; text: string; stamp?: string } | null = null;
let nextId = 0;
const listeners = new Set<() => void>();

/** stamp: kata status yang dicap di samping pesan, misalnya "Terbit". */
export function toast(text: string | null, stamp?: string) {
  current = text ? { id: nextId++, text, stamp } : null;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function Toaster() {
  const message = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => toast(null), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center"
    >
      {message && (
        <p
          key={message.id}
          className="flex animate-muncul items-center gap-4 rounded-md bg-tinta px-5 py-3 font-semibold text-white"
        >
          {message.text}
          {message.stamp && (
            <span className="-rotate-6 animate-stempel rounded-sm border-2 border-stabilo px-2 font-display font-bold text-stabilo [animation-delay:180ms]">
              {message.stamp}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
