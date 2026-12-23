# Rencana QwikBase

Dokumen acuan supaya pengerjaan tidak kehilangan arah. Perbarui saat ada keputusan baru atau tahap selesai.

Terakhir diperbarui: 23 Desember 2026

## Tujuan

QwikBase adalah knowledge base sumber terbuka untuk sekolah. Guru membagikan materi, siswa menemukannya dengan mudah, dan admin sekolah bisa mengurusnya sendiri. Pemasukan berasal dari jasa pemasangan dan pelatihan.

## Keputusan

| Topik | Keputusan |
| --- | --- |
| Model | Satu instalasi dan satu database per sekolah. Bukan SaaS multi-sekolah. |
| Lisensi | AGPL-3.0. Tautan kode sumber wajib tampil di aplikasi. |
| Kode antarmuka | Dibuat sendiri. Jangan memakai template berbayar yang lisensinya melarang redistribusi. |
| Akses materi | Guru memilih: publik, semua siswa, atau kelas tertentu. |
| Isi materi | Teks, gambar, video YouTube, dan tautan. |
| Berkas | Gambar diunggah. Dokumen lewat tautan Google Drive atau OneDrive. |
| Gambar dari Drive | Bisa tampil langsung kalau dibagikan ke "siapa saja yang memiliki link". |
| Gambar dari OneDrive | Tampil lewat alamat Sematkan. Tautan berbagi biasa hanya menjadi tautan. |
| Bahasa | Indonesia. Semua teks antarmuka ada di `src/lib/teks.ts` supaya mudah diterjemahkan. |
| Data siswa | Hanya nama, kelas, dan akun, mengingat UU PDP. |
| Database | Postgres standar. Lokasinya dipilih per sekolah: Neon, Supabase, atau server sekolah. |
| Cara masuk | Akun buatan admin. Google Workspace dan Microsoft 365 menyusul per sekolah kalau ada. |
| Gambar unggahan | Disimpan di Postgres supaya satu cadangan sudah lengkap. Pindahkan ke penyimpanan objek kalau ukurannya mulai memberatkan. |
| Alat | Bun, Next.js, TypeScript, Tailwind CSS, Biome. |

## Di luar cakupan

- Absensi: tidak dibuat.
- Kuis, ujian, dan nilai: ditangani QwikTry (`aldirafa/QwikTry`), platform CBT terpisah.

## Tahapan

### 1. Pratinjau

- [x] Rak materi: pencarian, filter mapel, jenjang, dan guru
- [x] Peran pengunjung, siswa, guru, dan admin tanpa login
- [x] Guru: tulis, simpan draf, terbitkan, edit, hapus
- [x] Admin: pengguna, kelas, mapel, materi, identitas sekolah
- [x] Data contoh fiktif
- [x] Tautan gambar OneDrive diuji: tautan berbagi biasa hanya menjadi tombol, sekarang editor memperingatkan guru
- [ ] Coba gambar Google Drive sungguhan
- [x] Animasi yang menjelaskan perubahan, mati saat *reduced motion*
- [x] Deploy ke Vercel: <https://qwikbase.vercel.app>
- [x] Pratinjau disetujui

### 2. Repo publik

- [x] Lisensi AGPL-3.0
- [x] Repo publik
- [x] README dengan hero dan tangkapan layar
- [x] About, website, dan tags GitHub
- [x] GitHub Actions: lint, tipe, tes, dan build
- [x] Wiki: panduan siswa, guru, admin, pemasangan, dan pengembangan. Sumbernya `docs/wiki`, disalin oleh GitHub Actions

### 3. Versi produksi

Kodenya dikerjakan sebelum ada sekolah yang deal. Database sungguhan baru dibuat saat ada sekolah yang memesan, di lokasi pilihan sekolah itu.

- [x] Skema Postgres dan migrasi
- [x] Login dengan akun buatan admin, dan pemeriksaan hak akses di server
- [x] Penyimpanan gambar di Postgres
- [ ] Opsional: pilih gambar dari OneDrive (lihat catatan di bawah)
- [x] Impor siswa dari CSV
- [x] Kenaikan kelas di awal tahun ajaran
- [x] Panduan cadangan dan pemulihan data
- [ ] Opsional: login Google Workspace atau Microsoft 365, sesuai kebutuhan sekolah
- [ ] Uji coba di Neon dan Vercel dengan data uji

### 4. Pemasangan dan pelatihan

- [x] Panduan pemasangan di cloud dan server sekolah
- [ ] Materi pelatihan admin dan guru
- [ ] Paket jasa, harga, dan batas dukungan

## Catatan OneDrive

Rencananya memakai [File Picker v8](https://learn.microsoft.com/onedrive/developer/controls/file-pickers/?view=odsp-graph-online) dengan app registration di Microsoft Entra ID:

1. Guru masuk ke akun Microsoft dan memilih gambar.
2. QwikBase mengunduh gambar itu dengan izin guru, lalu menyimpan salinannya.
3. Siswa membuka salinan di QwikBase, jadi berkas asli tidak perlu dibagikan ke publik.

Gambar tidak ditampilkan langsung dari OneDrive karena [alamat unduhnya cepat kedaluwarsa](https://learn.microsoft.com/graph/api/driveitem-get-content?view=graph-rest-1.0), dan untuk akun sekolah [Shares API selalu butuh login](https://learn.microsoft.com/graph/api/shares-get?view=graph-rest-1.0).

App registration yang sama bisa dipakai untuk login dengan akun Microsoft sekolah.

## Belum diputuskan

1. Kerangka persetujuan orang tua dan perjanjian pemrosesan data dengan sekolah.

## Batasan pratinjau

- Perubahan disimpan di `localStorage` browser, biasanya sekitar 5 MB, dan tidak terlihat oleh orang lain.
- Pembatasan akses hanya simulasi di browser. Jangan memasukkan data sungguhan.
- Tampilan gambar Google Drive memakai alamat thumbnail yang tidak didokumentasikan resmi, jadi bisa berubah. Unggah langsung lebih andal.
