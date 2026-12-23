import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Sql } from './db';

const DIRECTORY = join(import.meta.dirname, '../../db/migrations');

/** Menjalankan migrasi yang belum pernah dijalankan. Aman diulang. */
export async function migrate(sql: Sql): Promise<string[]> {
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('qwikbase'))`;
    await tx`create schema if not exists qwikbase`;
    await tx`create table if not exists qwikbase.migrations (name text primary key)`;
    const done = new Set(
      (await tx<{ name: string }[]>`select name from qwikbase.migrations`).map((row) => row.name),
    );
    const files = (await readdir(DIRECTORY)).filter((f) => f.endsWith('.sql') && !done.has(f));
    for (const name of files.sort()) {
      await tx.unsafe(await readFile(join(DIRECTORY, name), 'utf8')).simple();
      await tx`insert into qwikbase.migrations (name) values (${name})`;
    }
    return files;
  });
}
