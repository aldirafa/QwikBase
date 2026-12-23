import { GRADUATED, type NewStudent } from './changes';
import { newId, newPassword } from './id';
import { t } from './teks';
import type { Database, SchoolClass } from './types';

/** CSV dengan koma, titik koma (Excel Indonesia), atau tab (salin dari spreadsheet). */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? '';
  const separator = ['\t', ';', ','].find((s) => firstLine.includes(s)) ?? ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const endRow = () => {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
    row = [];
    cell = '';
  };
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && !cell.trim()) {
      quoted = true;
      cell = '';
    } else if (char === separator) {
      row.push(cell.trim());
      cell = '';
    } else if (char === '\n') endRow();
    else if (char !== '\r') cell += char;
  }
  endRow();
  return rows;
}

function suggestUsername(name: string, taken: Set<string>): string {
  const words = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const base = (words.slice(0, 2).join('.') || 'siswa').slice(0, 34).padEnd(2, 'x');
  let username = base;
  for (let n = 2; taken.has(username); n++) username = `${base}${n}`;
  return username;
}

/** Kolom: nama, kelas, dan nama akun (boleh kosong). Baris judul boleh ada. */
export function parseStudents(
  text: string,
  db: Database,
): { students: NewStudent[]; errors: string[] } {
  const rows = parseCsv(text);
  const header = rows[0]?.map((cell) => cell.toLowerCase()) ?? [];
  const hasHeader = header.includes('nama') && header.includes('kelas');
  const column = (name: string, fallback: number) => (hasHeader ? header.indexOf(name) : fallback);
  const [nameAt, classAt, usernameAt] = [
    column('nama', 0),
    column('kelas', 1),
    column('nama akun', 2),
  ];
  const classes = new Map(db.classes.map((c) => [c.name.toLowerCase(), c.id]));
  const taken = new Set(db.users.map((u) => u.username));
  const body = rows.slice(hasHeader ? 1 : 0);
  // Nama akun yang ditulis di berkas didahulukan sebelum membuat yang otomatis.
  const written = new Set(body.map((row) => (row[usernameAt] ?? '').toLowerCase()));
  const students: NewStudent[] = [];
  const errors: string[] = [];

  for (const [index, row] of body.entries()) {
    const line = index + (hasHeader ? 2 : 1);
    const name = row[nameAt] ?? '';
    const className = row[classAt] ?? '';
    const classId = classes.get(className.toLowerCase());
    const given = (row[usernameAt] ?? '').toLowerCase();
    if (!name) {
      errors.push(t.importer.noName(line));
      continue;
    }
    if (!classId) {
      errors.push(t.importer.noClass(line, className));
      continue;
    }
    if (given && taken.has(given)) {
      errors.push(t.importer.taken(line, given));
      continue;
    }
    const username = given || suggestUsername(name, new Set([...taken, ...written]));
    taken.add(username);
    students.push({
      id: newId(),
      name: name.slice(0, 80),
      username,
      classId,
      password: newPassword(),
    });
  }
  return { students, errors };
}

/** Awalan = + - @ dinetralkan supaya tidak dijalankan sebagai rumus di spreadsheet. */
const csvCell = (value: string) =>
  `"${(/^[=+\-@\t]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export function accountsCsv(students: NewStudent[], classes: SchoolClass[]): string {
  const rows = students.map((s) => [
    s.name,
    classes.find((c) => c.id === s.classId)?.name ?? '',
    s.username,
    s.password,
  ]);
  const lines = [t.importer.columns, ...rows].map((row) => row.map(csvCell).join(','));
  // BOM membuat Excel membaca huruf beraksen dengan benar.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/** Usulan kenaikan: 7A ke 8A, kelas 12 lulus. Kelas tanpa pasangan dibiarkan kosong. */
export function suggestMoves(classes: SchoolClass[]): Record<string, string> {
  const suffix = (c: SchoolClass) => c.name.replace(String(c.grade), '').trim().toLowerCase();
  return Object.fromEntries(
    classes.map((c) => [
      c.id,
      c.grade === 12
        ? GRADUATED
        : (classes.find((next) => next.grade === c.grade + 1 && suffix(next) === suffix(c))?.id ??
          ''),
    ]),
  );
}
