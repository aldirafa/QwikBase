'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';
import { saveChange } from '@/server/actions';
import { applyChange, type Change, changeProblem } from './changes';
import { LIVE } from './mode';
import { countHidden, resolveViewer } from './rules';
import { seed } from './seed';
import { t } from './teks';
import type { Database, Viewer, ViewerRole } from './types';

/*
 * Pintu data untuk semua komponen.
 * Produksi: data dikirim layout lewat LiveContext, perubahan dikirim ke server.
 * Pratinjau: data contoh dan perubahan pengunjung disimpan di localStorage.
 */
export interface Store {
  db: Database;
  viewer: Viewer;
  /** Jumlah materi yang baru terlihat setelah masuk. */
  hidden: number;
}

export const LiveContext = createContext<Store | null>(null);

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

/** Mengembalikan alasan kalau perubahan gagal disimpan, atau null kalau berhasil. */
export async function commitChange(change: Change): Promise<string | null> {
  if (LIVE) {
    try {
      return await saveChange(change);
    } catch {
      return t.common.offline;
    }
  }
  const { db, role } = getSnapshot();
  const problem = changeProblem(db, resolveViewer(db, role), change);
  if (problem) return problem;
  return commit({ role, db: applyChange(db, change) }) ? null : t.common.storageFull;
}

export function setRole(role: ViewerRole): boolean {
  return commit({ ...getSnapshot(), role });
}

export function resetPreview(): boolean {
  return commit({ db: seed, role: getSnapshot().role });
}

export function useStore(): Store {
  const live = useContext(LiveContext);
  const { db, role } = useSyncExternalStore(subscribe, getSnapshot, () => initial);
  if (live) return live;
  const viewer = resolveViewer(db, role);
  return { db, viewer, hidden: countHidden(db, viewer) };
}

const never = () => () => {};
/** Di pratinjau: false sampai data browser terbaca. Di produksi datanya sudah ada sejak awal. */
export function useReady(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => LIVE,
  );
}
