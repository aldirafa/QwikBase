import type { Block, Grade, Material } from '../types';

type Draft = Omit<Material, 'classIds' | 'status' | 'visibility' | 'blocks'> &
  Partial<Pick<Material, 'classIds' | 'status' | 'visibility'>> & { blocks: BlockInput[] };
type BlockInput = Block extends infer B ? (B extends Block ? Omit<B, 'id'> : never) : never;

const teks = (markdown: string): BlockInput => ({ type: 'teks', markdown: markdown.trim() });
const gambar = (file: string, alt: string, caption: string): BlockInput => ({
  type: 'gambar',
  src: `/demo/${file}.svg`,
  alt,
  caption,
});
const video = (id: string, title: string): BlockInput => ({
  type: 'youtube',
  url: `https://www.youtube.com/watch?v=${id}`,
  title,
});
const tautan = (url: string, title: string, description: string): BlockInput => ({
  type: 'tautan',
  url,
  title,
  description,
});

const kelas = (
  id: string,
  title: string,
  summary: string,
  [subjectId, grade, teacher, date]: [string, Grade, string, string],
  blocks: BlockInput[],
  access: Partial<Pick<Material, 'classIds' | 'status' | 'visibility'>> = {},
): Draft => ({
  id,
  title,
  summary,
  subjectId,
  grade,
  teacherId: `guru-${teacher}`,
  updatedAt: `${date}T03:00:00.000Z`,
  blocks,
  ...access,
});

const drafts: Draft[] = [
  kelas(
    'siklus-air',
    'Siklus air: dari laut kembali ke laut',
    'Empat tahap perjalanan air dan alasan jumlah air di bumi relatif tetap.',
    ['ipa', 7, 'ratna', '2026-12-14'],
    [
      teks(`
Air yang kamu minum hari ini bisa jadi pernah menjadi awan, salju, atau air laut. Air terus berpindah dan berubah wujud. Perjalanan ini disebut **siklus air**.

## Empat tahap utama

1. **Evaporasi**: panas matahari mengubah air laut, sungai, dan danau menjadi uap.
2. **Kondensasi**: uap air naik, mendingin, lalu menjadi titik-titik air yang membentuk awan.
3. **Presipitasi**: titik air yang makin berat jatuh sebagai hujan, salju, atau es.
4. **Limpasan dan infiltrasi**: air mengalir ke sungai atau meresap ke dalam tanah.`),
      gambar(
        'siklus-air',
        'Diagram siklus air: evaporasi dari laut, kondensasi menjadi awan, hujan di gunung, dan limpasan kembali ke laut',
        'Ikuti arah panah, mulai dari laut.',
      ),
      video('al-do-HGuIk', 'Water Cycle: How the Hydrologic Cycle Works (NSF, bahasa Inggris)'),
      teks(`
## Coba di rumah

Tuang sedikit air hangat ke gelas, tutup dengan piring kecil, lalu taruh es batu di atasnya. Tunggu lima menit. Tahap mana yang kamu lihat di bagian bawah piring?`),
    ],
  ),
  kelas(
    'pencernaan',
    'Sistem pencernaan manusia',
    'Organ yang dilewati makanan, beserta enzim yang bekerja di setiap organ.',
    ['ipa', 8, 'ratna', '2026-12-16'],
    [
      teks(`
Nasi yang kamu kunyah lama-lama terasa manis. Itu karena enzim **amilase** di air liur mulai memecah pati menjadi gula sederhana.

## Perjalanan makanan

| Organ | Yang terjadi | Enzim |
| --- | --- | --- |
| Mulut | Makanan dikunyah dan pati mulai dipecah | Amilase |
| Lambung | Protein mulai dipecah dalam suasana asam | Pepsin |
| Usus halus | Pencernaan selesai, sari makanan diserap | Lipase, tripsin, maltase |
| Usus besar | Air diserap, sisa makanan dipadatkan | Tidak ada enzim utama |

## Yang sering tertukar

Hati **tidak** menghasilkan enzim pencernaan. Hati menghasilkan **empedu**, yang memecah lemak menjadi butiran kecil supaya lipase lebih mudah bekerja.`),
      video('O9BUx5Igypw', 'Sistem Pencernaan, IPA Kelas 8 SMP'),
    ],
    { visibility: 'siswa' },
  ),
  kelas(
    'sel',
    'Sel hewan dan sel tumbuhan',
    'Bagian-bagian sel, fungsinya, dan cara membedakan sel hewan dari sel tumbuhan.',
    ['ipa', 8, 'ratna', '2026-11-20'],
    [
      teks(`
Sel adalah unit terkecil makhluk hidup. Bayangkan sel sebagai sekolah: **inti sel** adalah kantor kepala sekolah, **mitokondria** adalah sumber listriknya, dan **membran sel** adalah gerbangnya.

| Bagian | Hewan | Tumbuhan |
| --- | --- | --- |
| Inti sel | Ada | Ada |
| Mitokondria | Ada | Ada |
| Dinding sel | Tidak ada | Ada |
| Kloroplas | Tidak ada | Ada pada bagian hijau |
| Vakuola | Kecil | Satu, besar |`),
      video('URUJD5NEXC8', 'Biology: Cell Structure (Nucleus Medical Media, bahasa Inggris)'),
    ],
  ),
  kelas(
    'praktikum-ph',
    'Persiapan praktikum: menguji asam dan basa',
    'Alat, bahan, dan aturan keselamatan untuk praktikum kelas 8A.',
    ['ipa', 8, 'ratna', '2026-12-18'],
    [
      teks(`
Kita akan menguji larutan rumah tangga dengan **indikator kubis ungu**.

## Bawa per kelompok

- Seperempat kubis ungu, sudah diiris
- Air jeruk nipis, cuka, air sabun, dan larutan soda kue
- Enam gelas plastik bening dan label nama

## Aturan keselamatan

- Pakai jas lab dan ikat rambut panjang.
- Jangan mencicipi larutan apa pun.
- Jangan mencampur cairan pembersih rumah tangga.`),
    ],
    { visibility: 'kelas', classIds: ['kelas-8a'] },
  ),
  kelas(
    'aljabar',
    'Kenalan dengan aljabar',
    'Arti variabel, koefisien, dan konstanta lewat contoh belanja di kantin.',
    ['matematika', 7, 'bayu', '2026-12-09'],
    [
      teks(`
Kamu membeli 3 risol dan 1 es teh. Harga es teh Rp4.000, tetapi kamu lupa harga risolnya. Tulis harga risol sebagai $x$, maka total belanja menjadi:

$$3x + 4000$$

- $x$ adalah **variabel**, nilai yang belum diketahui.
- $3$ adalah **koefisien**, angka yang mengalikan variabel.
- $4000$ adalah **konstanta**, angka yang tetap.

## Mencari nilai x

Kalau totalnya Rp11.500:

$$3x + 4000 = 11500$$
$$3x = 7500$$
$$x = 2500$$

Jadi harga satu risol Rp2.500.`),
      video('NybHckSEQBI', 'Algebra Basics: What Is Algebra? (Math Antics, bahasa Inggris)'),
    ],
  ),
  kelas(
    'pythagoras',
    'Teorema Pythagoras',
    'Menghitung sisi segitiga siku-siku dan mengenali tripel Pythagoras.',
    ['matematika', 8, 'bayu', '2026-12-11'],
    [
      teks(`
Pada segitiga siku-siku dengan sisi tegak $a$ dan $b$ serta sisi miring $c$ berlaku:

$$a^2 + b^2 = c^2$$

## Contoh

Tangga bersandar di tembok. Kaki tangga berjarak 3 m dari tembok, dan ujungnya menyentuh tembok setinggi 4 m. Panjang tangga:

$$c = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5 \\text{ m}$$

## Tripel yang layak dihafal

3, 4, 5 lalu 5, 12, 13 lalu 8, 15, 17 lalu 7, 24, 25. Kelipatannya juga berlaku, misalnya 6, 8, 10.`),
      tautan(
        'https://www.geogebra.org/graphing',
        'Kalkulator grafik GeoGebra',
        'Gambar segitigamu sendiri, lalu cek panjang sisinya.',
      ),
    ],
  ),
  kelas(
    'fungsi-kuadrat',
    'Membaca grafik fungsi kuadrat',
    'Titik puncak, sumbu simetri, dan arah bukaan parabola.',
    ['matematika', 10, 'bayu', '2026-12-04'],
    [
      teks(`
Bentuk umum fungsi kuadrat adalah $f(x) = ax^2 + bx + c$ dengan $a \\neq 0$.

- Jika $a > 0$, parabola terbuka ke atas dan punya nilai minimum.
- Jika $a < 0$, parabola terbuka ke bawah dan punya nilai maksimum.

Sumbu simetrinya:

$$x_p = -\\frac{b}{2a}$$

## Contoh

Untuk $f(x) = x^2 - 4x + 3$, diperoleh $x_p = 2$ dan $f(2) = -1$. Titik puncaknya $(2, -1)$.`),
      tautan(
        'https://www.geogebra.org/graphing',
        'Kalkulator grafik GeoGebra',
        'Ubah nilai a, b, dan c, lalu amati bentuk parabolanya.',
      ),
    ],
  ),
  kelas(
    'turunan',
    'Gagasan di balik turunan',
    'Turunan sebagai laju perubahan sesaat, bukan sekadar rumus.',
    ['matematika', 11, 'bayu', '2026-11-27'],
    [
      teks(`
Spidometer menunjukkan kecepatan **saat ini**, bukan rata-rata sepanjang jalan. Turunan bekerja dengan cara yang sama:

$$f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$

Untuk fungsi pangkat, hasilnya menjadi aturan singkat: jika $f(x) = x^n$, maka $f'(x) = nx^{n-1}$.`),
      video('WUvTyaaNkzM', 'The Essence of Calculus (3Blue1Brown, bahasa Inggris)'),
    ],
    { visibility: 'siswa' },
  ),
  kelas(
    'teks-prosedur',
    'Menulis teks prosedur yang bisa diikuti',
    'Struktur, kata kerja perintah, dan contoh resep yang langkahnya jelas.',
    ['indonesia', 7, 'tiara', '2026-12-15'],
    [
      teks(`
Teks prosedur berhasil kalau orang lain bisa mengikutinya **tanpa bertanya lagi**.

## Struktur

1. **Tujuan**: apa yang akan dihasilkan.
2. **Alat dan bahan**: lengkap dengan takaran.
3. **Langkah-langkah**: urut, satu tindakan per langkah.

## Bandingkan

> Masak airnya, terus masukin tehnya, gulanya jangan lupa.

> Didihkan 200 ml air. Seduh satu kantong teh selama tiga menit. Tambahkan satu sendok makan gula, lalu aduk sampai larut.

Contoh kedua memakai kata kerja perintah (*didihkan, seduh, tambahkan*) dan takaran yang jelas.`),
      video('vdFNYzKKcPo', 'Video Pembelajaran Teks Prosedur (Bahasa Indonesia Kelas VII SMP)'),
    ],
  ),
  kelas(
    'teks-eksposisi',
    'Teks eksposisi: tesis dan argumen',
    'Cara menyusun pendapat yang didukung fakta, lengkap dengan kerangka tulisan.',
    ['indonesia', 10, 'tiara', '2026-12-02'],
    [
      teks(`
Teks eksposisi menyampaikan pendapat disertai alasan. Susunannya:

1. **Tesis**: pendapat utamamu dalam satu atau dua kalimat.
2. **Argumentasi**: alasan yang didukung fakta, data, atau contoh.
3. **Penegasan ulang**: kesimpulan yang menguatkan tesis.

## Uji argumenmu

Setelah menulis satu alasan, tanyakan: *Apa buktinya?* Kalau jawabannya hanya "karena menurut saya", alasan itu belum cukup kuat.`),
      tautan(
        'https://kbbi.kemendikdasmen.go.id',
        'KBBI Daring',
        'Cek ejaan dan arti kata sebelum mengumpulkan tulisan.',
      ),
    ],
  ),
  kelas(
    'puisi',
    'Membaca puisi pelan-pelan',
    'Langkah memahami citraan, majas, dan suasana dalam puisi.',
    ['indonesia', 8, 'tiara', '2026-11-18'],
    [
      teks(`
Baca puisi tiga kali: pertama untuk **bunyinya**, kedua untuk **gambarannya**, ketiga untuk **maknanya**.

## Latihan

> Sore menutup buku pelan-pelan,
> lampu warung menyalakan namanya sendiri.

- Benda apa yang bertingkah seperti manusia? Itu **personifikasi**.
- Indra apa yang bekerja saat kamu membacanya? Itu **citraan**.
- Suasana apa yang kamu rasakan? Tunjukkan kata yang membangunnya.`),
    ],
  ),
  kelas(
    'simple-past',
    'Simple past: telling what happened',
    'Bentuk lampau untuk menceritakan kejadian yang sudah selesai.',
    ['inggris', 8, 'tiara', '2026-12-08'],
    [
      teks(`
Use the **simple past** for actions that finished at a known time.

| Kind | Example |
| --- | --- |
| Positive | We **visited** Borobudur last month. |
| Negative | We **did not visit** Prambanan. |
| Question | **Did** you **visit** the museum? |

Setelah *did*, kata kerja kembali ke bentuk dasar. Jadi *Did you visited* salah.

## Irregular verbs

*go* menjadi *went*, *see* menjadi *saw*, *buy* menjadi *bought*, *take* menjadi *took*, *write* menjadi *wrote*.

## Your turn

Write five sentences about your last weekend. Use at least three irregular verbs.`),
    ],
  ),
  kelas(
    'analytical',
    'Writing an analytical paragraph',
    'Menulis paragraf analisis: klaim, bukti, dan penjelasan.',
    ['inggris', 11, 'tiara', '2026-11-25'],
    [
      teks(`
A strong analytical paragraph does three jobs:

1. **Claim**: say what you think.
2. **Evidence**: show the detail that made you think it.
3. **Explanation**: connect the evidence to the claim.

Students often stop after the evidence. The explanation is where your thinking shows.`),
      video('yqlIT4l0fhg', 'Analytical Writing in 3 Simple Steps (Writing with Andrew)'),
    ],
    { visibility: 'siswa' },
  ),
  kelas(
    'peta',
    'Membaca peta dan skala',
    'Unsur peta dan cara menghitung jarak sebenarnya.',
    ['ips', 7, 'dimas', '2026-12-10'],
    [
      teks(`
Skala **1 : 100.000** berarti 1 cm di peta sama dengan 100.000 cm, atau 1 km, di lapangan.

$$\\text{jarak sebenarnya} = \\text{jarak di peta} \\times \\text{penyebut skala}$$

## Contoh

Jarak dua kota di peta 4,5 cm dengan skala 1 : 2.000.000.

$$4{,}5 \\times 2.000.000 = 9.000.000 \\text{ cm} = 90 \\text{ km}$$`),
      tautan(
        'https://tanahair.indonesia.go.id',
        'Ina-Geoportal',
        'Peta resmi Indonesia. Cari daerahmu dan perhatikan skalanya.',
      ),
      tautan(
        'https://earth.google.com/web',
        'Google Earth',
        'Bandingkan peta dengan citra satelit.',
      ),
    ],
  ),
  kelas(
    'interaksi-sosial',
    'Interaksi sosial di sekitar kita',
    'Syarat interaksi sosial dan bentuk kerja sama sampai konflik.',
    ['ips', 7, 'dimas', '2026-11-12'],
    [
      teks(`
Interaksi sosial terjadi kalau ada **kontak sosial** dan **komunikasi**. Dua orang yang duduk bersebelahan di bus belum tentu berinteraksi.

## Mendekatkan (asosiatif)

- Kerja sama: piket kelas bersama
- Akomodasi: berdamai setelah berselisih
- Asimilasi dan akulturasi: budaya bertemu dan bercampur

## Menjauhkan (disosiatif)

- Persaingan: lomba antarkelas
- Kontravensi: menyindir atau menyebar kabar
- Konflik: pertentangan terbuka`),
    ],
  ),
  kelas(
    'permintaan-penawaran',
    'Permintaan, penawaran, dan harga pasar',
    'Mengapa harga cabai naik menjelang hari raya, dijelaskan dengan dua garis.',
    ['ekonomi', 10, 'yohana', '2026-12-17'],
    [
      teks(`
Menjelang hari raya, banyak orang membeli cabai pada waktu yang sama. Pasokannya tidak bisa bertambah secepat itu, jadi harganya naik.

- **Hukum permintaan**: harga naik, jumlah yang diminta turun.
- **Hukum penawaran**: harga naik, jumlah yang ditawarkan naik.

Keduanya berlaku dengan anggapan faktor lain tetap (*ceteris paribus*).`),
      gambar(
        'kurva-pasar',
        'Grafik garis permintaan menurun dan garis penawaran menaik yang berpotongan di titik keseimbangan',
        'Harga pasar terbentuk di titik potong kedua garis.',
      ),
      teks(`
## Bergerak atau bergeser?

Perubahan **harga barang itu sendiri** menyebabkan pergerakan di sepanjang garis. Perubahan **faktor lain**, seperti pendapatan atau selera, menggeser seluruh garis.`),
    ],
  ),
  kelas(
    'inflasi',
    'Inflasi dan daya beli',
    'Cara menghitung laju inflasi dengan indeks harga konsumen.',
    ['ekonomi', 11, 'yohana', '2026-12-03'],
    [
      teks(`
Inflasi adalah kenaikan harga barang dan jasa **secara umum dan terus-menerus**. Harga satu barang yang naik belum tentu inflasi.

$$\\text{inflasi} = \\frac{IHK_t - IHK_{t-1}}{IHK_{t-1}} \\times 100\\%$$

## Contoh

IHK tahun lalu 110 dan tahun ini 114,4. Maka inflasinya:

$$\\frac{114{,}4 - 110}{110} \\times 100\\% = 4\\%$$`),
      video(
        '0jJKjgE3qfE',
        'Understanding Inflation and CPI (Marginal Revolution University, bahasa Inggris)',
      ),
    ],
  ),
  kelas(
    'sistem-ekonomi',
    'Cara kerja roda ekonomi',
    'Hubungan transaksi, kredit, dan siklus ekonomi untuk kelas 12 IPS.',
    ['ekonomi', 12, 'yohana', '2026-11-21'],
    [
      teks(`
Ekonomi terlihat rumit, tetapi tersusun dari banyak **transaksi** sederhana: pembeli menukar uang atau kredit dengan barang, jasa, atau aset.

Saat menonton, catat jawaban tiga pertanyaan ini:

1. Apa beda uang dan kredit?
2. Mengapa kredit menimbulkan siklus?
3. Apa yang terjadi saat bank sentral menaikkan suku bunga?`),
      video('PHe0bXAIuk0', 'How The Economic Machine Works (Ray Dalio, bahasa Inggris)'),
    ],
    { visibility: 'kelas', classIds: ['kelas-12-ips'] },
  ),
  kelas(
    'gerak-parabola',
    'Gerak parabola',
    'Menguraikan gerak bola menjadi arah mendatar dan tegak.',
    ['fisika', 11, 'arif', '2026-12-12'],
    [
      teks(`
Bola yang ditendang melambung sebenarnya melakukan dua gerak sekaligus:

- **Mendatar**: kecepatan tetap, $v_x = v_0 \\cos\\alpha$
- **Tegak**: dipengaruhi gravitasi, $v_y = v_0 \\sin\\alpha - gt$`),
      gambar(
        'gerak-parabola',
        'Lintasan parabola dengan sudut awal alfa, tinggi maksimum, dan jarak terjauh',
        'Di titik tertinggi, kecepatan tegak nol, tetapi kecepatan mendatar tetap ada.',
      ),
      teks(`
Tinggi maksimum dan jarak terjauh:

$$h_{maks} = \\frac{v_0^2 \\sin^2\\alpha}{2g} \\qquad R = \\frac{v_0^2 \\sin 2\\alpha}{g}$$

Rumus ini berlaku kalau hambatan udara diabaikan dan bola mendarat di ketinggian yang sama.`),
      tautan(
        'https://phet.colorado.edu/en/simulations/projectile-motion',
        'Simulasi PhET: Projectile Motion',
        'Tembakkan meriam dan cari sudut yang memberi jarak terjauh.',
      ),
    ],
  ),
  kelas(
    'hukum-newton',
    'Tiga hukum Newton',
    'Dari penumpang bus yang terdorong ke depan sampai peluncuran roket.',
    ['fisika', 10, 'arif', '2026-11-29'],
    [
      teks(`
1. **Kelembaman**: benda mempertahankan keadaannya selama resultan gayanya nol. Karena itu penumpang terdorong ke depan saat bus mengerem.
2. **Percepatan**: $\\sum F = ma$. Troli kosong lebih mudah dipercepat daripada troli penuh.
3. **Aksi dan reaksi**: gaya selalu berpasangan, sama besar, berlawanan arah, dan bekerja pada **dua benda berbeda**.`),
      video('kKKM8Y-u7ds', "Newton's Laws (CrashCourse Physics, bahasa Inggris)"),
      tautan(
        'https://phet.colorado.edu/en/simulations/forces-and-motion-basics',
        'Simulasi PhET: Forces and Motion',
        'Atur gaya dan gesekan, lalu lihat perubahan geraknya.',
      ),
    ],
  ),
  kelas(
    'struktur-atom',
    'Struktur atom dan konfigurasi elektron',
    'Proton, neutron, elektron, dan cara membaca notasi atom.',
    ['kimia', 10, 'arif', '2026-12-07'],
    [
      teks(`
Notasi $^{12}_{6}\\text{C}$ memberi tahu tiga hal tentang karbon:

- Nomor atom 6, jadi ada **6 proton**.
- Atom netral, jadi ada **6 elektron**.
- Nomor massa 12, jadi ada $12 - 6 = 6$ **neutron**.`),
      gambar(
        'atom-karbon',
        'Model atom karbon dengan inti di tengah, dua elektron di kulit pertama, dan empat di kulit kedua',
        'Kulit pertama berisi 2 elektron, kulit kedua berisi 4 elektron. Isi inti digambar sebagian.',
      ),
      tautan(
        'https://phet.colorado.edu/en/simulations/build-an-atom',
        'Simulasi PhET: Build an Atom',
        'Susun atommu sendiri dari proton, neutron, dan elektron.',
      ),
    ],
  ),
  kelas(
    'proklamasi',
    'Empat hari menuju Indonesia merdeka',
    'Urutan peristiwa 14 sampai 18 Agustus 1945.',
    ['sejarah', 11, 'dimas', '2026-12-13'],
    [
      teks(`
Kabar kekalahan Jepang membuka kesempatan yang sempit. Golongan muda ingin proklamasi segera dibacakan, sedangkan golongan tua ingin tetap melalui PPKI.`),
      gambar(
        'garis-waktu-1945',
        'Garis waktu 14 Agustus Jepang menyerah, 16 Agustus Rengasdengklok, 17 Agustus proklamasi, 18 Agustus pengesahan UUD 1945',
        'Garis waktu Agustus 1945.',
      ),
      teks(`
## Untuk didiskusikan

1. Mengapa golongan muda membawa Soekarno dan Hatta ke Rengasdengklok?
2. Apa risikonya kalau proklamasi menunggu izin Jepang?
3. Menurutmu, apakah kedua golongan punya tujuan yang berbeda?`),
    ],
  ),
  kelas(
    'revolusi-prancis',
    'Penyebab Revolusi Prancis',
    'Krisis keuangan, ketimpangan golongan, dan gagasan baru.',
    ['sejarah', 11, 'dimas', '2026-11-16'],
    [
      teks(`
Masyarakat Prancis terbagi menjadi tiga golongan. Golongan ketiga mencakup sebagian besar penduduk dan menanggung sebagian besar pajak.

Pisahkan penyebabnya saat membuat catatan:

- **Jangka panjang**: ketimpangan golongan dan gagasan Pencerahan.
- **Jangka pendek**: utang negara, gagal panen, dan harga roti yang melonjak.
- **Pemicu**: kebuntuan sidang Estates-General pada 1789.`),
      video('PBn7iWzrKoI', 'What Caused the French Revolution? (TED-Ed, bahasa Inggris)'),
    ],
  ),
  kelas(
    'jaringan-saraf',
    'Bagaimana komputer mengenali angka?',
    'Pengenalan jaringan saraf tiruan tanpa rumus rumit.',
    ['informatika', 12, 'bayu', '2026-12-05'],
    [
      teks(`
Kamu langsung tahu tulisan tangan "7" adalah tujuh. Komputer hanya menerima kumpulan angka yang menyatakan terang gelapnya piksel.

**Jaringan saraf tiruan** belajar dari ribuan contoh. Setiap lapisan mengolah hasil lapisan sebelumnya sampai muncul tebakan.

Hal penting: komputer tidak "paham" angka tujuh. Ia menemukan pola yang cocok dengan contoh latihannya. Kalau contohnya buruk, tebakannya juga buruk.`),
      video('aircAruvnKk', 'But What Is a Neural Network? (3Blue1Brown, bahasa Inggris)'),
    ],
  ),
  kelas(
    'sandi-aman',
    'Kata sandi yang kuat dan mudah diingat',
    'Kebiasaan sederhana supaya akunmu tidak mudah diambil alih.',
    ['informatika', 9, 'bayu', '2026-11-30'],
    [
      teks(`
Panjang lebih penting daripada rumit. Gabungan empat atau lima kata acak lebih sulit ditebak daripada \`Sekolah123!\`.

## Kebiasaan yang perlu dimulai

- Pakai kata sandi berbeda untuk setiap akun penting.
- Aktifkan verifikasi dua langkah.
- Jangan pernah membagikan kode OTP, termasuk kepada orang yang mengaku petugas.
- Keluar dari akun setelah memakai komputer bersama.`),
    ],
  ),
  kelas(
    'draf-ekosistem',
    'Rantai makanan di sawah',
    'Masih disusun: perlu foto sawah dekat sekolah.',
    ['ipa', 7, 'ratna', '2026-12-20'],
    [
      teks(`
Padi dimakan belalang, belalang dimakan katak, katak dimakan ular, dan ular dimakan elang.

Apa yang terjadi pada padi kalau jumlah ular berkurang drastis?`),
    ],
    { status: 'draf' },
  ),
];

export const materials: Material[] = drafts.map((draft) => ({
  visibility: 'publik',
  classIds: [],
  status: 'terbit',
  ...draft,
  blocks: draft.blocks.map((block, index) => ({ ...block, id: `${draft.id}-${index}` }) as Block),
}));
