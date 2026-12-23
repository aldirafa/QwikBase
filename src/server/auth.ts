import { createHash, randomBytes, type ScryptOptions, scrypt, timingSafeEqual } from 'node:crypto';
import type { Role, Viewer } from '../lib/types';
import type { Sql } from './db';

const COST = { N: 2 ** 15, r: 8, p: 1 };
const derive = (password: string, salt: Buffer, { N, r, p }: Required<typeof COST>) =>
  new Promise<Buffer>((resolve, reject) => {
    const options: ScryptOptions = { N, r, p, maxmem: 256 * N * r };
    scrypt(password.normalize('NFKC'), salt, 32, options, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });

/** Biaya disimpan bersama hash, jadi bisa dinaikkan nanti tanpa merusak akun lama. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return [COST.N, COST.r, COST.p, salt.toString('base64'), key.toString('base64')].join('$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [N, r, p, salt = '', key = ''] = stored.split('$');
  const expected = Buffer.from(key, 'base64');
  const actual = await derive(password, Buffer.from(salt, 'base64'), {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  });
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const SHORT_SESSION = 12 * 60 * 60;
export const LONG_SESSION = 30 * 24 * 60 * 60;

/** Batas dari satu alamat lebih ketat. Batas per akun mencegah tebakan dari banyak alamat. */
const LIMIT_PER_ADDRESS = 5;
const LIMIT_PER_ACCOUNT = 50;

// Dibandingkan saat akun tidak ada, supaya lama prosesnya tidak membocorkan nama akun.
let decoy: Promise<string> | undefined;

export type SignInResult =
  { ok: true; token: string; role: Role } | { ok: false; reason: 'salah' | 'terlaluSering' };

export async function signIn(
  sql: Sql,
  input: { username: string; password: string; address: string; remember: boolean },
): Promise<SignInResult> {
  const username = input.username.trim().toLowerCase();
  const keys = [`${username}|${input.address}`, username];
  await sql`delete from qwikbase.login_attempts where at < now() - interval '15 minutes'`;
  // Dicatat sebelum kata sandi diperiksa, supaya percobaan serentak tetap terhitung.
  await sql`insert into qwikbase.login_attempts ${sql(keys.map((key) => ({ key })))}`;
  const [count] = await sql<{ address: number; account: number }[]>`
    select count(*) filter (where key = ${keys[0] ?? ''})::int as address,
           count(*) filter (where key = ${username})::int as account
    from qwikbase.login_attempts where key in ${sql(keys)}`;
  if (!count || count.address > LIMIT_PER_ADDRESS || count.account > LIMIT_PER_ACCOUNT) {
    return { ok: false, reason: 'terlaluSering' };
  }

  const [user] = await sql<{ id: string; role: Role; password_hash: string }[]>`
    select id, role, password_hash from qwikbase.users where username = ${username} and active`;
  decoy ??= hashPassword(randomBytes(16).toString('hex'));
  const correct = await verifyPassword(input.password, user?.password_hash ?? (await decoy));
  if (!user || !correct) return { ok: false, reason: 'salah' };

  await sql`delete from qwikbase.login_attempts where key in ${sql(keys)}`;
  await sql`delete from qwikbase.sessions where expires_at < now()`;
  const token = await createSession(sql, user.id, input.remember ? LONG_SESSION : SHORT_SESSION);
  return { ok: true, token, role: user.role };
}

async function createSession(sql: Sql, userId: string, seconds: number): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await sql`
    insert into qwikbase.sessions (token_hash, user_id, expires_at)
    values (${hashToken(token)}, ${userId}, now() + ${seconds}::int * interval '1 second')`;
  return token;
}

export interface Session extends Viewer {
  mustChangePassword: boolean;
}

export const GUEST: Session = { role: 'pengunjung', user: null, mustChangePassword: false };

export async function readSession(sql: Sql, token: string | undefined): Promise<Session> {
  if (!token) return GUEST;
  const [row] = await sql<
    {
      id: string;
      name: string;
      username: string;
      role: Role;
      class_id: string | null;
      must_change_password: boolean;
    }[]
  >`
    select u.id, u.name, u.username, u.role, u.class_id, u.must_change_password
    from qwikbase.sessions s join qwikbase.users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now() and u.active`;
  if (!row) return GUEST;
  return {
    role: row.role,
    user: {
      id: row.id,
      name: row.name,
      username: row.username,
      role: row.role,
      active: true,
      ...(row.class_id ? { classId: row.class_id } : {}),
    },
    mustChangePassword: row.must_change_password,
  };
}

export async function signOut(sql: Sql, token: string): Promise<void> {
  await sql`delete from qwikbase.sessions where token_hash = ${hashToken(token)}`;
}

/** Mengganti kata sandi sendiri. Sesi di perangkat lain ikut diakhiri. */
export async function changePassword(
  sql: Sql,
  userId: string,
  token: string,
  current: string,
  next: string,
): Promise<boolean> {
  const [user] = await sql<{ password_hash: string }[]>`
    select password_hash from qwikbase.users where id = ${userId}`;
  if (!user || !(await verifyPassword(current, user.password_hash))) return false;
  const hash = await hashPassword(next);
  await sql.begin(async (tx) => {
    await tx`
      update qwikbase.users set password_hash = ${hash}, must_change_password = false
      where id = ${userId}`;
    await tx`
      delete from qwikbase.sessions
      where user_id = ${userId} and token_hash <> ${hashToken(token)}`;
  });
  return true;
}
