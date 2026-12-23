'use server';

// Setiap fungsi di berkas ini bisa dipanggil siapa saja dari internet.
// Karena itu semuanya memeriksa sesi dan bentuk datanya sendiri.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { type Change, PASSWORD_MIN } from '../lib/changes';
import { LIVE } from '../lib/mode';
import { t } from '../lib/teks';
import * as auth from './auth';
import * as data from './data';
import { getSql } from './db';
import { changeSchema } from './schema';
import { clearToken, getAddress, getSession, getToken, setToken } from './session';

const text = (form: FormData, name: string): string => {
  const value = form.get(name);
  return typeof value === 'string' ? value.slice(0, 200) : '';
};

export interface FormState {
  error?: string;
  done?: boolean;
  username?: string;
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!LIVE) return { error: t.common.forbidden };
  const username = text(form, 'akun');
  const remember = form.get('ingat') === 'ya';
  const result = await auth.signIn(getSql(), {
    username,
    password: text(form, 'sandi'),
    address: await getAddress(),
    remember,
  });
  if (!result.ok) return { username, error: t.account.failed[result.reason] };
  await setToken(result.token, remember ? auth.LONG_SESSION : undefined);
  revalidatePath('/', 'layout');
  redirect({ siswa: '/', guru: '/guru', admin: '/admin' }[result.role]);
}

export async function signOut(): Promise<void> {
  const token = LIVE && (await getToken());
  if (token) await auth.signOut(getSql(), token);
  await clearToken();
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const token = LIVE && (await getToken());
  const { user } = LIVE ? await getSession() : { user: null };
  if (!token || !user) return { error: t.common.signedOut };
  const next = text(form, 'baru');
  const current = text(form, 'lama');
  if (next.length < PASSWORD_MIN) return { error: t.account.tooShort };
  if (next !== text(form, 'ulang')) return { error: t.account.different };
  if (next === current) return { error: t.account.same };
  if (!(await auth.changePassword(getSql(), user.id, token, current, next))) {
    return { error: t.account.wrongCurrent };
  }
  revalidatePath('/', 'layout');
  return { done: true };
}

/** Sesi yang boleh mengubah data. Kata sandi awal harus diganti lebih dulu. */
async function getEditor() {
  if (!LIVE) return null;
  const session = await getSession();
  return session.user && !session.mustChangePassword ? session : null;
}

export async function saveChange(input: Change): Promise<string | null> {
  const viewer = await getEditor();
  if (!viewer) return t.common.signedOut;
  const change = changeSchema.safeParse(input);
  if (!change.success) return t.common.invalid;
  const problem = await data.runChange(getSql(), viewer, change.data);
  if (!problem) revalidatePath('/', 'layout');
  return problem;
}

export async function uploadImage(form: FormData): Promise<string | null> {
  const viewer = await getEditor();
  const file = form.get('gambar');
  if (!viewer || !(file instanceof Blob) || file.size > data.IMAGE_MAX_BYTES) return null;
  const id = await data.saveImage(getSql(), viewer, Buffer.from(await file.arrayBuffer()));
  return id && `/gambar/${id}`;
}

export async function searchMaterials(query: string): Promise<string[]> {
  if (!LIVE || typeof query !== 'string') return [];
  return data.searchMaterials(getSql(), await getSession(), query);
}
