# arsitektur.md — Toko Kue Pecahan (nama kerja)

Dokumen ini adalah sumber kebenaran arsitektur untuk AI builder. Baca bersama `materi.md` (peta level, tipe soal, skor). Bila dua dokumen bertentangan, `materi.md` menang untuk isi pembelajaran dan dokumen ini menang untuk struktur teknis.

Status: DRAFT 3, 17 Des 2026. Perubahan dari draft 2: kerangka pindah dari Vite ke Next.js (App Router, ekspor statis) sesuai keinginan pemilik; gaya visual mengikuti `desain.md` (pixel art, mobile-first).

---

## 0. Konteks dan batasan

| Hal | Nilai |
| --- | --- |
| Tujuan | Media pembelajaran interaktif pecahan untuk kelas 4 SD/MI, untuk Lomba Media Pembelajaran PGMI EDUCREATION |
| Batas kumpul | 28 Des 2026 (deadline keras) |
| Tim | Satu pengembang |
| Pengguna | Anak kelas 4 (±9–10 tahun) di HP, tablet, atau laptop; guru lewat Mode Guru |
| Jaringan | Tidak boleh bergantung pada jaringan setelah halaman termuat |
| Backend | Tidak ada. Tanpa akun, tanpa login, tanpa server basis data |
| Data pribadi | Tidak mengumpulkan. Hanya nama panggilan dan avatar, disimpan lokal |
| Bahasa | Seluruh teks antarmuka dan narasi dalam bahasa Indonesia |
| Cakupan | Level 1–4 dan Ujian Akhir wajib (P1); Mode Guru dan Level 5 (P2); PWA offline dan rekaman audio (P3) |

Prinsip yang tidak boleh dilanggar:

1. **Konten adalah data, mesin adalah generik.** Menambah level atau soal tidak boleh mengubah kode mesin.
2. **Matematika pecahan memakai bilangan bulat**, tidak pernah desimal floating point. Pecahan = pembilang dan penyebut bulat. Desimal dan persen disimpan sebagai bilangan bulat perseratus.
3. **Visual diturunkan dari angka.** Gambar kue dihitung dari pembilang dan penyebut, bukan gambar statis.
4. **Soal deterministik dari seed.** Seed yang sama menghasilkan soal yang sama, sehingga bisa diuji dan direproduksi.
5. **Ramah anak:** tidak ada nyawa, tidak ada hitung mundur yang menghukum, tidak ada iklan, tidak ada pelacakan.

---

## 1. Stack dan keputusan teknis

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Bahasa | TypeScript | Skema soal dan level besar; tipe menangkap salah ketik data sejak awal |
| Kerangka | Next.js (App Router) dengan `output: 'export'` | Pilihan pemilik; ekspor statis, tanpa server, cocok untuk Vercel dan offline |
| Routing | Routing berbasis berkas Next.js; `generateStaticParams` untuk `/level/[id]` | Halaman dibuat saat build; tidak perlu router hash |
| State | Zustand dengan middleware persist ke localStorage | Ringan; progres anak tersimpan di perangkat |
| Gaya | Tailwind CSS + variabel CSS (`--u`, warna) dari `desain.md` | Cepat; skala pixel dan palet dipusatkan di satu tempat |
| Seret-lepas | dnd-kit (sensor pointer dan sentuh) | Mendukung sentuhan dan aksesibilitas papan ketik |
| Animasi | Framer Motion | Transisi kartu, umpan balik benar/salah, pisau memotong |
| Visual pecahan | Komponen SVG buatan sendiri | Dikendalikan penuh oleh angka; tajam di semua layar |
| Audio | Putar berkas audio bila ada; bila tidak, Web Speech API suara id-ID | Mulai cepat tanpa aset; rekaman bisa menyusul |
| PWA | serwist atau next-pwa (prioritas P3) | Offline setelah kunjungan pertama |
| Uji | Vitest untuk pustaka pecahan, pembangkit soal, dan validator (dipakai tanpa Vite sebagai kerangka) | Bagian paling mudah salah dan paling mudah diuji |
| Deploy | Vercel, tanpa variabel lingkungan | Tautan publik untuk juri |
| Analitik | Tidak ada | Data anak; tidak perlu |

---

## 2. Struktur folder

```
toko-kue-pecahan/
├─ AGENTS.md                  aturan untuk AI builder
├─ docs/
│  ├─ materi.md               peta materi, level, ujian, skor
│  ├─ arsitektur.md           dokumen ini
│  ├─ soal-spec.md            aturan pembangkit soal per tipe
│  ├─ desain.md               UI/UX dan token desain
│  └─ copy.md                 teks kartu, narasi, petunjuk, umpan balik
├─ public/
│  ├─ aset/                   sprite pixel: kuki.png, pelanggan.png, ikon.png, tekstur.png
│  ├─ fonts/                  Press Start 2P, Pixelify Sans, beserta lisensi
│  └─ audio/                  berkas narasi (opsional, nama = kunci teks)
├─ src/
│  ├─ app/                    App Router: layout.tsx, page.tsx (Beranda), peta/, level/[id]/[tahap]/, ujian-akhir/, guru/, tentang/
│  ├─ screens/                isi tiap layar (komponen klien yang dipanggil oleh halaman di app/)
│  ├─ engine/
│  │  ├─ levelMachine/        mesin keadaan satu level
│  │  ├─ questions/           registri tipe soal T1–T8 (generator, penampil, validator, petunjuk)
│  │  ├─ scoring/             nilai, bintang, lencana, laporan per tujuan
│  │  └─ rng/                 pengacak berbenih
│  ├─ lib/
│  │  └─ fraction/            aritmetika pecahan, bacaan bahasa Indonesia, desimal perseratus
│  ├─ components/
│  │  ├─ visual/              FractionVisual, CutTool, NumberLine, Overlay, Shelf, Grid
│  │  ├─ ui/                  tombol, kartu, bintang, bilah progres
│  │  └─ feedback/            umpan balik benar/salah, petunjuk, maskot
│  ├─ content/
│  │  ├─ taxonomy.ts          kode tujuan dan tag miskonsepsi
│  │  ├─ levels/              satu berkas data per level
│  │  └─ copy/                teks dalam bahasa Indonesia, diindeks kunci
│  ├─ store/                  Zustand: profil, progres, pengaturan
│  └─ tests/
└─ next.config.ts (output: 'export'), tailwind.config, tsconfig, dll
```

---

## 3. Model data

Semua konten level adalah data yang divalidasi saat build. Kolom ditulis dalam tabel; implementasi tipe bebas asal sesuai.

### 3.1 Taksonomi

| Entitas | Isi |
| --- | --- |
| Tujuan (TP) | Kode 0 sampai 5, nama pendek, satu kalimat penjelasan. Sesuai `materi.md` |
| Tag miskonsepsi | Kode (misalnya `bagian_tak_sama`, `penyebut_besar_pecahan_besar`, `angka_terpisah`, `senilai_angka_beda`, `senilai_menambah`, `desimal_nol_depan`), nama, dan kunci kartu remedial |

### 3.2 Level

| Field | Arti |
| --- | --- |
| id | 1 sampai 5 |
| judul, tema | Teks tampil dan latar cerita |
| tujuan | Daftar kode TP yang dicakup |
| prasyarat | Level yang harus lulus |
| kartuMateri | Urutan kartu materi awal (lihat 3.3) |
| latihan | Daftar spesifikasi soal (lihat 3.4); 8 soal |
| tambahan | Kartu remedial per tag miskonsepsi, dan kartu pengayaan |
| ujian | Daftar spesifikasi soal; 10 soal; sebagian ditandai "ulang" dari level sebelumnya |
| batasLulus | Bawaan 70, dapat diubah dari konfigurasi |

### 3.3 Kartu materi

| Field | Arti |
| --- | --- |
| id, tipeKartu | `konkret` (manipulasi benda), `gambar` (batang atau garis bilangan), `simbol` (angka dan aturan) |
| kunciNarasi | Kunci teks dan audio di `copy` |
| interaksi | Komponen visual yang dipakai dan parameter awal; anak harus melakukan satu aksi sebelum tombol lanjut aktif |
| syaratLanjut | Aksi yang harus terjadi (misalnya "mengiris kue sedikitnya sekali") |

### 3.4 Spesifikasi soal (bukan soal jadi)

| Field | Arti |
| --- | --- |
| tipe | T1 sampai T8 |
| tujuan | Kode TP |
| tagUji | Tag miskonsepsi yang diuji |
| kesulitan | 1 sampai 3 |
| parameter | Rentang pembangkit (penyebut min/maks, apakah pembilang satu, jenis bentuk kue, dan sebagainya); rincian per tipe ada di `soal-spec.md` |
| ulangDari | Opsional: level asal bila ini soal ulang |

### 3.5 Soal jadi (hasil pembangkit)

| Field | Arti |
| --- | --- |
| id, seed | Identitas dan benih yang menghasilkannya |
| tipe, tujuan, tagUji, kesulitan | Disalin dari spesifikasi |
| data | Isi khusus tipe (pecahan target, jumlah bagian, urutan kartu, dan seterusnya) |
| jawabanBenar | Dalam bentuk yang bisa dibandingkan oleh validator |
| petunjuk | Tiga kunci teks: arahan umum, sorotan visual, contoh langkah pertama |
| distraktor | Pilihan salah, masing-masing dengan tag miskonsepsi yang diwakilinya |

### 3.6 Catatan jawaban dan progres

| Entitas | Field penting |
| --- | --- |
| Percobaan jawaban | soalId, jawaban, benar, tagSalah, petunjukDipakai (0 sampai 3), waktuMs |
| Rekam level | status (terkunci, terbuka, selesai), bintang, nilaiTerbaik, jumlahUlang, tanggalSelesai |
| Progres profil | profilId, rekam per level, nilai ujian akhir, lencana, hitungan salah per tag miskonsepsi, hitungan benar/salah per TP |
| Profil | id, nama panggilan, avatar. Tidak ada data lain |
| Pengaturan | suaraAktif, kecepatanNarasi, teksBesar |
| Versi penyimpanan | Nomor skema; bila berubah, jalankan migrasi sederhana atau reset yang jelas |

---

## 4. Mesin level

Satu level berjalan sebagai mesin keadaan. Semua level memakai mesin yang sama.

| Keadaan | Masuk ke | Syarat pindah |
| --- | --- | --- |
| Pembuka | Materi | Anak menekan mulai |
| Materi (kartu 1..k) | Latihan | Semua kartu selesai (syaratLanjut terpenuhi) |
| Latihan (soal 1..8) | Tambahan | Delapan soal terjawab benar, atau anak memakai "lewati" setelah petunjuk ketiga |
| Tambahan | Ujian | Semua kartu yang terpilih selesai |
| Ujian (soal 1..10) | Skor | Sepuluh soal dijawab; tanpa petunjuk |
| Skor | Selesai atau Tambahan | Nilai ≥ batasLulus ke Selesai; bila kurang, ke Tambahan lalu Ujian ulang dengan soal berbeda |

Aturan inti:

- **Latihan:** jawaban salah tidak mengurangi apa pun; soal yang salah muncul kembali di akhir antrean sekali. Setiap salah menambah hitungan tag miskonsepsinya.
- **Pemilihan Tambahan:** untuk setiap tag dengan hitungan salah ≥ 2 di latihan ini, sisipkan kartu remedial tag itu. Selalu tambah satu kartu pengayaan. Bila latihan tanpa salah, hanya pengayaan.
- **Ujian:** soal diambil acak dari spesifikasi dengan seed baru setiap percobaan; tidak ada petunjuk; jawaban pertama dihitung.
- **Skor:** rumus di `materi.md` bagian ujian akhir dan sistem skor.
- **Keluar di tengah jalan:** keadaan terakhir disimpan; anak melanjutkan dari soal terakhir.

---

## 5. Mesin soal

Setiap tipe soal T1 sampai T8 terdaftar di registri dan wajib menyediakan empat hal:

| Bagian | Tugas |
| --- | --- |
| Pembangkit | Dari spesifikasi dan seed, menghasilkan soal jadi. Wajib menjamin tepat satu jawaban benar dan distraktor yang unik |
| Penampil | Komponen React yang menggambar soal dan menerima jawaban anak |
| Validator | Dari soal jadi dan jawaban, mengembalikan benar atau salah, tag miskonsepsi yang terdeteksi, dan kunci umpan balik |
| Petunjuk | Dari soal jadi dan tingkat 1 sampai 3, mengembalikan kunci teks dan sorotan visual |

Aturan:

- Pembangkit adalah fungsi murni; tidak memanggil acak global, hanya pengacak berbenih dari `engine/rng`.
- Validator tidak membandingkan teks, melainkan nilai terstruktur (misalnya pasangan pembilang dan penyebut).
- Soal T8 (cerita pelanggan) membungkus tipe lain: narasi dan gambar pelanggan di atas, jawaban lewat penampil tipe pembungkus.
- Rincian parameter per tipe, daftar distraktor, dan teks umpan balik ada di `soal-spec.md`.

---

## 6. Pustaka pecahan (`lib/fraction`)

Pustaka murni, tanpa ketergantungan React, diuji penuh dengan Vitest.

| Fungsi | Keterangan |
| --- | --- |
| Buat, sederhanakan, FPB | Pecahan = {pembilang, penyebut} bulat; penyebut > 0 |
| Bandingkan | Dengan perkalian silang; hasil kurang, sama, lebih |
| Senilai | Dua pecahan senilai bila perkalian silang sama |
| Hasilkan senilai | Kali atau bagi pembilang dan penyebut dengan bilangan yang sama |
| Urutkan | Naik atau turun |
| Posisi garis bilangan | Mengembalikan fraksi panjang 0 sampai 1 sebagai bilangan rasional, diubah ke piksel hanya di lapisan tampilan |
| Teks | Tulis "3/4" dan versi tampilan bertumpuk |
| Bacaan | Kunci bacaan bahasa Indonesia, misalnya "tiga per empat". Bentuk khusus: setengah, sepertiga, seperempat (diverifikasi ke guru di `copy.md`) |
| Desimal perseratus | Desimal dan persen disimpan sebagai bilangan bulat perseratus (0,25 menjadi 25); tidak memakai floating point |

---

## 7. Komponen visual

Semua berbasis SVG dan menerima angka sebagai props.

| Komponen | Fungsi | Mode |
| --- | --- | --- |
| FractionVisual | Menggambar satu kue dalam bentuk lingkaran, persegi panjang, atau batang, dibagi d bagian sama, dengan himpunan bagian terisi | Statis, mewarnai, memilih bagian |
| CutTool | Pisau yang digeser anak untuk memilih jumlah bagian dan menandai bagian tidak sama besar | Interaktif |
| Overlay | Menumpuk dua potongan atau batang untuk membuktikan lebih besar, lebih kecil, atau sama | Animasi |
| NumberLine | Garis bilangan 0 sampai 1 dengan penanda yang bisa diseret dan titik jawaban | Statis, seret |
| Shelf | Rak berisi slot kartu pecahan untuk soal urut | Seret-lepas |
| DecimalGrid | Kisi 10 atau 100 kotak untuk desimal dan persen | Mewarnai |
| OrderCard | Kartu pelanggan: gambar, kalimat pesanan, dan tombol narasi | Statis |

Aturan visual:

- Sentuhan: area target minimal 48 px, bawaan 56 px.
- Warna bagian terisi dan kosong harus dapat dibedakan tanpa bergantung pada warna (pola atau garis tepi).
- Jumlah bagian dibatasi sesuai kebutuhan level; kue dengan bagian tak sama diizinkan hanya di soal yang sengaja menguji `bagian_tak_sama`.

---

## 8. Skor, progres, dan Mode Guru

- Rumus nilai, bintang, lencana, dan ujian akhir mengikuti `materi.md`.
- Laporan per tujuan: hitung persentase benar per kode TP dari seluruh percobaan ujian; tampilkan bersama daftar tag miskonsepsi tersering.
- **Multi-profil:** satu perangkat bisa memuat beberapa profil agar tablet kelas dipakai bergantian.
- **Mode Guru:** halaman terpisah berisi tujuan pembelajaran per level, cara pakai di kelas 10 menit, laporan per tujuan untuk profil terpilih, dan soal asesmen yang bisa dicetak. Akses lewat tombol kecil "Untuk Guru" tanpa PIN karena datanya tidak sensitif dan hanya lokal.
- Tidak ada ekspor data ke server. Opsi ekspor berkas ringkasan boleh ditambahkan di P3.

---

## 9. Audio

- Fungsi tunggal `bicara(kunciTeks)`: cari `public/audio/{kunciTeks}.mp3`; bila ada, putar; bila tidak, pakai Web Speech API dengan suara bahasa Indonesia.
- Pemutaran suara pertama harus dipicu sentuhan anak (kebijakan pemutaran otomatis di peramban seluler); layar beranda memuat tombol mulai untuk itu.
- Teks selalu ditampilkan di layar; suara adalah tambahan, bukan satu-satunya sumber instruksi.
- Pindah layar menghentikan narasi yang sedang berjalan.
- Ketersediaan dan kualitas suara id-ID berbeda antar perangkat; wajib diuji di HP Android sungguhan sebelum mengandalkannya.

---

## 10. Layar dan rute

| Rute | Layar | Isi |
| --- | --- | --- |
| `/` | Beranda | Pilih profil, tombol Mulai atau Lanjut |
| `/peta` | Peta level | Jalur level (terkunci, sedang, selesai), bintang |
| `/level/[id]` | Level | Mesin level: kartu, latihan, tambahan, ujian, skor |
| `/level/[id]/[tahap]` | Tahap level | materi, latihan, tambahan, ujian, skor (opsional; bisa satu halaman dengan mesin level) |
| `/ujian-akhir` | Ujian Akhir | 15 soal campuran, hasil, lencana |
| `/guru` | Mode Guru | Lihat bagian 8 |
| `/tentang` | Tentang | Tujuan pembelajaran, kredit, pernyataan penggunaan AI |

---

## 11. Aksesibilitas dan ramah anak

- Semua aksi seret-lepas punya alternatif ketuk (pilih kartu, lalu pilih slot).
- Kontras teks memenuhi WCAG AA; ukuran huruf dasar besar dan dapat diperbesar.
- Semua gambar bermakna punya teks alternatif; tombol punya label.
- Gerakan dikurangi bila perangkat meminta (`prefers-reduced-motion`).
- Bahasa umpan balik membangun: tidak ada kata "salah" yang menghukum; gunakan ajakan mencoba lagi.
- Tidak ada tautan keluar, iklan, atau pelacak. Layar Tentang tidak memuat data pribadi.

---

## 12. Performa dan offline

- Target: halaman interaktif ≤ 3 detik di HP kelas menengah dengan jaringan 4G; JS awal ≤ 500 KB terkompresi.
- Muat tiap level secara malas (lazy load).
- Huruf dihosting sendiri lewat `next/font/local`, bukan dari CDN, agar bisa offline.
- Semua halaman soal adalah komponen klien (`'use client'`); localStorage hanya diakses di sisi klien (hindari ketidakcocokan hidrasi).
- Gambar sprite dimuat dengan `unoptimized` agar piksel tidak diburamkan.
- Setelah P3: service worker menyimpan semua aset untuk berjalan tanpa jaringan.

---

## 13. Pengujian

| Jenis | Cakupan |
| --- | --- |
| Unit | Pustaka pecahan; setiap pembangkit; setiap validator |
| Properti pembangkit | Tepat satu jawaban benar; distraktor unik dan salah; pecahan dalam rentang level; seed yang sama menghasilkan soal sama |
| Mesin level | Semua transisi dan syarat lulus, termasuk ulang ujian dengan soal berbeda |
| Tangan di perangkat | HP Android sungguhan, satu tablet bila ada, satu laptop; uji sentuh, suara, rotasi layar, dan keluar masuk di tengah level |
| Uji ke anak | Dua sampai tiga anak atau satu guru pada 25 Des; catat titik bingung dan soal yang salah terus |

---

## 14. Urutan implementasi dan definisi selesai

| Fase | Kerjaan | Selesai bila |
| --- | --- | --- |
| 0 | Scaffold Next.js (ekspor statis), Tailwind, token desain `desain.md`, font lokal, penyimpanan, deploy Vercel | Halaman kosong bergaya pixel tayang di tautan publik |
| 1 | Pustaka pecahan dan uji | Semua uji lulus |
| 2 | Komponen visual FractionVisual, CutTool, NumberLine, Overlay, Shelf | Setiap komponen punya halaman contoh yang bisa dicoba di HP |
| 3 | Mesin level, skor, progres, rute | Level kosong dapat dijalankan dari Pembuka sampai Skor |
| 4 | Tipe T1, T2, T8 dan Level 1 | Level 1 dapat diselesaikan dan lulus |
| 5 | Tipe T3, T4, T5 dan Level 2 dan 3 | Level 2 dan 3 dapat diselesaikan |
| 6 | Tipe T6, Level 4, Ujian Akhir | Alur P1 penuh dapat dimainkan |
| 7 | Mode Guru dan halaman Tentang | Laporan per tujuan tampil |
| 8 | Narasi audio dan poles | Semua instruksi bersuara di HP uji |
| 9 | Tipe T7 dan Level 5 (bila ada waktu) | Level 5 dapat diselesaikan |
| 10 | PWA offline | Berjalan tanpa jaringan setelah kunjungan pertama |

Urutan pemotongan bila terlambat: Level 5, PWA dan rekaman audio, laporan Mode Guru, pengayaan.

---

## 15. Keputusan terkonfirmasi

Semua usulan draft 1 telah disetujui pemilik pada 17 Des 2026.

1. Nama kerja Toko Kue Pecahan; tema kue lokal (martabak, kue lapis, bolu gulung; lihat `soal-spec.md`).
2. TypeScript.
3. Bacaan pecahan khusus: setengah, sepertiga, seperempat; selain itu "n per d".
4. Multi-profil di satu perangkat.
5. Mode Guru tanpa PIN.
6. Target JS awal 500 KB terkompresi.
7. Tombol "lewati" di latihan muncul setelah petunjuk ketiga.
8. Penggunaan AI dinyatakan di layar Tentang dan di deskripsi lomba.
9. Kerangka Next.js (App Router, ekspor statis) menggantikan Vite; gaya pixel art mobile-first mengikuti `desain.md`.
