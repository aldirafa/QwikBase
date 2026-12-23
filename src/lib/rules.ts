import { imageSource, safeUrl, youtubeId } from './media';
import type { Block, Database, Material, User, Viewer, ViewerRole } from './types';

export function resolveViewer(db: Database, role: ViewerRole): Viewer {
  const user = db.users.find((u) => u.role === role && u.active) ?? null;
  return user ? { role, user } : { role: 'pengunjung', user: null };
}

export function canView(material: Material, viewer: Viewer): boolean {
  if (viewer.role === 'admin') return true;
  if (viewer.role === 'guru' && material.teacherId === viewer.user?.id) return true;
  if (material.status === 'draf') return false;
  if (material.visibility === 'publik' || viewer.role === 'guru') return true;
  if (viewer.role !== 'siswa') return false;
  if (material.visibility === 'siswa') return true;
  return !!viewer.user?.classId && material.classIds.includes(viewer.user.classId);
}

export function canEdit(material: Material, viewer: Viewer): boolean {
  return (
    viewer.role === 'admin' || (viewer.role === 'guru' && material.teacherId === viewer.user?.id)
  );
}

export interface Filters {
  query: string;
  grade: string;
  subjectId: string;
  teacherId: string;
}

export const normalize = (value: string) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Teks materi yang bisa dicari, sudah dinormalkan. */
export const materialText = (material: Material): string =>
  normalize(
    [
      material.title,
      material.summary,
      ...material.blocks.flatMap((b) =>
        b.type === 'teks' ? [b.markdown] : b.type === 'gambar' ? [b.caption, b.alt] : [b.title],
      ),
    ].join(' '),
  );

const searchText = (material: Material, db: Database): string =>
  [
    materialText(material),
    normalize(db.subjects.find((s) => s.id === material.subjectId)?.name ?? ''),
    normalize(db.users.find((u) => u.id === material.teacherId)?.name ?? ''),
  ].join(' ');

/** Materi terbit yang belum bisa dilihat pengunjung karena belum masuk. */
export const countHidden = (db: Database, viewer: Viewer) =>
  viewer.role === 'pengunjung'
    ? db.materials.filter((m) => m.status === 'terbit' && m.visibility !== 'publik').length
    : 0;

/**
 * Materi terbit yang boleh dilihat, sesuai filter, terbaru lebih dulu.
 * foundIds: hasil pencarian isi dari server, karena versi produksi tidak mengirim isi ke daftar.
 */
export function findMaterials(
  db: Database,
  viewer: Viewer,
  filters: Filters,
  foundIds: string[] = [],
): Material[] {
  const words = normalize(filters.query).split(/\s+/).filter(Boolean);
  return db.materials
    .filter(
      (m) =>
        m.status === 'terbit' &&
        canView(m, viewer) &&
        (!filters.grade || String(m.grade) === filters.grade) &&
        (!filters.subjectId || m.subjectId === filters.subjectId) &&
        (!filters.teacherId || m.teacherId === filters.teacherId),
    )
    .filter((m) => {
      if (words.length === 0 || foundIds.includes(m.id)) return true;
      const text = searchText(m, db);
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export type BlockProblem =
  'teksKosong' | 'gambarKosong' | 'altKosong' | 'youtubeSalah' | 'tautanSalah' | 'judulTautan';

export function blockProblem(block: Block): BlockProblem | null {
  switch (block.type) {
    case 'teks':
      return block.markdown.trim() ? null : 'teksKosong';
    case 'gambar':
      if (imageSource(block.src).kind === 'invalid') return 'gambarKosong';
      return block.alt.trim() ? null : 'altKosong';
    case 'youtube':
      return youtubeId(block.url) ? null : 'youtubeSalah';
    case 'tautan':
      if (!safeUrl(block.url)) return 'tautanSalah';
      return block.title.trim() ? null : 'judulTautan';
  }
}

export type MaterialProblem = 'judul' | 'isi' | 'blok' | 'kelas';

/** Draf cukup punya judul. Materi terbit harus lengkap. */
export function materialProblems(material: Material): MaterialProblem[] {
  const problems: MaterialProblem[] = [];
  if (!material.title.trim()) problems.push('judul');
  if (material.status === 'draf') return problems;
  if (material.blocks.length === 0) problems.push('isi');
  if (material.blocks.some(blockProblem)) problems.push('blok');
  if (material.visibility === 'kelas' && material.classIds.length === 0) problems.push('kelas');
  return problems;
}

export const materialsOfUser = (db: Database, user: User) =>
  db.materials.filter((m) => m.teacherId === user.id).length;
export const materialsOfSubject = (db: Database, subjectId: string) =>
  db.materials.filter((m) => m.subjectId === subjectId).length;
export const studentsOfClass = (db: Database, classId: string) =>
  db.users.filter((u) => u.classId === classId).length;
export const materialsOfClass = (db: Database, classId: string) =>
  db.materials.filter((m) => m.classIds.includes(classId)).length;
