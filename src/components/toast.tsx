'use client';

import { useEffect, useSyncExternalStore } from 'react';

let current: { text: string } | null = null;
const listeners = new Set<() => void>();

export function toast(text: string | null) {
  current = text ? { text } : null;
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
        <p className="rounded-md bg-tinta px-5 py-3 font-semibold text-white">{message.text}</p>
      )}
    </div>
  );
}
