import type { Grade, SchoolClass, Subject, User } from '../types';

export const SUBJECT_COLORS = [
  '#c8372d',
  '#b8541a',
  '#ffc933',
  '#4d7c1f',
  '#0f766e',
  '#1d6fa5',
  '#2340c4',
  '#6b3fa0',
  '#a8326e',
  '#7a4a2b',
];

export const classes: SchoolClass[] = (
  [
    ['7A', 7],
    ['7B', 7],
    ['8A', 8],
    ['8B', 8],
    ['9A', 9],
    ['10A', 10],
    ['10B', 10],
    ['11 IPA', 11],
    ['11 IPS', 11],
    ['12 IPA', 12],
    ['12 IPS', 12],
  ] satisfies [string, Grade][]
).map(([name, grade]) => ({ id: `kelas-${name.toLowerCase().replace(' ', '-')}`, name, grade }));

export const subjects: Subject[] = [
  { id: 'ipa', name: 'IPA', color: '#0f766e' },
  { id: 'matematika', name: 'Matematika', color: '#2340c4' },
  { id: 'indonesia', name: 'Bahasa Indonesia', color: '#c8372d' },
  { id: 'inggris', name: 'Bahasa Inggris', color: '#6b3fa0' },
  { id: 'ips', name: 'IPS', color: '#ffc933' },
  { id: 'ekonomi', name: 'Ekonomi', color: '#b8541a' },
  { id: 'fisika', name: 'Fisika', color: '#1d6fa5' },
  { id: 'kimia', name: 'Kimia', color: '#a8326e' },
  { id: 'sejarah', name: 'Sejarah', color: '#7a4a2b' },
  { id: 'informatika', name: 'Informatika', color: '#4d7c1f' },
];

const student = (name: string, classId: string, active = true): User => {
  const username = name.toLowerCase().split(' ').slice(0, 2).join('.');
  return { id: `siswa-${username}`, name, username, role: 'siswa', classId, active };
};
const teacher = (id: string, name: string, username: string, active = true): User => ({
  id,
  name,
  username,
  role: 'guru',
  active,
});

export const users: User[] = [
  { id: 'admin-1', name: 'Wulan Prameswari', username: 'admin', role: 'admin', active: true },
  teacher('guru-ratna', 'Ratna Kusumawardhani', 'ratna'),
  teacher('guru-bayu', 'Bayu Anggoro', 'bayu'),
  teacher('guru-tiara', 'Tiara Lestari', 'tiara'),
  teacher('guru-dimas', 'Dimas Wicaksana', 'dimas'),
  teacher('guru-yohana', 'Yohana Sitorus', 'yohana'),
  teacher('guru-arif', 'Arif Munandar', 'arif'),
  teacher('guru-galih', 'Galih Permadi', 'galih', false),
  student('Nadia Safitri', 'kelas-8a'),
  student('Raka Aditya', 'kelas-7a'),
  student('Putu Ayu Larasati', 'kelas-7a'),
  student('Fikri Ramadhan', 'kelas-7b'),
  student('Clara Manurung', 'kelas-7b'),
  student('Bagas Saputra', 'kelas-8a'),
  student('Intan Maharani', 'kelas-8b'),
  student('Yosef Tandi', 'kelas-8b'),
  student('Salsabila Putri', 'kelas-9a'),
  student('Kevin Hartono', 'kelas-9a'),
  student('Zahra Amalia', 'kelas-10a'),
  student('Made Surya Dharma', 'kelas-10a'),
  student('Rizky Firmansyah', 'kelas-10b'),
  student('Anindya Paramitha', 'kelas-11-ipa'),
  student('Gilang Nugroho', 'kelas-11-ipa'),
  student('Maria Wenda', 'kelas-11-ips'),
  student('Farhan Hakim', 'kelas-11-ips'),
  student('Dewi Kartikasari', 'kelas-12-ipa'),
  student('Samuel Lumban', 'kelas-12-ips'),
  student('Tegar Prasetyo', 'kelas-12-ips', false),
];
