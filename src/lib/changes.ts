import {
  canEdit,
  materialProblems,
  materialsOfClass,
  materialsOfSubject,
  materialsOfUser,
  studentsOfClass,
} from './rules';
import { t } from './teks';
import type { Database, Material, School, SchoolClass, Subject, User, Viewer } from './types';

export interface NewStudent {
  id: string;
  name: string;
  username: string;
  classId: string;
  password: string;
}

/** Tujuan khusus di kenaikan kelas: akun siswa dinonaktifkan. */
export const GRADUATED = 'lulus';

/** Semua perubahan data yang mungkin, dipakai pratinjau dan server. */
export type Change =
  | { type: 'simpanMateri'; material: Material }
  | { type: 'hapusMateri'; id: string }
  | { type: 'simpanPengguna'; user: User; password?: string }
  | { type: 'hapusPengguna'; id: string }
  | { type: 'imporSiswa'; students: NewStudent[] }
  | { type: 'simpanKelas'; item: SchoolClass }
  | { type: 'hapusKelas'; id: string }
  | { type: 'naikKelas'; moves: Record<string, string> }
  | { type: 'simpanMapel'; item: Subject }
  | { type: 'hapusMapel'; id: string }
  | { type: 'simpanSekolah'; school: School };

const find = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id);
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const nameTaken = (list: { id: string; name: string }[], item: { id: string; name: string }) =>
  list.some((x) => x.id !== item.id && sameName(x.name, item.name));

export const PASSWORD_MIN = 8;
const USERNAME = /^[a-z0-9._@-]{2,40}$/;

function userProblem(db: Database, user: User): string | null {
  if (!user.name.trim()) return t.admin.nameEmpty;
  if (!USERNAME.test(user.username)) return t.admin.usernameInvalid;
  if (db.users.some((u) => u.id !== user.id && u.username === user.username)) {
    return t.admin.usernameTaken;
  }
  if (user.role === 'siswa' && user.active && !user.classId) return t.admin.classMissing;
  if (user.classId && !find(db.classes, user.classId)) return t.admin.classMissing;
  return null;
}

function materialProblem(db: Database, viewer: Viewer, material: Material): string | null {
  const before = find(db.materials, material.id);
  const allowed = before
    ? canEdit(before, viewer) && material.teacherId === before.teacherId
    : viewer.role === 'guru' && material.teacherId === viewer.user?.id;
  if (!allowed) return t.common.forbidden;
  if (!find(db.subjects, material.subjectId)) return t.editor.problem.mapel;
  if (material.classIds.some((id) => find(db.classes, id)?.grade !== material.grade)) {
    return t.editor.problem.kelas;
  }
  const [problem] = materialProblems(material);
  return problem ? t.editor.problem[problem] : null;
}

/** Alasan perubahan ditolak, atau null kalau boleh. Hak akses juga diperiksa di sini. */
export function changeProblem(db: Database, viewer: Viewer, change: Change): string | null {
  if (change.type === 'simpanMateri') return materialProblem(db, viewer, change.material);
  if (change.type === 'hapusMateri') {
    const material = find(db.materials, change.id);
    return material && canEdit(material, viewer) ? null : t.common.forbidden;
  }
  if (viewer.role !== 'admin') return t.common.forbidden;

  const otherAdmin = (id: string) =>
    db.users.some((u) => u.role === 'admin' && u.active && u.id !== id);

  switch (change.type) {
    case 'simpanPengguna': {
      const { user, password } = change;
      const before = find(db.users, user.id);
      if (password !== undefined || !before) {
        if ((password ?? '').length < PASSWORD_MIN) return t.account.tooShort;
      }
      if (before && before.role !== user.role && materialsOfUser(db, before) > 0) {
        return t.admin.roleHasMaterials;
      }
      if (before?.role === 'admin' && !(user.role === 'admin' && user.active)) {
        if (!otherAdmin(user.id)) return t.admin.lastAdmin;
      }
      return userProblem(db, user);
    }
    case 'hapusPengguna': {
      const user = find(db.users, change.id);
      if (!user) return null;
      const materials = materialsOfUser(db, user);
      if (materials > 0) return t.admin.userHasMaterials(materials);
      return user.role === 'admin' && !otherAdmin(user.id) ? t.admin.lastAdmin : null;
    }
    case 'imporSiswa': {
      const names = new Set(change.students.map((s) => s.username));
      if (names.size !== change.students.length) return t.admin.usernameTaken;
      for (const { password, ...student } of change.students) {
        if (find(db.users, student.id)) return t.admin.usernameTaken;
        if (password.length < PASSWORD_MIN) return t.account.tooShort;
        const problem = userProblem(db, { ...student, role: 'siswa', active: true });
        if (problem) return `${student.name}: ${problem}`;
      }
      return null;
    }
    case 'simpanKelas': {
      const { item } = change;
      if (!item.name.trim()) return t.admin.nameEmpty;
      if (nameTaken(db.classes, item)) return t.admin.nameTaken;
      const before = find(db.classes, item.id);
      return before && before.grade !== item.grade && materialsOfClass(db, item.id) > 0
        ? t.admin.classGradeInUse
        : null;
    }
    case 'hapusKelas':
      return studentsOfClass(db, change.id) + materialsOfClass(db, change.id) > 0
        ? t.admin.classInUse
        : null;
    case 'naikKelas': {
      const known = Object.entries(change.moves).every(
        ([from, to]) => find(db.classes, from) && (to === GRADUATED || find(db.classes, to)),
      );
      return known ? null : t.admin.classMissing;
    }
    case 'simpanMapel':
      if (!change.item.name.trim()) return t.admin.nameEmpty;
      return nameTaken(db.subjects, change.item) ? t.admin.nameTaken : null;
    case 'hapusMapel': {
      const used = materialsOfSubject(db, change.id);
      return used > 0 ? t.admin.subjectInUse(used) : null;
    }
    case 'simpanSekolah':
      return change.school.name.trim() ? null : t.admin.nameEmpty;
  }
}

const upsert = <T extends { id: string }>(list: T[], item: T): T[] =>
  find(list, item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
const without = <T extends { id: string }>(list: T[], id: string) =>
  list.filter((x) => x.id !== id);

/** Menerapkan perubahan ke data pratinjau. Versi server ada di server/data.ts. */
export function applyChange(db: Database, change: Change): Database {
  switch (change.type) {
    case 'simpanMateri':
      return { ...db, materials: upsert(db.materials, change.material) };
    case 'hapusMateri':
      return { ...db, materials: without(db.materials, change.id) };
    case 'simpanPengguna':
      return { ...db, users: upsert(db.users, change.user) };
    case 'hapusPengguna':
      return { ...db, users: without(db.users, change.id) };
    case 'imporSiswa':
      return {
        ...db,
        users: [
          ...db.users,
          ...change.students.map(
            ({ password: _, ...s }): User => ({ ...s, role: 'siswa', active: true }),
          ),
        ],
      };
    case 'simpanKelas':
      return { ...db, classes: upsert(db.classes, change.item) };
    case 'hapusKelas':
      return { ...db, classes: without(db.classes, change.id) };
    case 'naikKelas':
      return {
        ...db,
        users: db.users.map((user) => {
          const to = user.classId && change.moves[user.classId];
          if (!to) return user;
          const { classId: _, ...rest } = user;
          return to === GRADUATED ? { ...rest, active: false } : { ...rest, classId: to };
        }),
      };
    case 'simpanMapel':
      return { ...db, subjects: upsert(db.subjects, change.item) };
    case 'hapusMapel':
      return { ...db, subjects: without(db.subjects, change.id) };
    case 'simpanSekolah':
      return { ...db, school: change.school };
  }
}
