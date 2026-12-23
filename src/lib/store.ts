'use client';

import { useSyncExternalStore } from 'react';
import { resolveViewer } from './rules';
import { seed } from './seed';
import type { Database, Viewer, ViewerRole } from './types';

/*
 * Penyimpanan khusus pratinjau: data contoh + perubahan pengunjung di localStorage.
 * Pada versi produksi, modul ini diganti pemanggilan server ke Postgres.
 * Komponen hanya memakai useStore, updateDatabase, dan setRole.
 */
const KEY = 'qwikbase-preview-v1';

interface State {
  db: Database;
  role: ViewerRole;
}

const initial: State = { db: seed, role: 'pengunjung' };
let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as State | null;
    return saved?.db?.materials ? saved : initial;
  } catch {
    return initial;
  }
}

function getSnapshot(): State {
  if (!loaded) {
    loaded = true;
    state = read();
  }
  return state;
}

function commit(next: State): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  state = next;
  for (const listener of listeners) listener();
  return true;
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  state = read();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

/** Mengembalikan false kalau penyimpanan browser penuh atau diblokir. */
export function updateDatabase(change: (db: Database) => Database): boolean {
  const current = getSnapshot();
  return commit({ ...current, db: change(current.db) });
}

export function setRole(role: ViewerRole): boolean {
  return commit({ ...getSnapshot(), role });
}

export function resetPreview(): boolean {
  return commit({ db: seed, role: getSnapshot().role });
}

export function useStore(): { db: Database; viewer: Viewer } {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => initial);
  return { db: current.db, viewer: resolveViewer(current.db, current.role) };
}

const never = () => () => {};
/** False saat render server dan hidrasi, true setelah data browser terbaca. */
export function useReady(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

/** crypto.randomUUID tidak tersedia di http biasa, misalnya server lokal sekolah. */
export function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('');
}

export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id)
    ? list.map((x) => (x.id === item.id ? item : x))
    : [...list, item];
}
