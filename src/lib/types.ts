export type Role = 'guru' | 'siswa' | 'admin';
export type ViewerRole = Role | 'pengunjung';
export type Visibility = 'publik' | 'siswa' | 'kelas';
export type MaterialStatus = 'draf' | 'terbit';

export const GRADES = [7, 8, 9, 10, 11, 12] as const;
export type Grade = (typeof GRADES)[number];

export interface School {
  name: string;
  tagline: string;
  address: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: Grade;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
  /** Hanya untuk siswa. */
  classId?: string;
  active: boolean;
}

export type Block =
  | { id: string; type: 'teks'; markdown: string }
  | { id: string; type: 'gambar'; src: string; alt: string; caption: string }
  | { id: string; type: 'youtube'; url: string; title: string }
  | { id: string; type: 'tautan'; url: string; title: string; description: string };

export type BlockType = Block['type'];

export interface Material {
  id: string;
  title: string;
  summary: string;
  grade: Grade;
  subjectId: string;
  teacherId: string;
  visibility: Visibility;
  /** Dipakai saat visibility = 'kelas'. */
  classIds: string[];
  status: MaterialStatus;
  updatedAt: string;
  blocks: Block[];
}

export interface Database {
  school: School;
  classes: SchoolClass[];
  subjects: Subject[];
  users: User[];
  materials: Material[];
}

export interface Viewer {
  role: ViewerRole;
  user: User | null;
}
