# Pengembangan

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `bun run dev` | Menjalankan versi pengembangan |
| `bun run build` | Membuat versi produksi |
| `bun test` | Menjalankan tes |
| `bun run typecheck` | Memeriksa tipe |
| `bun run lint` | Memeriksa gaya kode |
| `bun run format` | Merapikan kode |

Tes server butuh Postgres dan dilewati kalau `TEST_DATABASE_URL` kosong. **Tes ini menghapus isi database**, jadi pakai database khusus yang namanya memuat kata `test`.

```bash
TEST_DATABASE_URL=postgres://postgres@localhost/qwikbase_test bun test
```

GitHub Actions menjalankan lint, tipe, tes, dan build di setiap pull request.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/app` | Halaman |
| `src/components` | Antarmuka |
| `src/lib/rules.ts` | Aturan akses, pencarian, dan validasi |
| `src/lib/media.ts` | Pengenalan tautan YouTube, Drive, dan OneDrive |
| `src/lib/changes.ts` | Semua perubahan data dan syaratnya, dipakai pratinjau dan server |
| `src/lib/store.ts` | Pintu data untuk komponen: browser di pratinjau, server di versi sekolah |
| `src/server` | Login, sesi, dan akses Postgres |
| `db/migrations` | Perubahan tabel. Tambahkan berkas baru, jangan ubah yang sudah dirilis |
| `src/lib/motion.ts` | Gerakan daftar |
| `src/lib/teks.ts` | Semua teks antarmuka |
| `src/lib/seed` | Data contoh |

## Aturan keamanan

- Semua fungsi di `src/server/actions.ts` bisa dipanggil dari internet. Periksa sesi dan bentuk datanya di setiap fungsi.
- Hak akses hanya ditulis di `src/lib/rules.ts` dan `src/lib/changes.ts`. Jangan membuat salinannya di tempat lain.
- Data ke browser harus lewat `visibleTo`, supaya materi terbatas dan akun orang lain tidak ikut terkirim.

## Prinsip animasi

Gerakan harus menjelaskan perubahan: item bergeser ke urutan barunya, penanda pindah ke pilihan baru, status dicap setelah tersimpan. Hindari gerakan yang berulang sendiri. Semua animasi harus mati kalau pengguna memilih *reduced motion* di perangkatnya.

## Mengubah wiki

Jangan mengedit lewat tab Wiki, karena akan tertimpa. Ubah berkas di `docs/wiki`. Setelah masuk ke `main`, GitHub Actions menyalinnya ke wiki.

## Berkontribusi

1. Buka issue dulu untuk perubahan besar.
2. Buat branch dan jalankan semua pemeriksaan di atas.
3. Buka pull request yang menjelaskan masalah dan solusinya.

Jangan memakai data siswa sungguhan di issue, tes, atau data contoh.
