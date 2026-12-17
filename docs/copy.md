# copy.md — Toko Kue Pecahan

Semua teks yang tampil ke anak dan guru. Dibaca bersama `soal-spec.md` (kunci `hint.*`, `fb.*`, instruksi) dan `desain.md` (Kuki, pelanggan).

Status: DRAFT 1, 17 Des 2026.

---

## 0. Aturan penulisan

1. Sapaan **"kamu"**. Kuki berbicara pendek, hangat, tidak menghukum. Tidak ada kata "salah besar", "bodoh", "gagal".
2. Satu kalimat = satu gagasan. Maksimal 12 kata untuk instruksi, 2 kalimat untuk umpan balik.
3. Kata yang dipakai konsisten: **bagian** (bukan "potong" untuk pecahan), **pembilang** (angka atas), **penyebut** (angka bawah), **sama besar**, **kue**.
4. Pecahan dibaca: setengah, sepertiga, seperempat; selain itu "n per d" (3/4 = "tiga per empat").
5. Slot ditulis `{...}`:
   - `{p}`, `{q}` angka; `{bacaan}` bacaan pecahan; `{simbol}` pecahan tertulis.
   - `{kue}` = martabak, kue lapis, atau bolu gulung (mengikuti bentuk soal); `{nama}` = nama pelanggan; `{n}` angka umum.
6. Setiap teks yang tampil dan dibacakan memakai kunci yang sama (kunci = nama berkas audio, bila direkam).
7. Tombol: kata kerja pendek, huruf kapital di awal saja ("Periksa", bukan "PERIKSA"). Desain akan menampilkannya dengan huruf yang sesuai.

---

## 1. Antarmuka umum

### 1.1 Tombol dan label

| Kunci | Teks |
| --- | --- |
| `ui.mulai` | Mulai |
| `ui.lanjut` | Lanjut |
| `ui.lanjutBelajar` | Lanjut belajar |
| `ui.periksa` | Periksa |
| `ui.coba_lagi` | Coba lagi |
| `ui.petunjuk` | Petunjuk |
| `ui.lewati` | Lewati dulu |
| `ui.kembali` | Kembali |
| `ui.ulangi` | Ulangi level |
| `ui.level_berikut` | Level berikutnya |
| `ui.selesai` | Selesai |
| `ui.tutup` | Tutup |
| `ui.suara_nyala` | Suara nyala |
| `ui.suara_mati` | Suara mati |
| `ui.dengar_lagi` | Dengar lagi |
| `ui.kunci` | Belum terbuka |
| `ui.bintang_n` | {n} dari 3 bintang |
| `ui.soal_n` | Soal {n} dari {total} |
| `ui.hapus` | Hapus |
| `ui.batal` | Batal |
| `ui.simpan` | Simpan |
| `ui.mode_guru` | Mode Guru |
| `ui.tentang` | Tentang |

### 1.2 Beranda dan profil

| Kunci | Teks |
| --- | --- |
| `home.judul` | Toko Kue Pecahan |
| `home.sapa` | Halo, aku Kuki! Yuk jaga toko kue bareng aku. |
| `home.pilih_profil` | Siapa yang mau main? |
| `home.profil_baru` | Tambah pemain |
| `home.nama_label` | Nama kamu |
| `home.nama_placeholder` | Ketik namamu |
| `home.pilih_avatar` | Pilih temanmu |
| `home.nama_kosong` | Isi namamu dulu ya. |
| `home.hapus_tanya` | Hapus pemain {nama}? Semua bintangnya ikut hilang. |
| `home.lanjut_dari` | Lanjut dari Level {n} |

### 1.3 Peta level

| Kunci | Teks |
| --- | --- |
| `peta.judul` | Peta Toko |
| `peta.level1` | Level 1: Potong yang Adil |
| `peta.level2` | Level 2: Rak Jatah Kue |
| `peta.level3` | Level 3: Etalase Sama Besar |
| `peta.level4` | Level 4: Kue Kembar |
| `peta.level5` | Level 5: Diskon dan Persen |
| `peta.ujian_akhir` | Hari Besar Toko |
| `peta.terkunci` | Selesaikan level sebelumnya untuk membuka ini. |
| `peta.ujian_terkunci` | Selesaikan Level 1 sampai 4 dulu. |
| `peta.selesai` | Selesai |
| `peta.sedang` | Sedang dikerjakan |

### 1.4 Tahap level

| Kunci | Teks |
| --- | --- |
| `tahap.materi` | Belajar dulu |
| `tahap.latihan` | Latihan |
| `tahap.tambahan` | Belajar lagi |
| `tahap.ujian` | Ujian |
| `tahap.skor` | Hasil |
| `tahap.pembuka_latihan` | Siap latihan? Boleh pakai petunjuk, tidak ada nyawa yang hilang. |
| `tahap.pembuka_ujian` | Waktunya ujian! Tidak ada petunjuk. Kerjakan pelan-pelan, ya. |
| `tahap.pembuka_tambahan` | Ada yang perlu kita lihat lagi. Sebentar saja! |
| `tahap.pembuka_pengayaan` | Kamu sudah jago. Ini tantangan kecil! |
| `tahap.tanpa_tambahan` | Mantap, tidak ada yang perlu diulang. Langsung ke ujian! |
| `tahap.ujian_tercatat` | Jawabanmu tercatat. |

---

## 2. Kuki dan narasi

### 2.1 Sapaan dan gelembung

| Kunci | Teks |
| --- | --- |
| `kuki.sambut_pagi` | Selamat datang di toko! |
| `kuki.sambut_ulang` | Kamu balik lagi! Toko sudah siap. |
| `kuki.mulai_level` | Ayo kita mulai! |
| `kuki.semangat` | Kamu pasti bisa. |
| `kuki.sedang_diam` | Aku tunggu, ya. Tidak usah buru-buru. |
| `kuki.berpikir` | Hmm, coba lihat gambarnya lagi. |
| `kuki.nyaris` | Hampir! Tinggal sedikit lagi. |
| `kuki.istirahat` | Capek? Istirahat sebentar juga boleh. |
| `kuki.bintang3` | Tiga bintang! Kamu hebat banget! |
| `kuki.bintang2` | Dua bintang! Bagus sekali! |
| `kuki.bintang1` | Satu bintang! Terus berlatih, ya. |
| `kuki.bintang0` | Belum lulus, tapi tidak apa-apa. Kita ulangi, yuk! |

### 2.2 Pelanggan

Pelanggan muncul di soal cerita. Nama dan urutan sama dengan `pelanggan.png`.

| Urutan | Nama | Salam pembuka (`pel.salam.{nama}`) |
| --- | --- | --- |
| 1 | Bu Sari | Selamat siang! |
| 2 | Pak Budi | Halo, Kuki! |
| 3 | Kak Rani | Permisi! |
| 4 | Dedi | Hai! Aku lapar! |
| 5 | Nina | Halo! |
| 6 | Joko | Boleh pesan kue? |
| 7 | Bu Ani | Selamat sore! |
| 8 | Pak Rahmat | Assalamualaikum! |
| 9 | Tika | Hai, Kuki! |
| 10 | Fajar | Permisi, ya! |

| Kunci | Teks |
| --- | --- |
| `pel.terima_kasih.1` | Terima kasih! Enak sekali! |
| `pel.terima_kasih.2` | Wah, pas sekali. Terima kasih! |
| `pel.terima_kasih.3` | Pelayananmu hebat! |
| `pel.terima_kasih.4` | Aku puas. Sampai ketemu lagi! |

---

## 3. Kartu materi

Setiap kartu punya `judul`, `isi`, dan boleh punya `jembatan` (kalimat penghubung ke kartu berikutnya). Urutan kartu dari konkret ke gambar ke simbol.

### Level 1: Potong yang Adil

| Kunci | Teks |
| --- | --- |
| `m1.1.judul` | Kue dibagi sama besar |
| `m1.1.isi` | Satu martabak mau dibagi untuk 4 teman. Supaya adil, setiap bagian harus sama besar. |
| `m1.2.judul` | Satu bagian dari banyak bagian |
| `m1.2.isi` | Martabak ini dibagi 4 sama besar. Kita ambil 1 bagian. Kita sebut: satu dari empat bagian. |
| `m1.3.judul` | Menulis pecahan |
| `m1.3.isi` | Angka di bawah garis adalah jumlah semua bagian. Angka di atas garis adalah bagian yang diambil. Jadi 1 dari 4 ditulis 1/4. |
| `m1.4.judul` | Hati-hati: harus sama besar |
| `m1.4.isi` | Kalau potongannya tidak sama besar, itu belum pecahan. Geser garisnya sampai adil, baru kita hitung. |
| `m1.istilah.pembilang` | Pembilang: angka di atas garis. |
| `m1.istilah.penyebut` | Penyebut: angka di bawah garis. |

### Level 2: Rak Jatah Kue

| Kunci | Teks |
| --- | --- |
| `m2.1.judul` | Dibagi lebih banyak, potongan makin kecil |
| `m2.1.isi` | Satu kue dibagi 2, tiap bagian besar. Dibagi 4, tiap bagian lebih kecil. Dibagi 8, tiap bagian kecil sekali. |
| `m2.2.judul` | Pembilangnya sama, penyebutnya beda |
| `m2.2.isi` | 1/2, 1/3, dan 1/4 sama-sama mengambil satu bagian. Yang berbeda ukuran bagiannya. |
| `m2.3.judul` | Mana yang lebih besar? |
| `m2.3.isi` | Untuk 1/2 dan 1/4, tumpuk gambarnya. Satu bagian dari 1/2 lebih besar daripada satu bagian dari 1/4. Jadi 1/2 lebih besar. |
| `m2.4.judul` | Garis bilangan |
| `m2.4.isi` | Garis ini dari 0 sampai 1 kue utuh. Pecahan yang lebih besar letaknya lebih ke kanan. |

### Level 3: Etalase Sama Besar

| Kunci | Teks |
| --- | --- |
| `m3.1.judul` | Penyebutnya sama |
| `m3.1.isi` | Kalau penyebutnya sama, semua potongan sama besar. Kita tinggal menghitung berapa potongan yang diambil. |
| `m3.2.judul` | Banyak potongan menentukan |
| `m3.2.isi` | 3/8 artinya 3 potongan. 5/8 artinya 5 potongan. Potongannya sama besar, jadi 5/8 lebih besar. |
| `m3.3.judul` | Mengurutkan |
| `m3.3.isi` | Susun pecahan dari yang paling kecil ke paling besar, atau sebaliknya. Lihat jumlah potongannya. |
| `m3.4.judul` | Garis bilangan dibagi sama besar |
| `m3.4.isi` | Garis dibagi 8 loncatan yang sama. 3/8 artinya loncat 3 kali dari 0. |

### Level 4: Kue Kembar

| Kunci | Teks |
| --- | --- |
| `m4.1.judul` | Dua pecahan, nilai yang sama |
| `m4.1.isi` | Satu kue dibagi 2, kita ambil 1 bagian. Kue yang sama dibagi 4, kita ambil 2 bagian. Jumlah kuenya sama! |
| `m4.2.judul` | Pecahan senilai |
| `m4.2.isi` | 1/2 sama nilainya dengan 2/4 dan 4/8. Angkanya beda, nilainya sama. |
| `m4.3.judul` | Cara membuat pecahan senilai |
| `m4.3.isi` | Kalikan pembilang dan penyebut dengan angka yang sama. Contoh: 1/2 dikali 2 di atas dan di bawah menjadi 2/4. |
| `m4.4.judul` | Jangan menambah |
| `m4.4.isi` | Menambah angka yang sama di atas dan di bawah tidak menjaga nilai. 1/2 jadi 2/3 itu sudah beda. Kita pakai kali. |

### Level 5: Diskon dan Persen

| Kunci | Teks |
| --- | --- |
| `m5.1.judul` | Kotak berisi 10 |
| `m5.1.isi` | Kue ini terbagi 10 sama besar. 3 bagian terwarna artinya 3/10. Kita tulis juga 0,3. |
| `m5.2.judul` | Kotak berisi 100 |
| `m5.2.isi` | Dibagi 100 sama besar, 25 bagian terwarna adalah 25/100. Kita tulis 0,25. |
| `m5.3.judul` | Persen |
| `m5.3.isi` | Persen berarti per seratus. 25/100 sama dengan 25%. |
| `m5.4.judul` | Diskon di toko |
| `m5.4.isi` | Diskon 50% artinya harga dikurangi 50 dari setiap 100. Itu sama dengan setengah. |

### Kartu pengayaan (satu per level, tampil bila tidak ada kesalahan tag)

| Kunci | Teks |
| --- | --- |
| `p1.isi` | Tantangan! Bisakah kamu membagi satu kue menjadi 6 bagian yang sama besar dengan 3 potongan lurus? Coba pikirkan dulu. |
| `p2.isi` | Tantangan! Kalau 1/3 lebih besar dari 1/5, mana yang lebih besar: 1/8 atau 1/10? Tulis alasannya. |
| `p3.isi` | Tantangan! Urutkan 5/9, 2/9, 8/9, dan 7/9 dari terkecil. Lalu cari yang letaknya di tengah. |
| `p4.isi` | Tantangan! Cari tiga pecahan yang senilai dengan 1/3. |
| `p5.isi` | Tantangan! Tulis 0,5 sebagai pecahan dan persen. Sebutkan satu hal di toko yang berukuran setengah. |

---

## 4. Instruksi soal (20)

Instruksi tetap per varian dan dibacakan (`narasi`).

| Kunci | Teks |
| --- | --- |
| `ins.T1.warnai` | Warnai {bacaan} bagian kue. |
| `ins.T1.potong` | Potong kue jadi {q} bagian sama besar. Lalu warnai {p} bagian. |
| `ins.T1.perbaiki` | Geser garis sampai semua bagian sama besar. Lalu pilih pecahan bagian yang berwarna. |
| `ins.T1.bagi_lagi` | Bagi tiap bagian jadi {m}. Lalu pilih pecahan yang sama nilainya. |
| `ins.T2.a` | Pilih pecahan yang menunjukkan bagian berwarna. |
| `ins.T2.bukan` | Apakah ini pecahan? Pilih jawabanmu. |
| `ins.T2.c` | Tulis pecahan untuk bagian berwarna. |
| `ins.T2.d` | Dengarkan, lalu pilih yang cocok. |
| `ins.T3.ketuk` | Ketuk kue yang jatahnya lebih besar. |
| `ins.T3.simbol` | Bandingkan dua pecahan ini. Pilih lebih besar, lebih kecil, atau sama. |
| `ins.T4.urut` | Urutkan pecahan dari yang {arah}. |
| `ins.T5.seret` | Seret penanda ke {simbol} pada garis. |
| `ins.T5.baca` | Pecahan apa yang ditunjuk titik ini? |
| `ins.T5.senilai` | Seret penanda ke pecahan yang sama nilainya dengan {simbol}. |
| `ins.T6.a` | Cocokkan gambar dengan pecahannya. |
| `ins.T6.b` | Lengkapi angka yang hilang. |
| `ins.T6.c` | Pilih pecahan yang sama nilainya dengan {simbol}. |
| `ins.T7.a` | Warnai kotak sesuai {tujuan}. |
| `ins.T7.b` | Lihat kotak yang berwarna. Pilih {tujuan} yang benar. |
| `ins.T7.c` | Ubah {asal} menjadi {tujuan}. |

Slot: `{arah}` = "paling kecil ke paling besar" atau "paling besar ke paling kecil". `{tujuan}` = pecahan, desimal, atau persen. `{asal}` = bentuk awal.

Pilihan tetap:

| Kunci | Teks |
| --- | --- |
| `opt.bukan_pecahan` | Bukan pecahan |
| `opt.pecahan` | Pecahan |
| `opt.lebih_besar` | Lebih besar |
| `opt.lebih_kecil` | Lebih kecil |
| `opt.sama` | Sama |
| `opt.pembilang` | Pembilang |
| `opt.penyebut` | Penyebut |
| `opt.tumpuk` | Tumpuk |
| `opt.bagi_jadi` | Bagi tiap bagian jadi {m} |
| `opt.pisau` | Pisau |

---

## 5. Petunjuk 3 tingkat (60)

Tingkat 1 arahan umum; tingkat 2 keterangan saat bagian gambar disorot; tingkat 3 contoh langkah pertama.

| Kunci | Teks |
| --- | --- |
| `hint.T1.warnai.1` | Penyebut menunjukkan jumlah bagian yang sama besar. |
| `hint.T1.warnai.2` | Lihat angka yang disorot. Warnai sebanyak itu. |
| `hint.T1.warnai.3` | Aku warnai satu bagian untukmu. Lanjutkan sisanya. |
| `hint.T1.potong.1` | Angka bawah menunjukkan jumlah bagian kue. |
| `hint.T1.potong.2` | Geser pisau sampai kue punya {q} bagian. |
| `hint.T1.potong.3` | Aku potong kuenya jadi {q}. Sekarang warnai {p} bagian. |
| `hint.T1.perbaiki.1` | Semua bagian harus sama besar. |
| `hint.T1.perbaiki.2` | Bagian yang disorot masih terlalu besar atau terlalu kecil. |
| `hint.T1.perbaiki.3` | Aku geser satu garis. Lanjutkan sisanya. |
| `hint.T1.bagi_lagi.1` | Setelah dibagi, jumlah bagian bertambah. |
| `hint.T1.bagi_lagi.2` | Hitung bagian di kue sebelum dan sesudah dibagi. |
| `hint.T1.bagi_lagi.3` | Aku bagi tiap bagian. Sekarang hitung semua bagian dan bagian berwarna. |
| `hint.T2.a.1` | Pecahan = bagian berwarna per semua bagian. |
| `hint.T2.a.2` | Hitung semua bagian (disorot). Lalu hitung yang berwarna. |
| `hint.T2.a.3` | Ada {q} bagian semuanya. Berapa yang berwarna? |
| `hint.T2.bukan.1` | Periksa apakah semua bagian sama besar. |
| `hint.T2.bukan.2` | Bandingkan bagian yang disorot dengan yang lain. |
| `hint.T2.bukan.3` | Bagian ini lebih besar dari yang lain. Jadi belum pecahan. |
| `hint.T2.c.1` | Angka atas: bagian berwarna. Angka bawah: semua bagian. |
| `hint.T2.c.2` | Hitung bagian berwarna di kotak atas, semua bagian di kotak bawah. |
| `hint.T2.c.3` | Semua bagian ada {q}. Isi dulu kotak bawah dengan {q}. |
| `hint.T2.d.1` | Dengarkan angkanya. Angka pertama di atas, angka kedua di bawah. |
| `hint.T2.d.2` | Putar suaranya lagi. Cocokkan dengan gambar. |
| `hint.T2.d.3` | Dengar: "{bacaan}". Cari yang bagian beratnya {p} dari {q}. |
| `hint.T3.ketuk.1` | Lihat besar potongan, bukan angkanya saja. |
| `hint.T3.ketuk.2` | Bandingkan dua potongan yang disorot. |
| `hint.T3.ketuk.3` | Aku tumpuk kedua potongan. Mana yang lebih panjang? |
| `hint.T3.simbol.1` | Bayangkan dua kue sama besar. Lihat tiap potongannya. |
| `hint.T3.simbol.2` | Tekan Tumpuk untuk membandingkan. |
| `hint.T3.simbol.3` | Aku tumpuk gambarnya. Mana yang menutupi lebih banyak? |
| `hint.T4.urut.1` | Bandingkan dua pecahan dulu, lalu susun. |
| `hint.T4.urut.2` | Mulai dari yang paling kecil atau besar, sesuai perintah. |
| `hint.T4.urut.3` | Aku tempatkan satu kartu. Lanjutkan sisanya. |
| `hint.T5.seret.1` | Hitung loncatan dari 0. |
| `hint.T5.seret.2` | Tanda yang disorot adalah tempat pembilang dihitung. |
| `hint.T5.seret.3` | Garis dibagi {q} loncatan. Loncat {p} kali dari 0. |
| `hint.T5.baca.1` | Hitung loncatan dari 0 sampai titik. |
| `hint.T5.baca.2` | Hitung loncatan yang disorot. Itu pembilangnya. |
| `hint.T5.baca.3` | Semua loncatan ada {q}. Titik ada di loncatan ke berapa? |
| `hint.T5.senilai.1` | Pecahan senilai letaknya di titik yang sama. |
| `hint.T5.senilai.2` | Lihat tanda yang sejajar di kedua garis. |
| `hint.T5.senilai.3` | {simbol} berada di tanda ini. Seret ke sana. |
| `hint.T6.a.1` | Hitung semua bagian dan bagian berwarna di tiap gambar. |
| `hint.T6.a.2` | Lihat dua gambar yang disorot. Apakah luas warnanya sama? |
| `hint.T6.a.3` | Aku cocokkan satu pasangan. Coba sisanya. |
| `hint.T6.b.1` | Kalikan atas dan bawah dengan angka yang sama. |
| `hint.T6.b.2` | Pembilang dan penyebut dikali berapa? Lihat panah. |
| `hint.T6.b.3` | {q} menjadi {r}. Jadi kalikan dengan {m}. Lakukan juga untuk {p}. |
| `hint.T6.c.1` | Cari yang dikalikan sama di atas dan bawah. |
| `hint.T6.c.2` | Coba tumpuk gambar kedua pecahan. |
| `hint.T6.c.3` | Aku coret satu jawaban yang pasti bukan. |
| `hint.T7.a.1` | Kotak ini terbagi {q} sama besar. |
| `hint.T7.a.2` | Satu baris berisi 10 kotak. |
| `hint.T7.a.3` | Aku warnai 10 kotak pertama. Lanjutkan sisanya. |
| `hint.T7.b.1` | Hitung kotak berwarna dari semua kotak. |
| `hint.T7.b.2` | Hitung baris penuh dan kotak sisa. |
| `hint.T7.b.3` | Ada {p} kotak berwarna dari {q}. Tulis sebagai pecahan dulu. |
| `hint.T7.c.1` | Per seratus sama dengan persen. |
| `hint.T7.c.2` | Geser koma dua tempat untuk mengubah desimal menjadi persen. |
| `hint.T7.c.3` | Contoh: 0,25 sama dengan 25 per 100, yaitu 25%. Coba yang ini. |
| `hint.T8.1` | Baca ceritanya pelan-pelan. Apa yang ditanyakan pelanggan? |
| `hint.T8.2` | Garis bawahi angka dan bagian kue yang penting. |
| `hint.T8.3` | Aku tunjukkan gambar yang cocok dengan ceritanya. |

---

## 6. Umpan balik

### 6.1 Benar (kumpulan bersama; rotasi, tidak sama berturut-turut)

| Kunci | Teks |
| --- | --- |
| `fb.benar.1` | Tepat sekali! |
| `fb.benar.2` | Betul! Kuenya adil. |
| `fb.benar.3` | Hebat! |
| `fb.benar.4` | Mantap, kamu paham! |
| `fb.benar.5` | Benar! Lanjut, yuk. |
| `fb.benar.6` | Keren! Pelanggan senang. |
| `fb.benar.7` | Pas! |
| `fb.benar.8` | Wah, cepat sekali berpikirnya! |
| `fb.benar.9` | Bagus! Kamu teliti. |
| `fb.benar.10` | Betul sekali! |
| `fb.benar.T8.1` | Pesanan {nama} sudah benar! |
| `fb.benar.T8.2` | {nama} puas dengan kuenya! |

### 6.2 Salah dengan tag

Setiap tag punya dua variasi (a dan b). Pesan menunjuk bagian gambar yang disorot.

| Kunci | Teks |
| --- | --- |
| `fb.tertukar.a` | Angka bawah adalah jumlah semua bagian. Angka atas adalah bagian yang diambil. Coba lagi, ya. |
| `fb.tertukar.b` | Sepertinya angkanya tertukar. Bawah = semua bagian. Atas = bagian yang diambil. |
| `fb.bagian_vs_bagian.a` | Penyebut menghitung semua bagian, bukan hanya yang tidak berwarna. |
| `fb.bagian_vs_bagian.b` | Hitung semua bagian dulu, termasuk yang berwarna. |
| `fb.bagian_tak_sama.a` | Pecahan hanya berlaku kalau semua bagian sama besar. Coba geser garisnya. |
| `fb.bagian_tak_sama.b` | Bagian yang disorot belum sama besar dengan yang lain. |
| `fb.penyebut_besar_pecahan_besar.a` | Dibagi lebih banyak bagian, tiap bagian jadi lebih kecil. |
| `fb.penyebut_besar_pecahan_besar.b` | Coba tumpuk gambarnya. Bagian mana yang lebih besar? |
| `fb.urut_terbalik.a` | Periksa lagi arah urutannya. Dari mana ke mana? |
| `fb.urut_terbalik.b` | Urutannya kebalik. Baca lagi perintahnya. |
| `fb.angka_terpisah.a` | Penyebutnya sama, jadi potongan sama besar. Yang beda adalah banyaknya potongan. |
| `fb.angka_terpisah.b` | Bandingkan banyak potongan yang diambil, bukan angka bawahnya. |
| `fb.garis_off_by_one.a` | Hitung loncatan dari 0, bukan hitung tanda 0 sebagai tanda pertama. |
| `fb.garis_off_by_one.b` | Mulai dari 0, lalu loncat satu per satu. |
| `fb.senilai_angka_beda.a` | Angka berbeda belum tentu nilainya berbeda. Tumpuk gambarnya. |
| `fb.senilai_angka_beda.b` | Coba tumpuk kedua kue. Apakah luas warnanya sama? |
| `fb.senilai_menambah.a` | Senilai dibuat dengan mengalikan, bukan menambah. |
| `fb.senilai_menambah.b` | Kalau ditambah di atas dan bawah, nilainya berubah. Kita pakai kali. |
| `fb.senilai_satu_sisi.a` | Pembilang dan penyebut harus dikali dengan angka yang sama. |
| `fb.senilai_satu_sisi.b` | Kamu mengalikan satu angka saja. Kalikan keduanya. |
| `fb.desimal_nol_depan.a` | Hitung angka setelah koma. Persepuluhan satu angka, perseratusan dua angka. |
| `fb.desimal_nol_depan.b` | Periksa lagi letak nolnya di belakang koma. |
| `fb.desimal_nol_belakang.a` | Nol di akhir desimal tidak mengubah nilai. 0,10 sama dengan 0,1. |
| `fb.desimal_nol_belakang.b` | 0,1 dan 0,10 memenuhi jumlah kotak yang sama. |
| `fb.persen_salah_geser.a` | Persen berarti per seratus. 0,25 sama dengan 25 per 100. |
| `fb.persen_salah_geser.b` | Geser koma dua tempat ke kanan untuk jadi persen. |

### 6.3 Salah tanpa tag (umum)

| Kunci | Teks |
| --- | --- |
| `fb.umum.a` | Belum pas. Coba lihat gambarnya lagi. |
| `fb.umum.b` | Hampir! Tidak apa-apa, coba lagi. |
| `fb.umum.c` | Hmm, belum tepat. Mau pakai petunjuk? |

### 6.4 Tawaran otomatis dan ujian

| Kunci | Teks |
| --- | --- |
| `fb.tawar_petunjuk` | Mau aku bantu dengan petunjuk? |
| `fb.lewati_tawar` | Soal ini sulit? Kamu boleh lewati dulu. |
| `fb.ujian_tercatat` | Jawabanmu tercatat. |
| `fb.ujian_lanjut` | Lanjut ke soal berikutnya. |

---

## 7. Kartu belajar lagi (remedial, 13)

Satu kartu per tag. Format: sapaan, penjelasan, contoh singkat, ajakan.

| Kunci | Teks |
| --- | --- |
| `r.tertukar.judul` | Atas dan bawah |
| `r.tertukar.isi` | Angka bawah adalah jumlah semua bagian kue. Angka atas adalah bagian yang kita ambil. Satu dari empat ditulis 1/4, bukan 4/1. |
| `r.bagian_vs_bagian.judul` | Hitung semua bagian |
| `r.bagian_vs_bagian.isi` | Penyebut menghitung semua bagian, termasuk yang berwarna. Kue dibagi 5, 2 berwarna: pecahannya 2/5, bukan 2/3. |
| `r.bagian_tak_sama.judul` | Bagian harus adil |
| `r.bagian_tak_sama.isi` | Pecahan hanya berlaku kalau semua bagian sama besar. Kalau tidak sama, geser garisnya sampai adil. |
| `r.penyebut_besar.judul` | Banyak bagian, kecil bagiannya |
| `r.penyebut_besar.isi` | Kue yang dibagi 8 punya bagian lebih kecil daripada yang dibagi 4. Jadi 1/8 lebih kecil daripada 1/4. |
| `r.urut_terbalik.judul` | Cek arah urutan |
| `r.urut_terbalik.isi` | Baca perintahnya: dari kecil ke besar, atau dari besar ke kecil. Lalu tandai bagian paling kecil dan paling besar. |
| `r.angka_terpisah.judul` | Penyebut sama |
| `r.angka_terpisah.isi` | Kalau penyebut sama, potongan sama besar. 3/8 dan 5/8: 5 potongan lebih banyak daripada 3 potongan. |
| `r.garis_off_by_one.judul` | Hitung loncatan |
| `r.garis_off_by_one.isi` | Pada garis bilangan, mulai dari 0 lalu loncat. Titik 3/8 berada setelah 3 loncatan, bukan di tanda ke-3. |
| `r.angka_beda.judul` | Angka beda, nilai sama |
| `r.angka_beda.isi` | 1/2 dan 2/4 angkanya beda, tetapi luas warnanya sama. Tumpuk gambarnya untuk melihat. |
| `r.menambah.judul` | Kali, bukan tambah |
| `r.menambah.isi` | 1/2 kali 2 di atas dan bawah jadi 2/4, sama nilai. 1/2 tambah 1 di atas dan bawah jadi 2/3, beda nilai. |
| `r.satu_sisi.judul` | Kali keduanya |
| `r.satu_sisi.isi` | Pecahan senilai butuh pembilang dan penyebut dikali angka yang sama. Kali satu sisi saja mengubah nilainya. |
| `r.nol_depan.judul` | Posisi di belakang koma |
| `r.nol_depan.isi` | Satu angka setelah koma = persepuluhan: 3/10 = 0,3. Dua angka = perseratusan: 3/100 = 0,03. |
| `r.nol_belakang.judul` | Nol di belakang |
| `r.nol_belakang.isi` | 0,1 artinya 1/10. 0,10 artinya 10/100. Keduanya sama besar, jadi nilainya sama. |
| `r.persen_geser.judul` | Persen dan desimal |
| `r.persen_geser.isi` | Persen berarti per seratus. 0,25 adalah 25/100, yaitu 25%. Geser koma dua tempat. |
| `r.penutup` | Sudah ingat? Yuk coba lagi. |

---

## 8. Soal cerita pelanggan (T8)

Kerangka berslot dirakit oleh mesin. Slot: `{nama}`, `{kue}`, `{bacaan}`, `{simbol}`, `{n}`.

### 8.1 Level 1 (membaca pecahan)

| Kunci | Teks |
| --- | --- |
| `t8.l1.a` | {nama} membeli satu {kue}. Kuenya dibagi {q} sama besar. {nama} makan {p} bagian. Bagian apa yang {nama} makan? |
| `t8.l1.b` | {nama} dapat satu {kue} dengan {q} potong sama besar. Tinggal {p} potong. Berapa pecahan yang tersisa? |
| `t8.l1.c` | Pesanan {nama}: warnai {bacaan} bagian {kue}. Yang mana yang benar? |
| `t8.l1.d` | {nama} bilang: aku mau {bacaan} {kue}. Pilih gambar yang cocok. |

### 8.2 Level 2 (bandingkan pembilang satu)

| Kunci | Teks |
| --- | --- |
| `t8.l2.a` | {nama} mau bagian {kue} yang paling besar. Pilih antara {simbol1} dan {simbol2}. Mana yang lebih besar? |
| `t8.l2.b` | {nama} dan {nama2} berbagi {kue}. {nama} dapat {simbol1}, {nama2} dapat {simbol2}. Siapa yang dapat lebih banyak? |
| `t8.l2.c` | Di rak ada tiga {kue}. Bagiannya {simbol1}, {simbol2}, dan {simbol3}. Urutkan dari yang terkecil. |

### 8.3 Level 3 (bandingkan penyebut sama)

| Kunci | Teks |
| --- | --- |
| `t8.l3.a` | Di etalase ada dua {kue} sama besar. {nama} dapat {simbol1}, {nama2} dapat {simbol2}. Siapa yang dapat lebih banyak? |
| `t8.l3.b` | {nama} makan {simbol1} {kue}. {nama2} makan {simbol2}. Siapa yang makan lebih sedikit? |
| `t8.l3.c` | Pelanggan mau urutan potongan dari paling sedikit ke paling banyak: {simbol1}, {simbol2}, {simbol3}. Susun. |

### 8.4 Level 4 (pecahan senilai)

| Kunci | Teks |
| --- | --- |
| `t8.l4.a` | {nama} mau {simbol}. Di etalase ada {simbol2}. Apakah nilainya sama? |
| `t8.l4.b` | {nama} membeli {simbol} bolu. Pilih pecahan lain yang sama banyaknya. |
| `t8.l4.c` | {nama} dan {nama2} membeli kue yang sama besar. {nama} makan {simbol1}, {nama2} makan {simbol2}. Siapa yang makan lebih banyak, atau sama? |

### 8.5 Level 5 (desimal dan persen)

| Kunci | Teks |
| --- | --- |
| `t8.l5.a` | Toko memberi diskon {persen}. Berapa pecahan dan desimalnya? |
| `t8.l5.b` | {nama} membayar {desimal} dari harga kue. Itu berapa persen? |
| `t8.l5.c` | Kotak kue terisi {p} dari 100. Tulis sebagai desimal. |

---

## 9. Layar hasil

| Kunci | Teks |
| --- | --- |
| `skor.judul` | Hasilmu |
| `skor.nilai` | Nilai: {n} |
| `skor.lulus` | Level selesai! |
| `skor.belum_lulus` | Belum lulus. Ulangi dulu, ya. |
| `skor.ringkas_kuat` | Kamu sudah kuat di: {daftar}. |
| `skor.ringkas_latih` | Perlu latihan lagi di: {daftar}. |
| `skor.tujuan0` | membaca bagian kue |
| `skor.tujuan1` | membandingkan pecahan berpembilang satu |
| `skor.tujuan2` | membandingkan penyebut sama |
| `skor.tujuan3` | pecahan senilai |
| `skor.tujuan4` | desimal |
| `skor.tujuan5` | persen |
| `skor.ulasan_judul` | Soal yang perlu dilihat lagi |
| `skor.ulasan_item` | Soal {n}: jawabanmu {jawab}. Jawaban yang tepat: {benar}. |

### Ujian Akhir dan lencana

| Kunci | Teks |
| --- | --- |
| `akhir.judul` | Hari Besar Toko |
| `akhir.pembuka` | Hari ini toko ramai! Layani semua pelanggan dengan 15 soal. Kamu pasti bisa. |
| `akhir.selesai` | Toko tutup. Kerja bagus! |
| `lencana.emas` | Pemilik Toko Pecahan |
| `lencana.perak` | Pemilik Toko |
| `lencana.perunggu` | Penjual Magang |
| `lencana.emas_isi` | Nilai 80 ke atas. Kamu ahli pecahan! |
| `lencana.perak_isi` | Nilai 70 ke atas. Hebat sekali! |
| `lencana.perunggu_isi` | Kamu sudah menyelesaikan ujian. Terus latihan, ya! |

---

## 10. Mode Guru

| Kunci | Teks |
| --- | --- |
| `guru.judul` | Mode Guru |
| `guru.intro` | Lihat kemajuan tiap anak. Data hanya tersimpan di perangkat ini. |
| `guru.pilih` | Pilih anak |
| `guru.kolom_level` | Level |
| `guru.kolom_nilai` | Nilai |
| `guru.kolom_bintang` | Bintang |
| `guru.kolom_percobaan` | Percobaan |
| `guru.tag_sering` | Kesalahan yang sering muncul |
| `guru.tag_kosong` | Belum ada kesalahan tercatat. |
| `guru.reset` | Hapus data anak ini |
| `guru.reset_tanya` | Hapus semua data {nama}? Tindakan ini tidak bisa dibatalkan. |
| `guru.ekspor` | Simpan laporan |
| `guru.tag.tertukar` | Membalik pembilang dan penyebut |
| `guru.tag.bagian_vs_bagian` | Penyebut dihitung dari bagian tak berwarna |
| `guru.tag.bagian_tak_sama` | Bagian tak sama dianggap pecahan |
| `guru.tag.penyebut_besar_pecahan_besar` | Penyebut besar dianggap pecahan besar |
| `guru.tag.urut_terbalik` | Urutan terbalik |
| `guru.tag.angka_terpisah` | Pembilang dan penyebut dipandang terpisah |
| `guru.tag.garis_off_by_one` | Salah hitung tanda garis bilangan |
| `guru.tag.senilai_angka_beda` | Angka beda dianggap nilai beda |
| `guru.tag.senilai_menambah` | Membuat senilai dengan menambah |
| `guru.tag.senilai_satu_sisi` | Mengalikan satu sisi saja |
| `guru.tag.desimal_nol_depan` | Salah letak nol di desimal |
| `guru.tag.desimal_nol_belakang` | 0,1 dan 0,10 dianggap beda |
| `guru.tag.persen_salah_geser` | Salah geser koma ke persen |
| `guru.tag.acak` | Tebakan tanpa pola |

---

## 11. Tentang

| Kunci | Teks |
| --- | --- |
| `tentang.judul` | Tentang Toko Kue Pecahan |
| `tentang.tujuan` | Media belajar pecahan untuk kelas 4 SD/MI, Fase B Kurikulum Merdeka. Satu mata pelajaran, satu kelas: Matematika, pecahan. |
| `tentang.cara` | Setiap level punya urutan: belajar, latihan, belajar lagi, ujian, hasil. |
| `tentang.data` | Tidak ada akun. Kemajuan tersimpan di perangkat ini saja. Tidak ada data yang dikirim ke mana pun. |
| `tentang.ai` | Pembuatan media ini dibantu AI (Claude, Anthropic) untuk perancangan dan penulisan kode. Isi pembelajaran, keputusan desain, dan pengujian dilakukan oleh pembuat. |
| `tentang.kredit` | Pembuat: Joan. Maskot dan karakter dibuat khusus untuk media ini. |
| `tentang.font` | Huruf: Press Start 2P dan Pixelify Sans (lisensi OFL, salinan ada di folder fonts). |
| `tentang.versi` | Versi {n} |

---

## 12. Aksesibilitas (label baca layar)

| Kunci | Teks |
| --- | --- |
| `a11y.kue` | Kue dibagi {q} sama besar, {p} bagian berwarna. |
| `a11y.kue_tak_sama` | Kue dibagi {q} bagian, ukurannya tidak sama. |
| `a11y.bagian_warna` | Bagian berwarna |
| `a11y.bagian_kosong` | Bagian kosong |
| `a11y.pecahan` | {bacaan} |
| `a11y.garis_bilangan` | Garis bilangan dari 0 sampai 1, dibagi {q} sama besar. |
| `a11y.penanda` | Penanda di {bacaan}. |
| `a11y.kisi` | Kisi {q} kotak, {p} berwarna. |
| `a11y.progres` | Soal {n} dari {total}. |
| `a11y.benar` | Jawaban benar. |
| `a11y.salah` | Jawaban belum tepat. |
| `a11y.level_kunci` | Level terkunci. |
| `a11y.kuki` | Kuki, kucing koki. |

---

## 13. Pesan sistem

| Kunci | Teks |
| --- | --- |
| `sys.simpan_gagal` | Kemajuan tidak bisa disimpan di peramban ini. Kamu tetap bisa bermain. |
| `sys.suara_tak_ada` | Suara tidak tersedia di perangkat ini. Kamu tetap bisa membaca. |
| `sys.offline` | Kamu sedang tidak tersambung. Toko tetap bisa dimainkan. |
| `sys.muat` | Sebentar, kuenya sedang dipanggang… |
| `sys.error` | Ada yang tidak beres. Muat ulang halaman, ya. |
| `sys.tidak_ditemukan` | Halaman tidak ketemu. Kembali ke toko? |

---

## 14. Hitungan kunci

| Kelompok | Jumlah |
| --- | --- |
| Antarmuka umum (1) | sekitar 55 |
| Kuki dan pelanggan (2) | 26 |
| Kartu materi dan pengayaan (3) | 47 |
| Instruksi dan pilihan (4) | 30 |
| Petunjuk (5) | 60 + 3 (T8) |
| Umpan balik (6) | 45 |
| Kartu belajar lagi (7) | 27 |
| Soal cerita T8 (8) | 16 |
| Layar hasil dan lencana (9) | 23 |
| Mode Guru (10) | 26 |
| Tentang (11) | 8 |
| Aksesibilitas dan sistem (12–13) | 19 |

Total sekitar 385 kunci (termasuk 10 salam pelanggan).

## 15. Butuh konfirmasi

1. Gaya Kuki: apakah sudah pas hangat dan singkat, atau mau lebih lucu atau lebih serius?
2. Salam pelanggan: ada yang berpotensi tidak cocok (misalnya salam Assalamualaikum untuk Pak Rahmat)? Boleh diganti.
3. Teks `tentang.ai`: pastikan kalimatnya sesuai ketentuan lomba soal penggunaan AI sebelum dipakai di deskripsi.
4. Kartu pengayaan: pertanyaan tantangan di Level 1 (membagi 6 bagian dengan 3 potongan lurus) agak sulit; mau diganti yang lebih mudah?
5. Bahasa: sudah cukup baku untuk juri, tapi tetap akrab untuk anak?
6. Bacaan pecahan: "1/10" dibaca "satu per sepuluh", "7/100" dibaca "tujuh per seratus". Setuju?
7. Kartu belajar lagi hanya 13 (tanpa tag `acak`); soal yang salah karena tebakan tidak memicu kartu.
8. Catatan teknis: teks mengandung slot `{nama2}`, `{simbol1..3}`, `{persen}`, `{desimal}`, `{daftar}`, `{jawab}`, `{benar}`, `{r}`, `{m}` yang harus disediakan pembangkit; daftar slot per kunci perlu diisi saat implementasi.
