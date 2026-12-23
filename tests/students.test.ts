import { expect, test } from 'bun:test';
import { applyChange, changeProblem } from '../src/lib/changes';
import { newPassword } from '../src/lib/id';
import { resolveViewer } from '../src/lib/rules';
import { seed } from '../src/lib/seed';
import { accountsCsv, parseCsv, parseStudents, suggestMoves } from '../src/lib/students';

test('CSV: titik koma, tab, kutip, dan BOM', () => {
  expect(parseCsv('\uFEFFnama;kelas\r\n"Lestari; Rani";7A\r\n\r\n')).toEqual([
    ['nama', 'kelas'],
    ['Lestari; Rani', '7A'],
  ]);
  expect(parseCsv('a\tb')).toEqual([['a', 'b']]);
  expect(parseCsv('"kata ""kutip""",x')).toEqual([['kata "kutip"', 'x']]);
});

test('nama akun dibuat otomatis dan tidak bentrok', () => {
  const { students, errors } = parseStudents(
    'Kelas,Nama,Nama akun\n7a,Rani Lestari,\n7B,Rani Lestari,\n7B,Bimo,rani.lestari2',
    seed,
  );
  expect(errors).toEqual([]);
  expect(students.map((s) => s.username)).toEqual([
    'rani.lestari',
    'rani.lestari3',
    'rani.lestari2',
  ]);
  const admin = resolveViewer(seed, 'admin');
  expect(changeProblem(seed, admin, { type: 'imporSiswa', students })).toBeNull();
});

test('baris bermasalah dilaporkan dengan nomornya', () => {
  const taken = seed.users[0]?.username;
  const { students, errors } = parseStudents(`,7A\nRani,99Z\nBimo,7A,${taken}\nSari,7A`, seed);
  expect(students.map((s) => s.name)).toEqual(['Sari']);
  expect(errors.map((e) => e.split(':')[0])).toEqual(['Baris 1', 'Baris 2', 'Baris 3']);
});

test('rumus spreadsheet di nama tidak dijalankan', () => {
  const student = { id: '1', name: '=1+1', username: 'x', classId: '', password: 'abc' };
  expect(accountsCsv([student], [])).toContain(`"'=1+1"`);
});

test('usulan kenaikan kelas dan penerapannya', () => {
  const moves = suggestMoves(seed.classes);
  expect(moves['kelas-7a']).toBe('kelas-8a');
  expect(moves['kelas-11-ipa']).toBe('kelas-12-ipa');
  expect(moves['kelas-12-ips']).toBe('lulus');
  const next = applyChange(seed, { type: 'naikKelas', moves: { 'kelas-7a': 'kelas-8a' } });
  expect(next.users.some((u) => u.classId === 'kelas-7a')).toBe(false);
});

test('kata sandi buatan cukup panjang dan tidak berulang', () => {
  const made = new Set(Array.from({ length: 200 }, () => newPassword()));
  expect(made.size).toBe(200);
  expect([...made].every((p) => /^[a-hjkmnp-z2-9]{10}$/.test(p))).toBe(true);
});
