import { describe, expect, test } from 'bun:test';
import { expandMath, textOn } from '../src/lib/format';
import { driveFileId, imageSource, safeUrl, youtubeId } from '../src/lib/media';
import {
  blockProblem,
  canEdit,
  canView,
  findMaterials,
  materialProblems,
  resolveViewer,
} from '../src/lib/rules';
import { seed } from '../src/lib/seed';
import type { Material } from '../src/lib/types';

const none = { query: '', grade: '', subjectId: '', teacherId: '' };
const guest = resolveViewer(seed, 'pengunjung');
const student = resolveViewer(seed, 'siswa');
const teacher = resolveViewer(seed, 'guru');
const admin = resolveViewer(seed, 'admin');
const get = (id: string) => seed.materials.find((m) => m.id === id) as Material;

describe('akses materi', () => {
  test('pengunjung hanya melihat materi publik yang terbit', () => {
    const list = findMaterials(seed, guest, none);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((m) => m.visibility === 'publik' && m.status === 'terbit')).toBe(true);
  });
  test('siswa hanya melihat materi khusus untuk kelasnya sendiri', () => {
    expect(canView(get('praktikum-ph'), student)).toBe(true);
    expect(canView(get('sistem-ekonomi'), student)).toBe(false);
    expect(canView(get('pencernaan'), student)).toBe(true);
    expect(canView(get('pencernaan'), guest)).toBe(false);
  });
  test('draf hanya untuk penulisnya dan admin', () => {
    const draft = get('draf-ekosistem');
    expect(canView(draft, teacher)).toBe(true);
    expect(canView(draft, admin)).toBe(true);
    expect(canView(draft, student)).toBe(false);
    const other = seed.users.find((u) => u.id === 'guru-bayu') ?? null;
    expect(canView(draft, { role: 'guru', user: other })).toBe(false);
  });
  test('guru tidak bisa mengedit materi guru lain', () => {
    expect(canEdit(get('siklus-air'), teacher)).toBe(true);
    expect(canEdit(get('aljabar'), teacher)).toBe(false);
    expect(canEdit(get('aljabar'), admin)).toBe(true);
    expect(canEdit(get('siklus-air'), student)).toBe(false);
  });
  test('peran tanpa akun aktif menjadi pengunjung', () => {
    const db = { ...seed, users: seed.users.map((u) => ({ ...u, active: u.role !== 'guru' })) };
    expect(resolveViewer(db, 'guru')).toEqual({ role: 'pengunjung', user: null });
  });
});

test('pencarian dan filter bisa digabung', () => {
  expect(findMaterials(seed, guest, { ...none, query: 'SIKLUS air' })[0]?.id).toBe('siklus-air');
  const list = findMaterials(seed, admin, {
    query: '',
    grade: '8',
    subjectId: 'ipa',
    teacherId: 'guru-ratna',
  });
  expect(list.map((m) => m.id)).toEqual(['praktikum-ph', 'pencernaan', 'sel']);
});

describe('media', () => {
  test('mengenali berbagai bentuk tautan YouTube', () => {
    for (const url of [
      'https://www.youtube.com/watch?v=al-do-HGuIk&t=3s',
      'https://youtu.be/al-do-HGuIk?si=x',
      'https://m.youtube.com/shorts/al-do-HGuIk',
      'https://www.youtube.com/embed/al-do-HGuIk',
    ]) {
      expect(youtubeId(url)).toBe('al-do-HGuIk');
    }
    expect(youtubeId('https://notyoutube.com/watch?v=al-do-HGuIk')).toBeNull();
  });
  test('tautan Drive diubah menjadi gambar', () => {
    const share = 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing';
    expect(driveFileId(share)).toBe('1AbCdEfGhIjKlMnOp');
    expect(imageSource(share)).toMatchObject({
      kind: 'img',
      src: 'https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOp&sz=w1600',
    });
  });
  test('OneDrive tampil lewat alamat sematan, selain itu menjadi tautan', () => {
    expect(imageSource('https://onedrive.live.com/embed?resid=1').kind).toBe('iframe');
    expect(imageSource('https://1drv.ms/i/s!abc').kind).toBe('link');
  });
  test('menolak skema berbahaya', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(imageSource('data:text/html;base64,AAAA').kind).toBe('invalid');
    expect(imageSource('//evil.test/x.png').kind).toBe('invalid');
  });
});

test('materi terbit harus lengkap, draf cukup judul', () => {
  const base = { ...get('siklus-air'), blocks: [] };
  expect(materialProblems({ ...base, status: 'draf' })).toEqual([]);
  expect(materialProblems({ ...base, title: ' ', visibility: 'kelas' })).toEqual([
    'judul',
    'isi',
    'kelas',
  ]);
});

test('data contoh konsisten', () => {
  const ids = (list: { id: string }[]) => new Set(list.map((x) => x.id));
  for (const list of [seed.materials, seed.users, seed.classes, seed.subjects]) {
    expect(ids(list).size).toBe(list.length);
  }
  for (const m of seed.materials) {
    expect(ids(seed.subjects).has(m.subjectId)).toBe(true);
    expect(ids(seed.users).has(m.teacherId)).toBe(true);
    expect(m.classIds.every((id) => ids(seed.classes).has(id))).toBe(true);
    expect(materialProblems(m)).toEqual([]);
    expect(m.blocks.map(blockProblem).filter(Boolean)).toEqual([]);
  }
  for (const u of seed.users.filter((x) => x.role === 'siswa')) {
    expect(ids(seed.classes).has(u.classId ?? '')).toBe(true);
  }
});

test('teks di sampul gelap putih, di sampul kuning gelap', () => {
  expect(textOn('#2340c4')).toBe('#ffffff');
  expect(textOn('#ffc933')).toBe('#14231d');
});

test('rumus satu baris menjadi blok, rumus di dalam kalimat tetap', () => {
  expect(expandMath('$$x = 1$$')).toBe('\n$$\nx = 1\n$$\n');
  expect(expandMath('nilai $x$ saja')).toBe('nilai $x$ saja');
});
