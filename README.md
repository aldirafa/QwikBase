# QwikBase

Knowledge base sumber terbuka untuk sekolah. Guru membagikan materi, siswa menemukannya lagi, dan admin sekolah bisa mengurusnya sendiri.

Saat ini QwikBase masih berupa **pratinjau**: semua peran bisa dicoba tanpa login, datanya fiktif, dan perubahan hanya tersimpan di browser. Belum siap dipakai dengan data sekolah sungguhan.

## Menjalankan

Butuh [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Buka <http://localhost:3000>, lalu pilih peran di bagian atas halaman.

| Perintah | Kegunaan |
| --- | --- |
| `bun run build` | Membuat versi produksi |
| `bun test` | Menjalankan tes |
| `bun run typecheck` | Memeriksa tipe |
| `bun run lint` | Memeriksa gaya kode |

Kalau kamu memasang versi yang sudah diubah, isi `NEXT_PUBLIC_SOURCE_URL` dengan alamat kode sumbermu. Tautannya tampil di bagian bawah halaman, sesuai kewajiban AGPL.

## Struktur

- `src/app`: halaman
- `src/components`: antarmuka
- `src/lib/rules.ts`: aturan akses, pencarian, dan validasi
- `src/lib/store.ts`: penyimpanan pratinjau, nanti diganti Postgres
- `src/lib/seed`: data contoh
- `src/lib/teks.ts`: semua teks antarmuka

Rencana dan keputusan proyek ada di [docs/PLAN.md](docs/PLAN.md).

## Lisensi

[AGPL-3.0](LICENSE)
