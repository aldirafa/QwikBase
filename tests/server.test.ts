import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import type { Change } from '../src/lib/changes';
import type { Material, Role, Viewer } from '../src/lib/types';
import {
  changePassword,
  GUEST,
  hashPassword,
  readSession,
  signIn,
  signOut,
} from '../src/server/auth';
import {
  loadDatabase,
  readImage,
  readMaterial,
  runChange,
  saveImage,
  searchMaterials,
  visibleTo,
} from '../src/server/data';
import { connect } from '../src/server/db';
import { migrate } from '../src/server/migrate';
import { changeSchema } from '../src/server/schema';

const url = process.env.TEST_DATABASE_URL;

// Tes ini menghapus seluruh schema, jadi hanya mau jalan di database bernama *test*.
describe.skipIf(!url)('server dengan Postgres', () => {
  if (url && !new URL(url).pathname.includes('test')) {
    throw new Error('Nama database di TEST_DATABASE_URL harus memuat kata "test".');
  }
  const sql = connect(url ?? 'postgres://localhost/test');
  const viewer = (id: string, role: Role, classId?: string): Viewer => ({
    role,
    user: { id, name: id, username: id, role, active: true, ...(classId ? { classId } : {}) },
  });
  const admin = viewer('admin', 'admin');
  const rani = viewer('rani', 'guru');
  const budi = viewer('budi', 'guru');
  const siswa7 = viewer('siswa7', 'siswa', 'k7');
  const siswa8 = viewer('siswa8', 'siswa', 'k8');
  const run = (who: Viewer, change: Change) => runChange(sql, who, change);
  const material = (patch: Partial<Material> = {}): Material => ({
    id: 'm1',
    title: 'Fotosintesis',
    summary: '',
    grade: 7,
    subjectId: 'ipa',
    teacherId: 'rani',
    visibility: 'publik',
    classIds: [],
    status: 'terbit',
    updatedAt: '',
    blocks: [{ id: 'b', type: 'teks', markdown: 'Klorofil menyerap cahaya. Déjà 100%_' }],
    ...patch,
  });
  const png = Buffer.from('89504e470d0a1a0a00', 'hex');
  const login = (username: string, password: string, address = '1.1.1.1') =>
    signIn(sql, { username, password, address, remember: false });

  beforeAll(async () => {
    await sql`drop schema if exists qwikbase cascade`;
    expect(await migrate(sql)).toEqual(['001_awal.sql']);
    expect(await migrate(sql)).toEqual([]);
    const hash = await hashPassword('rahasia-awal');
    await sql`
      insert into qwikbase.users (id, name, username, role, password_hash)
      values ('admin', 'Admin', 'admin', 'admin', ${hash})`;
    for (const [id, grade] of [
      ['k7', 7],
      ['k8', 8],
      ['k9', 9],
    ] as const) {
      expect(await run(admin, { type: 'simpanKelas', item: { id, name: id, grade } })).toBeNull();
    }
    const item = { id: 'ipa', name: 'IPA', color: '#0f766e' };
    expect(await run(admin, { type: 'simpanMapel', item })).toBeNull();
    for (const { user } of [rani, budi, siswa7, siswa8]) {
      if (!user) continue;
      expect(
        await run(admin, { type: 'simpanPengguna', user, password: 'rahasia-awal' }),
      ).toBeNull();
    }
  });
  afterAll(() => sql.end());

  test('login, sesi, ganti kata sandi, dan keluar', async () => {
    expect(await login('rani', 'salah-sekali')).toEqual({ ok: false, reason: 'salah' });
    expect(await login('tidak.ada', 'rahasia-awal')).toEqual({ ok: false, reason: 'salah' });
    const first = await login(' RANI ', 'rahasia-awal');
    const other = await login('rani', 'rahasia-awal');
    if (!first.ok || !other.ok) throw new Error('login gagal');
    expect(await readSession(sql, first.token)).toMatchObject({
      role: 'guru',
      mustChangePassword: true,
    });
    expect(await readSession(sql, 'palsu')).toEqual(GUEST);
    const [stored] = await sql`select token_hash from qwikbase.sessions`;
    expect(stored?.token_hash).not.toBe(first.token);

    expect(await changePassword(sql, 'rani', first.token, 'salah', 'rahasia-baru')).toBe(false);
    expect(await changePassword(sql, 'rani', first.token, 'rahasia-awal', 'rahasia-baru')).toBe(
      true,
    );
    expect(await readSession(sql, other.token)).toEqual(GUEST);
    expect((await readSession(sql, first.token)).mustChangePassword).toBe(false);
    expect((await login('rani', 'rahasia-awal')).ok).toBe(false);
    await signOut(sql, first.token);
    expect(await readSession(sql, first.token)).toEqual(GUEST);
  });

  test('sesi kedaluwarsa dan akun nonaktif langsung ditolak', async () => {
    const a = await login('budi', 'rahasia-awal');
    if (!a.ok || !budi.user) throw new Error('login gagal');
    await sql`update qwikbase.sessions set expires_at = now() - interval '1 second'`;
    expect(await readSession(sql, a.token)).toEqual(GUEST);
    const b = await login('budi', 'rahasia-awal');
    if (!b.ok) throw new Error('login gagal');
    await run(admin, { type: 'simpanPengguna', user: { ...budi.user, active: false } });
    expect(await readSession(sql, b.token)).toEqual(GUEST);
    expect((await login('budi', 'rahasia-awal')).ok).toBe(false);
    await run(admin, { type: 'simpanPengguna', user: budi.user });
  });

  test('percobaan masuk dibatasi, termasuk yang serentak', async () => {
    const tries = await Promise.all(
      Array.from({ length: 8 }, () => login('siswa8', 'x', '9.9.9.9')),
    );
    expect(tries.filter((r) => !r.ok && r.reason === 'terlaluSering').length).toBeGreaterThan(2);
    expect(await login('siswa8', 'rahasia-awal', '9.9.9.9')).toEqual({
      ok: false,
      reason: 'terlaluSering',
    });
    expect((await login('siswa8', 'rahasia-awal', '2.2.2.2')).ok).toBe(true);
  });

  test('hanya admin yang mengatur data sekolah', async () => {
    const user = { ...siswa7.user, role: 'admin' } as NonNullable<Viewer['user']>;
    const changes: Change[] = [
      { type: 'simpanPengguna', user },
      { type: 'hapusPengguna', id: 'budi' },
      { type: 'hapusKelas', id: 'k9' },
      { type: 'naikKelas', moves: { k7: 'k8' } },
      { type: 'simpanSekolah', school: { name: 'X', tagline: '', address: '' } },
    ];
    for (const who of [GUEST, siswa7, rani]) {
      for (const change of changes) expect(await run(who, change)).not.toBeNull();
    }
    expect(await run(admin, { type: 'hapusPengguna', id: 'admin' })).not.toBeNull();
  });

  test('guru hanya mengubah materinya sendiri', async () => {
    expect(await run(rani, { type: 'simpanMateri', material: material() })).toBeNull();
    const stolen = material({ title: 'Dicuri', teacherId: 'budi' });
    expect(await run(budi, { type: 'simpanMateri', material: stolen })).not.toBeNull();
    expect(await run(budi, { type: 'simpanMateri', material: material() })).not.toBeNull();
    expect(await run(budi, { type: 'hapusMateri', id: 'm1' })).not.toBeNull();
    expect(
      await run(siswa7, {
        type: 'simpanMateri',
        material: material({ id: 'm9', teacherId: 'siswa7' }),
      }),
    ).not.toBeNull();
    expect((await readMaterial(sql, GUEST, 'm1'))?.title).toBe('Fotosintesis');
  });

  test('materi, daftar, pencarian, dan gambar mengikuti hak akses', async () => {
    const image = (await saveImage(sql, rani, png)) ?? '';
    expect(image).not.toBe('');
    expect(await saveImage(sql, rani, Buffer.from('<svg onload=alert(1)>'))).toBeNull();
    expect(await saveImage(sql, siswa7, png)).toBeNull();
    expect(await readImage(sql, rani, image)).not.toBeNull();
    expect(await readImage(sql, budi, image)).toBeNull();

    const secret = material({
      id: 'm2',
      title: 'Khusus',
      visibility: 'kelas',
      classIds: ['k7'],
      blocks: [
        { id: 't', type: 'teks', markdown: 'Kata mitokondria hanya ada di isi.' },
        { id: 'g', type: 'gambar', src: `/gambar/${image}`, alt: 'Sel', caption: '' },
      ],
    });
    expect(await run(rani, { type: 'simpanMateri', material: secret })).toBeNull();
    const db = await loadDatabase(sql);
    for (const [who, allowed] of [
      [siswa7, true],
      [budi, true],
      [siswa8, false],
      [GUEST, false],
    ] as const) {
      expect((await readMaterial(sql, who, 'm2')) !== null).toBe(allowed);
      expect((await readImage(sql, who, image)) !== null).toBe(allowed);
      expect((await searchMaterials(sql, who, 'MITOKONDRIA sel')).includes('m2')).toBe(allowed);
      expect(visibleTo(db, who).materials.some((m) => m.id === 'm2')).toBe(allowed);
    }
    expect((await readImage(sql, siswa7, image))?.data.equals(png)).toBe(true);
    // Tanda % dan _ dicari apa adanya, dan huruf beraksen disamakan.
    expect(await searchMaterials(sql, GUEST, 'deja 100%_ ipa')).toEqual(['m1']);

    // Gambar yang tidak dipakai lagi ikut terhapus.
    const [block] = secret.blocks;
    if (!block) throw new Error();
    await run(rani, { type: 'simpanMateri', material: { ...secret, blocks: [block] } });
    expect(await readImage(sql, rani, image)).toBeNull();
  });

  test('data yang dikirim ke selain admin tidak memuat akun orang lain', async () => {
    const db = await loadDatabase(sql);
    expect(JSON.stringify(db)).not.toContain('$');
    for (const who of [GUEST, siswa7, budi]) {
      const { users } = visibleTo(db, who);
      expect(users.every((u) => u.role === 'guru' && u.username === '')).toBe(true);
    }
    expect(JSON.stringify(visibleTo(db, admin).materials)).not.toContain('Klorofil');
  });

  test('impor dan kenaikan kelas serentak', async () => {
    const students = ['a', 'b'].map((id) => ({
      id,
      name: id,
      username: `murid.${id}`,
      classId: id === 'a' ? 'k7' : 'k9',
      password: 'rahasia-awal',
    }));
    expect(await run(admin, { type: 'imporSiswa', students })).toBeNull();
    expect(await run(admin, { type: 'imporSiswa', students })).not.toBeNull();
    expect((await login('murid.a', 'rahasia-awal')).ok).toBe(true);
    const moves = { k7: 'k8', k8: 'k9', k9: 'lulus' };
    expect(await run(admin, { type: 'naikKelas', moves })).toBeNull();
    const users = new Map((await loadDatabase(sql)).users.map((u) => [u.id, u]));
    expect(users.get('a')?.classId).toBe('k8');
    expect(users.get('siswa8')?.classId).toBe('k9');
    expect(users.get('b')).toMatchObject({ active: false });
    expect(users.get('b')?.classId).toBeUndefined();
  });

  test('bentuk data dari browser diperiksa', () => {
    const image = { id: 'g', type: 'gambar', src: `data:image/png,${'x'.repeat(3000)}`, alt: '' };
    for (const bad of [
      null,
      { type: 'hapusSemua' },
      { type: 'hapusMateri', id: "x'; drop table" },
      { type: 'simpanMateri', material: { ...material(), grade: 13 } },
      { type: 'simpanMateri', material: { ...material(), blocks: [image] } },
    ]) {
      expect(changeSchema.safeParse(bad).success).toBe(false);
    }
  });
});
