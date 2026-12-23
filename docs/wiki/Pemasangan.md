# Pemasangan

> Yang bisa dipasang saat ini adalah versi pratinjau, cocok untuk demo. Pemasangan untuk sekolah sungguhan menunggu login dan database. Lihat [rencananya](https://github.com/aldirafa/QwikBase/blob/main/docs/PLAN.md).

## Di komputer sendiri

Butuh [Bun](https://bun.sh).

```bash
git clone https://github.com/aldirafa/QwikBase.git
cd QwikBase
bun install
bun run build
bun run start
```

Buka <http://localhost:3000>.

## Di Vercel

1. Fork repo ini.
2. Di Vercel, pilih **Add New**, lalu **Project**, dan impor hasil fork.
3. Klik **Deploy**. Tidak ada pengaturan yang wajib diisi.

## Variabel lingkungan

| Nama | Wajib | Kegunaan |
| --- | --- | --- |
| `NEXT_PUBLIC_SOURCE_URL` | Kalau kodenya kamu ubah | Alamat kode sumber versimu. Tampil di bagian bawah halaman, sesuai kewajiban AGPL-3.0. |

Nilainya dibaca saat build, jadi jalankan build ulang setelah mengubahnya.
