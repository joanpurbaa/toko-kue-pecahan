# desain.md — Toko Kue Pecahan (pixel art, mobile-first)

Draft 1. Dokumen ini mengikuti `materi.md`, `arsitektur.md` dan `soal-spec.md`. Hal yang butuh konfirmasi ada di bagian 14.

## 0. Prinsip

1. **Matematika di atas kemurnian pixel.** Bagian kue harus sama besar secara eksak. Visual pecahan digambar sebagai geometri vektor presisi, lalu diberi gaya pixel (garis tepi tebal, tekstur, dither). Karakter, ikon dan tekstur adalah sprite pixel asli.
2. **Mobile-first.** Dirancang untuk layar 360 px, lalu dilebarkan ke tablet dan laptop.
3. **Full color, tapi warna bukan satu-satunya penanda.** Benar/salah, terwarnai/kosong, dan terkunci selalu punya ikon atau pola, bukan hanya warna.
4. **Ramah anak kelas 4 SD.** Target sentuh besar, teks pendek, satu aksi utama per layar, tidak ada timer yang menekan.
5. **Ringan.** Sprite kecil (total sekitar 5 KB), font di-host sendiri, tanpa library animasi.

## 1. Grid dan skala pixel

Satu pixel sprite = satu unit desain `--u`.

| Lebar layar | `--u` | Lebar konten maks |
|---|---|---|
| 320–639 px (HP) | 4 px | 100% (padding 16 px) |
| 640–1023 px (tablet) | 5 px | 640 px, di tengah |
| ≥1024 px (laptop) | 6 px | 960 px, 2 kolom di layar tertentu |

- Sprite hanya diskalakan dengan kelipatan bilangan bulat dari `--u`. Contoh: Kuki 24×24 tampil 96 px di HP, 120 px di tablet, 144 px di laptop.
- Semua gambar sprite: `image-rendering: pixelated`. Semua SVG: `shape-rendering: crispEdges`.
- Spasi memakai kelipatan `--u`: 1u, 2u, 3u, 4u, 6u, 8u.
- Radius sudut memakai "sudut bertingkat" (gaya pixel), bukan `border-radius` halus. Implementasi: `clip-path: polygon(...)` atau border-image 9-slice kecil. Jika terlalu rumit, `border-radius: 0` dengan bayangan keras `box-shadow: 0 var(--u) 0 var(--ink)`.

## 2. Palet warna

Palet sprite dan UI sama, supaya karakter menyatu dengan antarmuka.

| Token | Hex | Pakai untuk |
|---|---|---|
| `--ink` | #2A1B3D | teks utama, garis tepi, outline sprite |
| `--ink-lembut` | #5B4A72 | teks sekunder |
| `--krem` | #FFF3D9 | latar halaman |
| `--krem-gelap` | #F4DFB4 | latar kartu, kolom, piring kosong |
| `--putih` | #FFFFFF | permukaan kartu, kanvas soal |
| `--tomat` | #FF5D3A | aksen, tombol bahaya/salah (latar) |
| `--tomat-tua` | #C93A1C | teks salah di latar terang, tombol dengan teks putih |
| `--jeruk` | #FF9A3C | maskot, sorotan |
| `--mentega` | #FFD23F | bintang, tombol utama |
| `--pandan` | #3FBF6B | benar, progres (latar) |
| `--pandan-tua` | #2A8F4C | ikon benar di latar terang (≥3:1, bukan teks) |
| `--mint` | #2EC4B6 | aksen sekunder |
| `--langit` | #4EA8DE | tombol sekunder, info |
| `--langit-tua` | #2F78AE | teks putih di atasnya, tautan |
| `--anggur` | #8B5CF6 | Level 5, lencana |
| `--anggur-tua` | #5B34B8 | teks di latar terang, teks putih di atasnya |
| `--permen` | #FF7EB6 | kue lapis, hiasan |
| `--cokelat` | #8A5A32 | martabak, kayu |
| `--cokelat-tua` | #4B2E1E | kayu gelap, bayangan |
| `--abu` | #A79BB8 | terkunci, nonaktif (bukan teks penting) |

### Rasio kontras (dihitung, WCAG 2.x)

| Pasangan (teks / latar) | Rasio | Keputusan |
|---|---|---|
| ink / krem | 14,42 | dipakai untuk teks utama |
| ink / krem-gelap | 12,14 | dipakai |
| ink-lembut / krem | 7,15 | dipakai untuk teks sekunder |
| ink / mentega | 11,00 | teks tombol utama |
| ink / jeruk | 7,52 | boleh |
| ink / pandan | 6,71 | teks pada panel benar |
| ink / mint | 7,32 | boleh |
| ink / langit | 6,03 | boleh |
| ink / permen | 6,74 | boleh |
| ink / tomat | 5,20 | teks pada panel salah |
| putih / tomat | **3,05** | **dilarang untuk teks**; pakai `--tomat-tua` |
| putih / tomat-tua | 5,12 | dipakai |
| putih / anggur | **4,23** | hanya teks besar (≥24 px); pakai `--anggur-tua` |
| putih / anggur-tua | 7,99 | dipakai |
| putih / langit-tua | 4,75 | dipakai |
| putih / pandan-tua | **4,09** | hanya teks besar; pakai ink di atas `--pandan` |
| putih / ink | 15,88 | dipakai |
| tomat-tua / krem | 4,65 | teks salah di latar krem |
| pandan-tua / krem | **3,72** | hanya ikon atau teks besar |
| langit-tua / krem | **4,32** | hanya teks besar atau tautan yang digarisbawahi |

Aturan praktis: teks biasa memakai ink pada latar terang, atau putih pada ink / tomat-tua / anggur-tua / langit-tua. Teks putih di atas tomat, anggur, pandan terang tidak dipakai.

## 3. Tipografi

| Peran | Font | Ukuran HP | Catatan |
|---|---|---|---|
| Judul layar, angka besar, skor | Press Start 2P | 16–24 px | hanya teks pendek (≤ 20 karakter) dan angka |
| Teks soal, kartu materi, tombol | Pixelify Sans | 18–22 px | keterangan kecil minimal 16 px |
| Pecahan simbol (a/b) | Press Start 2P | 20–32 px | pembilang di atas garis, penyebut di bawah, rata tengah |

- Dua font ini diyakini berlisensi OFL (bebas dipakai); **verifikasi lisensi sebelum build**, simpan salinan lisensi di `public/fonts/`.
- Host sendiri lewat `next/font/local`, subset Latin, `font-display: swap`. Fallback: `ui-monospace, monospace`.
- Line-height teks bacaan 1,5. Panjang baris maksimum sekitar 40 karakter di HP.
- Press Start 2P lebar dan tinggi baris besar; jangan dipakai untuk paragraf.
- Pecahan simbol tidak dibaca "a garis miring b" oleh pembaca layar: beri `aria-label="3 per 4"` (atau "tiga perempat" untuk setengah/sepertiga/seperempat sesuai aturan bacaan di arsitektur).

## 4. Layout responsif

Pola umum satu layar: **header tipis (progres + tombol) → area konten → tombol aksi utama menempel di bawah**.

### HP (360 px)

```
+----------------------------+
| [<]  ████░░░░  ★ 12   [🔊] |  header 56px
|----------------------------|
|        (Kuki + gelembung)  |
|                            |
|     [ kanvas soal ]        |  scroll di sini
|                            |
|     [ opsi jawaban ]       |
|----------------------------|
| [      PERIKSA       ]     |  bar aksi 64px, safe-area-inset-bottom
+----------------------------+
```

### Tablet (≥640 px)
Konten di tengah, lebar 640 px. Kuki berpindah dari atas ke kiri gelembung bicara. Opsi jawaban 2 kolom.

### Laptop (≥1024 px)
Dua kolom: kiri kanvas soal (maks 560 px), kanan Kuki, petunjuk dan opsi. Peta level horizontal (jalur dengan 5 toko). Bingkai ala "layar konsol" tidak dipakai (lihat usulan di bagian 14).

### Aturan teknis
- Tinggi layar: `min-height: 100dvh`, bukan `vh`.
- `padding-bottom: env(safe-area-inset-bottom)` pada bar aksi; `viewport-fit=cover`.
- `touch-action: manipulation` pada semua tombol (hilangkan jeda 300 ms dan zoom ganda).
- Orientasi lanskap di HP: kanvas dan opsi berdampingan jika tinggi < 480 px.
- Tidak ada scroll horizontal pada 320 px. Diuji.

## 5. Komponen UI

| Komponen | Spesifikasi |
|---|---|
| Tombol utama | tinggi 56 px, latar mentega, teks ink, border 1u ink, bayangan keras 1u; ditekan: turun 1u, bayangan hilang |
| Tombol sekunder | latar langit-tua, teks putih |
| Tombol bahaya/hapus | latar tomat-tua, teks putih (hanya Mode Guru) |
| Tombol ikon | 48×48 px minimum, ikon 16×16 skala 2–3× |
| Kartu | latar putih, border 1u ink, padding 4u; judul Press Start 2P |
| Bar progres | blok bersegmen (1 blok per soal), terisi pandan, kosong krem-gelap; angka "3/8" ikut ditulis |
| Bintang | `bintang_penuh` / `bintang_kosong`; kosong tetap punya outline sehingga terbaca tanpa warna |
| Gelembung Kuki | kartu putih dengan ekor segitiga pixel; teks ≤ 2 kalimat |
| Opsi jawaban | tinggi min 56 px, lebar penuh di HP; terpilih: border tebal 2u + centang |
| Kunci level | `kunci` + garis putus-putus; tidak hanya abu-abu |
| Toast/umpan balik | muncul di atas bar aksi, bukan menutupi soal |

Status opsi: normal → dipilih (border tebal + tanda) → benar (panel pandan + `centang`) → salah (panel tomat + `silang`). Ikon selalu menyertai warna.

## 6. Aturan visual pecahan (bagian terpenting)

Semua bangun pecahan dibuat sebagai SVG vektor dengan `shape-rendering: crispEdges`, koordinat dibulatkan ke grid `--u` setelah dihitung, tanpa memengaruhi pembagian (lihat 6.5).

### 6.1 Tiga bentuk kue
- **Martabak (lingkaran)**: dibagi n sektor sama sudut. Hanya untuk n ∈ {2, 3, 4, 5, 6, 8, 10}.
- **Kue lapis (persegi panjang)**: dibagi n kolom sama lebar. Untuk n sampai 10.
- **Bolu gulung (batang)**: dibagi n ruas sama panjang. Dipakai untuk garis bilangan dan kisi desimal.

### 6.2 Gaya
- Outline kue 1u warna ink; garis pembagi 1u ink.
- **Bagian terwarnai**: diisi tekstur (`martabak` / `lapis` / `bolu`), ditambah satu ikon kecil (garis diagonal pendek) di pojok agar bisa dibedakan tanpa warna.
- **Bagian kosong**: tekstur `kosong` (titik dither pucat) di atas krem, outline putus-putus.
- Tidak memakai transparansi. Sorotan dan "hover" memakai pola dither atau garis tebal.

### 6.3 Interaksi
- Area ketuk setiap bagian minimal 48×48 px. Untuk n besar (8–10) di layar 320 px, bagian kecil boleh memakai target yang diperluas (padding tak terlihat) dan bidang pilihan bertingkat.
- Pemotongan (T1 varian potong) memakai pegangan seret besar 48 px dengan snap ke garis pembagi.

### 6.4 Pecahan senilai (T6)
Dua kue ditumpuk vertikal dengan garis bantu putus-putus tegak lurus melewati batas bagian, supaya anak bisa melihat bagian yang sama panjang.

### 6.5 Akurasi
- Hitung geometri dalam koordinat desimal, validasi pembagian sama (toleransi 0), baru dibulatkan ke grid untuk digambar. Jika pembulatan membuat bagian tampak tak sama (selisih > 1 pixel), naikkan ukuran kanvas ke kelipatan n (mis. lebar kue lapis = kelipatan n × `--u`).
- Garis bilangan: ujung 0 dan 1 serta tiap tanda di kelipatan sama lebar.
- Untuk sektor lingkaran, outline digambar setelah isi supaya tepi seragam.

## 7. Katalog aset pixel (sudah dibuat)

Semua dibuat oleh `gen_sprites.py` (Pillow), dapat dibuat ulang. File PNG berlatar transparan.

| File | Ukuran | Isi |
|---|---|---|
| `kuki.png` | 144×24 | 6 frame 24×24: netral, kedip, senang, berpikir, semangat, bintang |
| `pelanggan.png` | 240×24 | 10 pelanggan 24×24 (tiap frame satu pelanggan) |
| `ikon.png` | 17 ikon @16×16 | bintang_penuh, bintang_kosong, centang, silang, suara_on, suara_off, lampu, pisau, rumah, kunci, panah_kanan, ulang, jeda, guru, lencana_emas, lencana_perak, lencana_perunggu |
| `tekstur.png` | 5 ubin 16×16 | martabak, lapis, bolu, kosong, ubin |
| `palet-sprite.png` | – | referensi warna |
| `pratinjau.png` | – | sheet pratinjau berskala |

Urutan frame dan ikon ada pada baris judul `pratinjau.png`.

### Pemetaan pemakaian
| Situasi | Kuki | Pelanggan |
|---|---|---|
| Sambutan, materi | netral | – |
| Berpikir (soal tampil, petunjuk) | berpikir | – |
| Jawaban benar | senang | senang |
| Jawaban salah | netral + kalimat hangat | – |
| Skor 3 bintang | bintang | – |
| Sela diam (idle 10 detik) | kedip | – |
| Level 5 atau momen kejutan | semangat | – |

Pelanggan: Bu Sari, Pak Budi, Kak Rani, Dedi, Nina, Joko, Bu Ani, Pak Rahmat, Tika, Fajar (urutan sama dengan `pelanggan.png`). Dipakai bergilir di soal cerita (T8). Variasi hijab dan peci disengaja agar terasa dekat dengan anak Indonesia.

### Cara memakai di Next.js
- Salin PNG ke `public/aset/`. Tampilkan dengan `<img>` biasa atau `next/image` dengan `unoptimized` (agar tidak diburamkan).
- Potong frame dengan CSS: `background: url(/aset/kuki.png) calc(var(--frame) * -24 * var(--u)) 0 / calc(144 * var(--u)) calc(24 * var(--u))`.
- Atau gabungkan semua ke satu atlas bila perlu. Tidak wajib.

## 8. Animasi dan gerak

| Gerak | Implementasi | Durasi |
|---|---|---|
| Kuki kedip | ganti frame `kedip` 150 ms tiap 4–7 detik acak | – |
| Jawaban benar | Kuki melompat 2u, 3 langkah, `steps(3)` | 400 ms |
| Bintang muncul | skala 0→1 bertahap `steps(4)`, berurutan | 150 ms/bintang |
| Pindah layar | geser horizontal bertahap `steps(6)` | 250 ms |
| Kue terpotong | potongan bergeser 1u lalu kembali | 200 ms |

- Semua gerak memakai `steps()` agar terasa pixel.
- **`prefers-reduced-motion: reduce`**: nonaktifkan semua gerak kecuali perubahan status; bintang langsung tampil.
- Tidak ada gerak yang berkedip lebih dari 3× per detik.

## 9. Suara (P3, opsional)

WebAudio chiptune sederhana (gelombang kotak): benar (nada naik), salah (nada turun lembut), bintang (arpeggio), tombol (klik pendek). Semua dihasilkan lewat kode, **tanpa file audio**. Default mati; tombol `suara_on/off` di header menyimpan pilihan di profil. Tidak ada musik latar.

## 10. Aksesibilitas

- Teks dan kontras sesuai bagian 2. Target sentuh ≥ 48 px; jarak antar target ≥ 8 px.
- Fokus keyboard terlihat: outline 2u warna `--langit-tua` + 1u ink, offset 1u.
- Semua sprite bermakna diberi `alt` atau `aria-label`; sprite dekoratif `alt=""`.
- Pecahan dan kue diberi deskripsi teks ("kue dibagi 4 sama besar, 3 bagian terwarnai").
- Hasil jawaban diumumkan lewat `aria-live="polite"`.
- Bahasa halaman `lang="id"`.
- Tidak mengandalkan warna saja (bagian 0.3).
- Tidak ada batas waktu. Zoom teks sampai 200% tidak merusak tata letak.

## 11. Layar utama (ringkasan)

1. **Beranda/Profil**: pilih profil (avatar = salah satu pelanggan), tombol "Mulai/Lanjut", Mode Guru kecil di pojok.
2. **Peta level**: 5 toko berurutan, status (terkunci, terbuka, 1–3 bintang). Level selesai menampilkan bintang di atas toko.
3. **Materi awal/tambahan**: kartu satu per layar, Kuki menjelaskan, ilustrasi konkret → gambar → simbol, tombol "Lanjut".
4. **Soal (latihan/ujian)**: pola pada bagian 4; latihan punya tombol "Petunjuk" (tiga tingkat), ujian tidak.
5. **Hasil level**: skor 0–100, bintang, ulasan singkat miskonsepsi, "Ulangi" atau "Level berikutnya".
6. **Ujian Akhir "Hari Besar Toko"** dan layar lencana.
7. **Mode Guru**: daftar profil, skor per level, tag miskonsepsi tersering; layout tabel padat tetapi tetap terbaca di HP (kartu bertumpuk).
8. **Tentang**: kredit, pengungkapan penggunaan AI, lisensi font.

Wireframe terperinci dibuat setelah desain ini disetujui.

## 12. Implementasi di Next.js

- App Router dengan `output: 'export'`; rute `/`, `/peta`, `/level/[id]`, `/level/[id]/[tahap]`, `/ujian-akhir`, `/guru`, `/tentang`. `generateStaticParams` untuk `[id]` dan `[tahap]`.
- Semua komponen halaman soal adalah client component (`'use client'`); data soal dihasilkan di klien.
- Token warna dan `--u` sebagai CSS variables di `globals.css`; breakpoint lewat media query, bukan JS.
- Font: `next/font/local` dari `public/fonts/` atau `src/fonts/`.
- Tailwind boleh dipakai untuk tata letak; warna dan spasi pixel tetap lewat variabel di atas. Opsi lain: CSS Modules. Pilihan akhir mengikuti arsitektur.
- PWA (P3): serwist atau next-pwa, pre-cache sprite dan font.
- Aset dimuat dari `public/aset/` dengan `unoptimized` agar piksel tidak dihaluskan.

## 13. Daftar QA desain

- [ ] 320, 360, 390, 768, 1024, 1440 px: tidak ada scroll horizontal, tidak ada teks terpotong.
- [ ] Semua sprite tampak tajam (tidak buram) di layar retina dan non-retina.
- [ ] Rasio kontras setiap pasangan teks/latar ≥ 4,5:1 (teks besar ≥ 3:1).
- [ ] Bagian kue sama besar secara eksak di semua n dan bentuk.
- [ ] Setiap status benar/salah/terkunci terbaca dalam mode grayscale.
- [ ] `prefers-reduced-motion` mematikan gerak.
- [ ] Semua tombol ≥ 48×48 px; uji dengan jari anak.
- [ ] Safe-area iPhone tidak menutupi tombol Periksa.
- [ ] Berjalan offline setelah muatan pertama (jika PWA).

## 14. Butuh konfirmasi

1. **Maskot Kuki (kucing koki)**: dipakai sebagai maskot? Boleh diganti hewan lain.
2. **Pelanggan (10)**: nama dan variasi (hijab, peci) sesuai selera?
3. **Font**: Press Start 2P + Pixelify Sans. Setuju? (Lisensi akan diverifikasi.)
4. **Palet**: ada warna yang ingin diganti? Aksen utama sekarang mentega, tomat, pandan.
5. **Bingkai konsol di laptop**: tidak dipakai (menyita ruang). Mau ditambah sebagai hiasan?
6. **Suara chiptune (P3)**: dikerjakan jika waktu cukup, default mati.
7. **Kotak "sudut bertingkat"**: pakai clip-path (lebih pixel) atau cukup sudut siku + bayangan keras (lebih aman dan cepat)? Rekomendasi: sudut siku + bayangan keras.
8. **Arsitektur**: karena stack berubah ke Next.js, `arsitektur.md` sudah diperbarui (draft 3). Cek bagian 1, 2, 10, 12, 14.
