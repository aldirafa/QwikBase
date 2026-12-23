import postgres, { type ISql, type Sql } from 'postgres';

export type { Sql };
/** Koneksi biasa atau transaksi. */
export type Queryable = ISql;

export const connect = (url: string): Sql =>
  // prepare: false supaya cocok dengan pooler mode transaksi, misalnya di Neon dan Supabase.
  postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10, onnotice: false });

const shared = globalThis as unknown as { qwikbaseSql?: Sql };

/** Satu pool per proses. Saat dev, modul dimuat ulang tetapi pool-nya tetap. */
export function getSql(): Sql {
  if (!shared.qwikbaseSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL belum diisi.');
    shared.qwikbaseSql = connect(url);
  }
  return shared.qwikbaseSql;
}
