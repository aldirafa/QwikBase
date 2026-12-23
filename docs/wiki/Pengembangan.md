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

GitHub Actions menjalankan lint, tipe, tes, dan build di setiap pull request.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/app` | Halaman |
| `src/components` | Antarmuka |
| `src/lib/rules.ts` | Aturan akses, pencarian, dan validasi |
| `src/lib/media.ts` | Pengenalan tautan YouTube, Drive, dan OneDrive |
| `src/lib/store.ts` | Penyimpanan pratinjau di browser, nanti diganti Postgres |
| `src/lib/motion.ts` | Gerakan daftar |
| `src/lib/teks.ts` | Semua teks antarmuka |
| `src/lib/seed` | Data contoh |

## Prinsip animasi

Gerakan harus menjelaskan perubahan: item bergeser ke urutan barunya, penanda pindah ke pilihan baru, status dicap setelah tersimpan. Hindari gerakan yang berulang sendiri. Semua animasi harus mati kalau pengguna memilih *reduced motion* di perangkatnya.

## Mengubah wiki

Jangan mengedit lewat tab Wiki, karena akan tertimpa. Ubah berkas di `docs/wiki`. Setelah masuk ke `main`, GitHub Actions menyalinnya ke wiki.

## Berkontribusi

1. Buka issue dulu untuk perubahan besar.
2. Buat branch dan jalankan semua pemeriksaan di atas.
3. Buka pull request yang menjelaskan masalah dan solusinya.

Jangan memakai data siswa sungguhan di issue, tes, atau data contoh.
