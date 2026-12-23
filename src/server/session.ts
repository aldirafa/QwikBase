import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { countHidden } from '../lib/rules';
import { readSession } from './auth';
import { loadDatabase, readMaterial, visibleTo } from './data';
import { getSql } from './db';

const COOKIE = 'qwikbase-sesi';

export const getToken = async () => (await cookies()).get(COOKIE)?.value;

/** Pengguna yang sedang masuk, dibaca sekali per permintaan. */
export const getSession = cache(async () => readSession(getSql(), await getToken()));

export const getPageData = cache(async () => {
  const session = await getSession();
  const db = await loadDatabase(getSql());
  return { session, db: visibleTo(db, session), hidden: countHidden(db, session) };
});

export const getMaterial = cache(async (id: string) =>
  readMaterial(getSql(), await getSession(), id),
);

/** Tanpa maxAge, cookie hilang saat browser ditutup. Penting untuk komputer bersama. */
export async function setToken(token: string, maxAge?: number) {
  const protocol = (await headers()).get('x-forwarded-proto')?.split(',')[0]?.trim();
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    // Server lokal sekolah bisa saja masih http.
    secure: protocol === 'https',
    ...(maxAge ? { maxAge } : {}),
  });
}

export const clearToken = async () => (await cookies()).delete(COOKIE);

export async function getAddress(): Promise<string> {
  return (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'lokal';
}
