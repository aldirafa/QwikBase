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
- [ ] Coba dengan gambar Google Drive dan OneDrive sungguhan
- [x] Animasi yang menjelaskan perubahan, mati saat *reduced motion*
- [x] Deploy ke Vercel: <https://qwikbase.vercel.app>
- [ ] Pratinjau disetujui

### 2. Repo publik

- [x] Lisensi AGPL-3.0
- [x] Repo publik
- [x] README dengan hero dan tangkapan layar
- [x] About, website, dan tags GitHub
- [x] GitHub Actions: lint, tipe, tes, dan build
- [x] Wiki: panduan siswa, guru, admin, pemasangan, dan pengembangan. Sumbernya `docs/wiki`, disalin oleh GitHub Actions

### 3. Versi produksi

Dikerjakan sekali setelah pratinjau disetujui, sebelum ada sekolah yang deal. Lokasi database tetap dipilih per sekolah.

- [ ] Skema Postgres dan migrasi
- [ ] Login dan pemeriksaan hak akses di server
- [ ] Penyimpanan gambar
- [ ] Opsional: pilih gambar dari OneDrive (lihat catatan di bawah)
- [ ] Impor siswa dari CSV
- [ ] Kenaikan kelas di awal tahun ajaran
- [ ] Cadangan dan pemulihan data

### 4. Pemasangan dan pelatihan

- [ ] Panduan pemasangan di cloud dan server sekolah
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

1. Cara siswa masuk: akun dari admin, Google Workspace sekolah, atau keduanya.
2. Kerangka persetujuan orang tua dan perjanjian pemrosesan data dengan sekolah.

## Batasan pratinjau

- Perubahan disimpan di `localStorage` browser, biasanya sekitar 5 MB, dan tidak terlihat oleh orang lain.
- Pembatasan akses hanya simulasi di browser. Jangan memasukkan data sungguhan.
- Tampilan gambar Google Drive memakai alamat thumbnail yang tidak didokumentasikan resmi, jadi bisa berubah. Unggah langsung lebih andal.
