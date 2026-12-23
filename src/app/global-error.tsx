'use client';

import './globals.css';
import { t } from '@/lib/teks';

/** Muncul kalau kerangka halaman gagal dimuat, biasanya karena database tidak terjangkau. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="id">
      <body>
        <title>{t.failure.title}</title>
        <main className="mx-auto max-w-xl px-4 py-20">
          <h1 className="text-3xl font-bold">{t.failure.title}</h1>
          <p className="mt-3 text-lg text-pudar">{t.failure.body}</p>
          <button type="button" className="btn btn-primary mt-6" onClick={() => retry()}>
            {t.failure.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
