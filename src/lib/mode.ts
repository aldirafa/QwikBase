/**
 * True kalau aplikasi dibuild dengan DATABASE_URL: login dan data dari Postgres.
 * False berarti pratinjau: data contoh di browser. Diisi oleh next.config.ts.
 */
export const LIVE = process.env.NEXT_PUBLIC_LIVE === '1';
