# Pemasangan

QwikBase punya dua mode. Kalau `DATABASE_URL` kosong, yang berjalan adalah pratinjau dengan data contoh. Kalau terisi, yang berjalan adalah versi sekolah dengan login.

> Versi sekolah belum pernah dipakai di sekolah sungguhan. Coba dulu dengan data uji.

## Pratinjau di komputer sendiri

Butuh [Bun](https://bun.sh).

```bash
git clone https://github.com/aldirafa/QwikBase.git
cd QwikBase
bun install
bun run dev
```

Buka <http://localhost:3000>.

## Versi sekolah

### 1. Siapkan Postgres

Pakai Postgres 14 atau lebih baru. Lokasinya bebas: Neon, Supabase, atau server sekolah. Satu sekolah memakai satu database.

Semua tabel berada di schema `qwikbase`. Di Supabase, jangan tambahkan schema itu ke **Exposed schemas**.

### 2. Isi konfigurasi

Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`. Berkas `.env` tidak ikut masuk ke Git.

### 3. Buat tabel dan admin pertama

```bash
bun run setup --sekolah "SMA Contoh" --admin "Nama Admin" --akun admin
```

Kata sandi awal admin hanya tampil sekali.

### 4. Jalankan

**Di server sendiri:**

```bash
bun run build
bun run start
```

Pasang HTTPS di depannya, misalnya dengan Caddy. Tanpa HTTPS, kata sandi bisa disadap di jaringan yang sama.

**Di Vercel:** isi `DATABASE_URL` di **Settings**, **Environment Variables**, lalu deploy ulang. Untuk Neon dan Supabase, pakai alamat koneksi *pooled*.

`DATABASE_URL` harus sudah terisi saat build. Kalau baru diisi sesudahnya, build ulang.

## Memperbarui

Buat cadangan, ambil kode terbaru, lalu:

```bash
bun install
bun run setup
bun run build
```

`bun run setup` hanya menjalankan perubahan tabel yang belum pernah dijalankan, jadi aman diulang.

## Admin lupa kata sandi

```bash
bun run setup --reset admin
```

## Cadangan data

Materi, akun, dan gambar unggahan semuanya ada di database, jadi satu berkas cadangan sudah lengkap. Isi alamat database di `DATABASE_URL` lebih dulu.

```bash
pg_dump --format=custom --no-owner --schema=qwikbase --file=qwikbase.dump "$DATABASE_URL"
```

Simpan berkasnya di tempat lain yang aman karena berisi data siswa. Pulihkan ke database yang masih kosong:

```bash
pg_restore --no-owner --exit-on-error --dbname="$DATABASE_URL" qwikbase.dump
```

Coba pulihkan ke database uji sesekali. Cadangan yang belum pernah dicoba belum tentu bisa dipakai.

## Variabel lingkungan

| Nama | Wajib | Kegunaan |
| --- | --- | --- |
| `DATABASE_URL` | Untuk versi sekolah | Alamat Postgres. Rahasia, jangan dibagikan. |
| `NEXT_PUBLIC_SOURCE_URL` | Kalau kodenya kamu ubah | Alamat kode sumber versimu. Tampil di bagian bawah halaman, sesuai kewajiban AGPL-3.0. |
