import type { Database } from '../types';
import { materials } from './materials';
import { classes, subjects, users } from './people';

/** Sekolah, orang, dan materi di sini fiktif, dibuat khusus untuk pratinjau. */
export const seed: Database = {
  school: {
    name: 'Sekolah Bintang Selasar',
    tagline: 'SMP dan SMA',
    address: 'Jl. Contoh No. 25, Kota Selasar',
  },
  classes,
  subjects,
  users,
  materials,
};
