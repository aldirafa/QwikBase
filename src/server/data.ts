import { type Change, changeProblem, GRADUATED } from '../lib/changes';
import { newId } from '../lib/id';
import { canView, materialText, normalize } from '../lib/rules';
import type {
  Block,
  BlockType,
  Database,
  Material,
  School,
  SchoolClass,
  Subject,
  User,
  Viewer,
} from '../lib/types';
import { hashPassword } from './auth';
import type { Queryable, Sql } from './db';

interface MaterialRow {
  id: string;
  title: string;
  summary: string;
  grade: Material['grade'];
  subject_id: string;
  teacher_id: string;
  visibility: Material['visibility'];
  status: Material['status'];
  updated_at: Date;
  class_ids: string[];
}

const toMaterial = (row: MaterialRow, blocks: Block[]): Material => ({
  id: row.id,
  title: row.title,
  summary: row.summary,
  grade: row.grade,
  subjectId: row.subject_id,
  teacherId: row.teacher_id,
  visibility: row.visibility,
  classIds: row.class_ids,
  status: row.status,
  updatedAt: row.updated_at.toISOString(),
  blocks,
});

const materialColumns = (sql: Queryable) => sql`
  m.id, m.title, m.summary, m.grade, m.subject_id, m.teacher_id, m.visibility, m.status,
  m.updated_at, array(
    select c.class_id from qwikbase.material_classes c where c.material_id = m.id
  ) as class_ids`;

/** Daftar materi hanya butuh jenis bagiannya untuk ikon, bukan isinya. */
function outline(type: BlockType): Block {
  switch (type) {
    case 'teks':
      return { id: type, type, markdown: '' };
    case 'gambar':
      return { id: type, type, src: '', alt: '', caption: '' };
    case 'youtube':
      return { id: type, type, url: '', title: '' };
    case 'tautan':
      return { id: type, type, url: '', title: '', description: '' };
  }
}

/** Seluruh data tanpa isi materi. Jangan dikirim ke browser sebelum lewat visibleTo. */
export async function loadDatabase(sql: Queryable): Promise<Database> {
  const [school, classes, subjects, users, materials] = await Promise.all([
    sql<School[]>`select name, tagline, address from qwikbase.school`,
    sql<SchoolClass[]>`select id, name, grade from qwikbase.classes order by grade, name`,
    sql<Subject[]>`select id, name, color from qwikbase.subjects order by name`,
    sql<(Omit<User, 'classId'> & { class_id: string | null })[]>`
      select id, name, username, role, class_id, active from qwikbase.users order by name`,
    sql<(MaterialRow & { types: BlockType[] })[]>`
      select ${materialColumns(sql)}, array(
        select distinct b->>'type' from jsonb_array_elements(m.blocks) b
      ) as types
      from qwikbase.materials m order by m.updated_at desc`,
  ]);
  return {
    school: school[0] ?? { name: 'QwikBase', tagline: '', address: '' },
    classes: [...classes],
    subjects: [...subjects],
    users: users.map(({ class_id, ...user }) => ({
      ...user,
      ...(class_id ? { classId: class_id } : {}),
    })),
    materials: materials.map((row) => toMaterial(row, row.types.map(outline))),
  };
}

/** Potongan data yang boleh diketahui pengguna ini. */
export function visibleTo(db: Database, viewer: Viewer): Database {
  if (viewer.role === 'admin') return db;
  const materials = db.materials.filter((m) => canView(m, viewer));
  const authors = new Set(materials.map((m) => m.teacherId));
  return {
    ...db,
    classes: viewer.role === 'pengunjung' ? [] : db.classes,
    // Dari orang lain hanya nama guru yang perlu diketahui.
    users: db.users
      .filter((u) => authors.has(u.id))
      .map(({ id, name, role, active }) => ({ id, name, username: '', role, active })),
    materials,
  };
}

export async function readMaterial(sql: Sql, viewer: Viewer, id: string): Promise<Material | null> {
  const [row] = await sql<(MaterialRow & { blocks: Block[] })[]>`
    select ${materialColumns(sql)}, m.blocks from qwikbase.materials m where m.id = ${id}`;
  if (!row) return null;
  const material = toMaterial(row, row.blocks);
  return canView(material, viewer) ? material : null;
}

/** Id materi yang memuat semua kata, termasuk di dalam isinya. */
export async function searchMaterials(sql: Sql, viewer: Viewer, query: string): Promise<string[]> {
  const words = normalize(query.slice(0, 200)).split(/\s+/).filter(Boolean).slice(0, 10);
  if (words.length === 0) return [];
  const rows = await sql<MaterialRow[]>`
    select ${materialColumns(sql)}
    from qwikbase.materials m
    join qwikbase.subjects s on s.id = m.subject_id
    join qwikbase.users u on u.id = m.teacher_id
    where m.status = 'terbit' and (
      select bool_and(
        position(word in m.search_text || ' ' || lower(s.name) || ' ' || lower(u.name)) > 0
      ) from unnest(${words}::text[]) word
    )`;
  return rows.filter((row) => canView(toMaterial(row, []), viewer)).map((row) => row.id);
}

/** Menyimpan perubahan. Mengembalikan alasan penolakan, atau null kalau berhasil. */
export async function runChange(sql: Sql, viewer: Viewer, change: Change): Promise<string | null> {
  // Hash sengaja lambat, jadi dihitung sebelum transaksi. Hanya admin yang boleh memicunya.
  const hashes = new Map<string, string>();
  if (viewer.role === 'admin') {
    const passwords =
      change.type === 'imporSiswa'
        ? change.students.map((s) => [s.id, s.password] as const)
        : change.type === 'simpanPengguna' && change.password !== undefined
          ? [[change.user.id, change.password] as const]
          : [];
    await Promise.all(
      passwords.map(async ([id, password]) => hashes.set(id, await hashPassword(password))),
    );
  }
  return sql.begin(async (tx) => {
    // Perubahan dikerjakan bergiliran, jadi pemeriksaan di bawah tidak bisa disalip.
    await tx`select pg_advisory_xact_lock(hashtext('qwikbase'))`;
    const problem = changeProblem(await loadDatabase(tx), viewer, change);
    if (problem) return problem;
    await write(tx, viewer, change, hashes);
    return null;
  });
}

async function write(
  sql: Queryable,
  viewer: Viewer,
  change: Change,
  hashes: Map<string, string>,
): Promise<void> {
  switch (change.type) {
    case 'simpanMateri':
      return writeMaterial(sql, viewer, change.material);
    case 'hapusMateri':
      await sql`delete from qwikbase.materials where id = ${change.id}`;
      return;
    case 'simpanPengguna': {
      const { user } = change;
      const classId = user.role === 'siswa' ? (user.classId ?? null) : null;
      const hash = hashes.get(user.id);
      if (hash) {
        await sql`
          insert into qwikbase.users (id, name, username, role, class_id, active, password_hash)
          values (${user.id}, ${user.name}, ${user.username}, ${user.role}, ${classId},
                  ${user.active}, ${hash})
          on conflict (id) do update
          set password_hash = excluded.password_hash, must_change_password = true`;
        await sql`delete from qwikbase.sessions where user_id = ${user.id}`;
      }
      await sql`
        update qwikbase.users
        set name = ${user.name}, username = ${user.username}, role = ${user.role},
            class_id = ${classId}, active = ${user.active}
        where id = ${user.id}`;
      if (!user.active) await sql`delete from qwikbase.sessions where user_id = ${user.id}`;
      return;
    }
    case 'hapusPengguna':
      await sql`delete from qwikbase.users where id = ${change.id}`;
      return;
    case 'imporSiswa':
      await sql`insert into qwikbase.users ${sql(
        change.students.map((s) => ({
          id: s.id,
          name: s.name,
          username: s.username,
          role: 'siswa',
          class_id: s.classId,
          password_hash: hashes.get(s.id) ?? '',
        })),
      )}`;
      return;
    case 'simpanKelas': {
      const { id, name, grade } = change.item;
      await sql`
        insert into qwikbase.classes (id, name, grade) values (${id}, ${name}, ${grade})
        on conflict (id) do update set name = excluded.name, grade = excluded.grade`;
      return;
    }
    case 'hapusKelas':
      await sql`delete from qwikbase.classes where id = ${change.id}`;
      return;
    case 'naikKelas':
      // Satu pernyataan: siswa 7A yang naik ke 8A tidak ikut terbawa naik ke 9A.
      await sql`
        update qwikbase.users u
        set class_id = nullif(m.target, ${GRADUATED}), active = u.active and m.target <> ${GRADUATED}
        from unnest(${Object.keys(change.moves)}::text[], ${Object.values(change.moves)}::text[])
          as m(source, target)
        where u.class_id = m.source`;
      return;
    case 'simpanMapel': {
      const { id, name, color } = change.item;
      await sql`
        insert into qwikbase.subjects (id, name, color) values (${id}, ${name}, ${color})
        on conflict (id) do update set name = excluded.name, color = excluded.color`;
      return;
    }
    case 'hapusMapel':
      await sql`delete from qwikbase.subjects where id = ${change.id}`;
      return;
    case 'simpanSekolah': {
      const { name, tagline, address } = change.school;
      await sql`
        insert into qwikbase.school (name, tagline, address) values (${name}, ${tagline}, ${address})
        on conflict (id) do update
        set name = excluded.name, tagline = excluded.tagline, address = excluded.address`;
      return;
    }
  }
}

const IMAGE_PATH = /^\/gambar\/([\w-]+)$/;

async function writeMaterial(sql: Queryable, viewer: Viewer, material: Material): Promise<void> {
  const row = {
    title: material.title,
    summary: material.summary,
    grade: material.grade,
    subject_id: material.subjectId,
    visibility: material.visibility,
    status: material.status,
    blocks: sql.json(material.blocks as unknown as Parameters<Sql['json']>[0]),
    search_text: materialText(material),
    updated_at: new Date(),
  };
  await sql`
    insert into qwikbase.materials ${sql({ ...row, id: material.id, teacher_id: material.teacherId })}
    on conflict (id) do update set ${sql(row)}`;

  await sql`delete from qwikbase.material_classes where material_id = ${material.id}`;
  const classIds = material.visibility === 'kelas' ? [...new Set(material.classIds)] : [];
  if (classIds.length > 0) {
    await sql`insert into qwikbase.material_classes ${sql(
      classIds.map((class_id) => ({ material_id: material.id, class_id })),
    )}`;
  }

  const images = material.blocks.flatMap((b) =>
    b.type === 'gambar' ? (IMAGE_PATH.exec(b.src)?.[1] ?? []) : [],
  );
  await sql`
    update qwikbase.images set material_id = ${material.id}
    where id = any(${images}::text[]) and material_id is null
      and owner_id = ${viewer.user?.id ?? ''}`;
  await sql`
    delete from qwikbase.images
    where material_id = ${material.id} and not (id = any(${images}::text[]))`;
}

export const IMAGE_MAX_BYTES = 3 * 1024 * 1024;

/** Jenis gambar dari isinya, bukan dari nama atau label kiriman browser. SVG tidak diterima. */
function imageType(data: Buffer): string | null {
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png';
  if (data.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'image/jpeg';
  const isWebp =
    data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP';
  return isWebp ? 'image/webp' : null;
}

/** Mengembalikan id gambar, atau null kalau ditolak. */
export async function saveImage(sql: Sql, viewer: Viewer, data: Buffer): Promise<string | null> {
  const type = imageType(data);
  if (viewer.role !== 'guru' && viewer.role !== 'admin') return null;
  if (!type || data.length > IMAGE_MAX_BYTES || !viewer.user) return null;
  // Unggahan yang materinya tidak jadi disimpan.
  await sql`
    delete from qwikbase.images where material_id is null and created_at < now() - interval '2 days'`;
  const id = newId() + newId();
  await sql`
    insert into qwikbase.images (id, owner_id, type, data)
    values (${id}, ${viewer.user.id}, ${type}, ${data})`;
  return id;
}

/** Gambar mengikuti hak akses materinya. Yang belum terpasang hanya untuk pengunggahnya. */
export async function readImage(
  sql: Sql,
  viewer: Viewer,
  id: string,
): Promise<{ type: string; data: Buffer } | null> {
  const [image] = await sql<{ material_id: string | null; owner_id: string | null }[]>`
    select material_id, owner_id from qwikbase.images where id = ${id}`;
  if (!image) return null;
  const allowed = image.material_id
    ? await readMaterial(sql, viewer, image.material_id)
    : image.owner_id !== null && image.owner_id === viewer.user?.id;
  if (!allowed) return null;
  const [file] = await sql<{ type: string; data: Buffer }[]>`
    select type, data from qwikbase.images where id = ${id}`;
  return file ?? null;
}
