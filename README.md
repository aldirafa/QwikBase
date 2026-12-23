<p align="center">
  <a href="https://qwikbase.vercel.app"><img src="./assets/readme/hero.svg" width="100%" alt="QwikBase, rak materi untuk sekolahmu. Guru berbagi, siswa menemukan, sekolah mengurusnya sendiri."></a>
</p>

<p align="center">
  <a href="https://qwikbase.vercel.app"><strong>Coba pratinjaunya</strong></a> &nbsp;|&nbsp;
  <a href="https://github.com/aldirafa/QwikBase/wiki">Panduan</a> &nbsp;|&nbsp;
  <a href="docs/PLAN.md">Rencana</a>
</p>

QwikBase adalah knowledge base sumber terbuka untuk sekolah. Semua materi guru ada di satu rak, jadi siswa tidak perlu mencari lagi di riwayat grup chat.

<p align="center">
  <img src="./assets/readme/rak.png" width="100%" alt="Rak materi dengan buku IPA terpilih dan daftar empat materinya">
</p>

Setiap mapel adalah satu buku, dan makin banyak materinya, makin tebal bukunya. Hasilnya bisa disaring lagi menurut jenjang, guru, atau kata kunci.

## Satu aplikasi, empat peran

| Peran | Yang bisa dilakukan |
| --- | --- |
| **Pengunjung** | Mencari dan membaca materi publik tanpa masuk |
| **Siswa** | Membuka juga materi untuk semua siswa dan untuk kelasnya |
| **Guru** | Menulis materi, menyimpan draf, lalu menerbitkannya |
| **Admin** | Mengatur pengguna, kelas, mapel, dan identitas sekolah |

## Menulis materi tanpa ribet

<p align="center">
  <img src="./assets/readme/editor.png" width="100%" alt="Editor materi dengan bagian teks di kiri serta pilihan mapel, jenjang, dan akses di kanan">
</p>

Materi disusun dari teks, gambar, video YouTube, dan tautan ke Google Drive, OneDrive, atau situs lain. Rumus matematika dan tabel juga bisa. Untuk setiap materi, guru memilih siapa yang boleh membuka: publik, semua siswa, atau kelas tertentu.

## Jalankan di komputermu

Butuh [Bun](https://bun.sh).

```bash
git clone https://github.com/aldirafa/QwikBase.git
cd QwikBase
bun install
bun run dev
```

Buka <http://localhost:3000>, lalu pilih peran di bagian atas halaman.

## Status

> [!IMPORTANT]
> Versi sekolah dengan login dan database sudah bisa dipasang, tetapi **belum pernah dipakai di sekolah sungguhan**. Coba dulu dengan data uji.

QwikBase punya dua mode dari kode yang sama:

| Mode | Kapan aktif | Data |
| --- | --- | --- |
| **Pratinjau** | `DATABASE_URL` kosong | Contoh fiktif, tersimpan di browser, tanpa login |
| **Sekolah** | `DATABASE_URL` terisi saat build | Postgres milik sekolah, dengan login dan hak akses di server |

Langkah untuk mode sekolah ada di [panduan pemasangan](https://github.com/aldirafa/QwikBase/wiki/Pemasangan). Kuis, nilai, dan absensi memang di luar cakupan.

## Untuk pengembang

Dibuat dengan Next.js, TypeScript, Tailwind CSS, Postgres, dan Bun. Penjelasan struktur kode, perintah, dan cara berkontribusi ada di [wiki pengembangan](https://github.com/aldirafa/QwikBase/wiki/Pengembangan).

## Lisensi

[AGPL-3.0](LICENSE). Sekolah bebas memasang dan mengubahnya. Kalau versi yang sudah diubah dipakai lewat jaringan, kode sumbernya harus tersedia untuk penggunanya.

Butuh bantuan pemasangan atau pelatihan? Hubungi [aldirafa](https://github.com/aldirafa).
