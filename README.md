# Toko Kue Pecahan

Media belajar pecahan untuk kelas 4 SD/MI (Matematika, Fase B Kurikulum Merdeka). Anak menjaga toko kue bersama Kuki si kucing koki: memotong martabak, membandingkan jatah pelanggan, menemukan kue kembar yang senilai, lalu belajar desimal dan persen.

Tagline: **Potong yang adil, hitung yang pas.**

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 95 uji, tiap spesifikasi soal diuji dengan 1000 seed
npm run build      # ekspor statis ke folder out/
```

Hasil `npm run build` ada di `out/` dan bisa diunggah ke hosting statis mana pun. Untuk Vercel: impor repo, lalu deploy tanpa pengaturan tambahan. Isi variabel `NEXT_PUBLIC_SITE_URL` dengan alamat situs (misalnya `https://toko-kue-pecahan.vercel.app`) supaya gambar pratinjau tautan (Open Graph) memakai alamat yang benar.

## Pratinjau satu halaman

`npm run preview:artifact` membuat versi satu halaman di `out-preview/` dengan rute `#nama` (misalnya `#peta`, `#level-1`). yang tidak mendukung rute per folder. Komponennya sama; `next/link` dan `next/navigation` diganti pembungkus kecil di `preview-artifact/shims/`.

## Rute

| Rute | Isi |
| --- | --- |
| `/` | Landing page untuk guru dan juri, dengan demo memotong martabak |
| `/main/` | Pilih atau buat profil pemain |
| `/main/peta/` | Peta lima toko dan Hari Besar Toko |
| `/main/level/1/` sampai `/5/` | Satu level: belajar, latihan, belajar lagi, ujian, hasil |
| `/main/ujian-akhir/` | Hari Besar Toko, 15 soal, lencana |
| `/guru/` | Mode Guru: nilai, bintang, kekeliruan tersering, ekspor CSV |
| `/tentang/` | Tujuan pembelajaran, data, pernyataan penggunaan AI, lisensi huruf |

## Struktur

```
docs/                 dokumen rancangan (copy, desain, arsitektur, soal-spec)
public/aset/          sprite pixel, logo, ikon aplikasi, gambar OG
public/fonts/         lisensi OFL kedua huruf
scripts/copy-to-ts.mjs  membangkitkan src/content/copy.generated.ts dari docs/copy.md
src/lib/fraction.ts   aritmetika pecahan, bacaan bahasa Indonesia, desimal perseratus
src/engine/           pengacak berbenih, pembangkit soal T1–T7 (+T8 cerita), validator, komposisi level
src/content/          teks (dari copy.md) dan isi level, kartu materi, kartu remedial
src/store/progress.ts profil, progres, sesi level yang bisa dilanjutkan (localStorage)
src/components/       kue, garis bilangan, kisi desimal, penampil soal, bingkai soal
src/screens/          layar profil, peta, pelari level, ujian akhir, Mode Guru
src/app/              rute Next.js (App Router, ekspor statis)
```

Teks yang tampil ke anak ditulis di `docs/copy.md`. Setelah mengubahnya, jalankan `node scripts/copy-to-ts.mjs`.

## Catatan implementasi (beda dari dokumen rancangan)

- **Mengurutkan (T4)** memakai ketuk kartu lalu otomatis masuk ke slot berikutnya; ketuk kartu di slot untuk mengembalikan. Lebih mudah di HP daripada seret, dan tetap bisa dipakai dengan papan ketik. Karena itu dnd-kit tidak dipakai.
- **Animasi** memakai CSS `steps()` saja, tanpa Framer Motion atau Three.js. Muatan JS awal sekitar 140 KB.
- **Petunjuk dan percobaan latihan** mengikuti soal-spec: jawaban salah memberi umpan balik sesuai tag dan anak mencoba lagi di soal yang sama; setelah salah dua kali petunjuk ditawarkan; setelah petunjuk ketiga muncul tombol Lewati (soal pindah ke akhir antrean sekali). Poin latihan 10, 7, 5, 3 sesuai petunjuk yang dipakai.
- **T5-baca** tidak dibangun karena tidak dipakai di komposisi level mana pun.
- **Hari Besar Toko** terbuka setelah Level 1 sampai 5 lulus, karena dua soal Level 5 menggantikan dua soal di ujian akhir.
- **Soal cerita (T8)** memakai kerangka kalimat di soal-spec bagian 3 (bukan contoh di copy.md bagian 8), maksimal 20 kata.
- **Narasi** memakai suara bawaan peramban (id-ID). Efek suara dibuat dengan WebAudio dan mati secara bawaan.

## Lisensi aset

- Press Start 2P dan Pixelify Sans: SIL Open Font License 1.1 (salinan di `public/fonts/`).
- Maskot Kuki, sepuluh pelanggan, ikon, tekstur, dan logo dibuat khusus untuk proyek ini dengan skrip Python (`scripts/gen_sprites.py` dan `scripts/gen_logo.py`).

