import { z } from 'zod';
import type { Change } from '../lib/changes';
import type { Grade } from '../lib/types';

// Bentuk data dari browser tidak pernah dipercaya. Aturan isinya ada di lib/changes.ts.
const id = z.string().regex(/^[\w-]{1,64}$/);
const line = (max: number) => z.string().trim().max(max);
const url = z.string().trim().max(2048);
const grade = z.union([7, 8, 9, 10, 11, 12].map((n) => z.literal(n as Grade)));
const password = z.string().max(200);

const block = z.discriminatedUnion('type', [
  z.object({ id, type: z.literal('teks'), markdown: z.string().max(100_000) }),
  z.object({ id, type: z.literal('gambar'), src: url, alt: line(500), caption: line(500) }),
  z.object({ id, type: z.literal('youtube'), url, title: line(200) }),
  z.object({
    id,
    type: z.literal('tautan'),
    url,
    title: line(200),
    description: line(500),
  }),
]);

const material = z.object({
  id,
  title: line(120),
  summary: line(200),
  grade,
  subjectId: id,
  teacherId: id,
  visibility: z.enum(['publik', 'siswa', 'kelas']),
  classIds: z.array(id).max(100),
  status: z.enum(['draf', 'terbit']),
  updatedAt: z.string().max(40),
  blocks: z.array(block).max(100),
});

const user = z.object({
  id,
  name: line(80),
  username: line(40).toLowerCase(),
  role: z.enum(['siswa', 'guru', 'admin']),
  classId: id.optional(),
  active: z.boolean(),
});

const student = z.object({
  id,
  name: line(80),
  username: line(40).toLowerCase(),
  classId: id,
  password,
});

export const changeSchema: z.ZodType<Change> = z.discriminatedUnion('type', [
  z.object({ type: z.literal('simpanMateri'), material }),
  z.object({ type: z.literal('hapusMateri'), id }),
  z.object({ type: z.literal('simpanPengguna'), user, password: password.optional() }),
  z.object({ type: z.literal('hapusPengguna'), id }),
  z.object({ type: z.literal('imporSiswa'), students: z.array(student).min(1).max(50) }),
  z.object({ type: z.literal('simpanKelas'), item: z.object({ id, name: line(20), grade }) }),
  z.object({ type: z.literal('hapusKelas'), id }),
  z.object({ type: z.literal('naikKelas'), moves: z.record(id, id) }),
  z.object({
    type: z.literal('simpanMapel'),
    item: z.object({ id, name: line(30), color: z.string().regex(/^#[0-9a-f]{6}$/) }),
  }),
  z.object({ type: z.literal('hapusMapel'), id }),
  z.object({
    type: z.literal('simpanSekolah'),
    school: z.object({ name: line(120), tagline: line(120), address: line(120) }),
  }),
]);
