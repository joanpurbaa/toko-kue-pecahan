# soal-spec.md — Spesifikasi soal Toko Kue Pecahan

Dokumen ini mendefinisikan **bagaimana setiap soal dibangkitkan, ditampilkan, divalidasi, dan diberi umpan balik**. Baca bersama `materi.md` (isi pembelajaran dan komposisi level) dan `arsitektur.md` (kontrak mesin soal). Teks yang tampil ke anak ada di `copy.md`; dokumen ini hanya menyebut kunci teks dan maksud pesannya.

Status: DRAFT 1, 17 Des 2026. Penanda **[KONFIRMASI]** = asumsi baru yang belum disetujui pemilik.

---

## 0. Konvensi

| Istilah | Arti |
| --- | --- |
| Spesifikasi soal | Baris data di level yang berisi tipe, varian, kesulitan, tujuan, dan tag uji (bukan soal jadi) |
| Soal jadi | Hasil pembangkit dari spesifikasi dan seed |
| Tipe | T1 sampai T8 |
| Varian | Cara main berbeda di dalam satu tipe, ditulis dengan huruf kecil, misalnya T2-a |
| TP | Kode tujuan 0 sampai 5 menurut `materi.md` |
| Tag | Kode miskonsepsi pada bagian 2 |
| Keseluruhan | Satu kue utuh yang dibagi; dua pecahan yang dibandingkan wajib dari keseluruhan yang sama besar dan sebangun |
| Kunci umpan balik | Penamaan `fb.{tipe}.{tag atau benar}`, misalnya `fb.T3.penyebut_besar_pecahan_besar` |
| Kunci petunjuk | Penamaan `hint.{tipe}.{varian}.{tingkat}`, tingkat 1 sampai 3 |

---

## 1. Aturan umum semua pembangkit

### 1.1 Determinisme dan keragaman

1. Pembangkit hanya memakai pengacak berbenih (`engine/rng`). Seed yang sama menghasilkan soal yang sama.
2. Dalam satu sesi level, tidak ada dua soal dengan pasangan pecahan identik (urutan dalam pasangan tidak dihitung).
3. Ujian tidak boleh memakai parameter yang sama persis dengan soal terakhir di latihan level yang sama.
4. Ujian ulang setelah gagal memakai seed baru dan tidak mengulang pasangan pecahan dari ujian sebelumnya, sejauh ruang parameter masih cukup; bila tidak cukup, ulangan diperbolehkan tetapi urutan dan bentuk kue diganti.
5. Posisi jawaban benar diacak. Urutan opsi tetap stabil selama satu soal ditampilkan (tidak mengacak ulang saat render ulang).

### 1.2 Bentuk kue dan keseluruhan

| Bentuk | Dipakai sebagai | Catatan |
| --- | --- | --- |
| Lingkaran | Martabak manis | Dibagi dalam juring sama besar |
| Persegi panjang | Kue lapis | Dibagi dalam kolom sama lebar |
| Batang | Bolu gulung | Dibagi dalam potongan sama panjang |

- Bentuk dipilih acak tetapi **dua pecahan yang dibandingkan memakai bentuk dan ukuran yang sama.** Ini invarian keras: membandingkan 1/2 martabak besar dengan 1/3 martabak kecil adalah soal yang salah.
- Satu soal tidak boleh mencampur bentuk kecuali soal itu memang menguji bentuk (tidak ada di versi ini).
- Nama kue **[KONFIRMASI]**: martabak, kue lapis, bolu gulung. Mudah diganti di `copy.md`.

### 1.3 Rentang angka per level

| Level | Penyebut yang dipakai | Pembilang | Catatan |
| --- | --- | --- | --- |
| 1 | 2, 3, 4, 5, 6, 8 | 1 sampai penyebut dikurangi 1 | Penyebut 7 dan 9 tidak dipakai di level 1 |
| 2 | 2 sampai 10 | Selalu 1 | Pasangan beda penyebut |
| 3 | 4, 5, 6, 8, 10 | 1 sampai penyebut dikurangi 1 | Pecahan murni saja; 4/4 dan 8/8 hanya di kartu pengayaan |
| 4 | Basis 2, 3, 4, 5; hasil kali sampai 12 (gambar sampai 10) | Basis: 1/2, 1/3, 2/3, 1/4, 3/4, 1/5, 2/5, 3/5 | Pengali 2 sampai 5 |
| 5 | Persepuluhan: 10. Perseratusan: 100 | 1 sampai 9 per sepuluh; perseratusan kelipatan 5 pada kesulitan 1 dan 2, bebas 1 sampai 99 pada kesulitan 3 | Disimpan sebagai bilangan bulat perseratus |

### 1.4 Tingkat kesulitan

| Tipe | Kesulitan 1 | Kesulitan 2 | Kesulitan 3 |
| --- | --- | --- | --- |
| Membandingkan pecahan satuan (T3 di level 2) | Selisih penyebut ≥ 3 (misalnya 1/2 dan 1/6) | Selisih 1 atau 2 (misalnya 1/3 dan 1/4) | Kedua penyebut ≥ 6 (misalnya 1/7 dan 1/8) |
| Membandingkan penyebut sama (T3 di level 3) | Selisih pembilang ≥ 3 | Selisih pembilang 1 atau 2 | Penyebut 8 atau 10 dengan selisih pembilang 1 |
| Mengurutkan (T4) | 3 kartu, bergambar | 4 kartu, bergambar | 4 atau 5 kartu, hanya angka |
| Garis bilangan (T5) | Semua tanda diberi angka | Hanya 0 dan 1 diberi angka | Hanya 0 dan 1; penyebut 8 atau 10 |
| Senilai (T6) | Basis penyebut 2 atau 4, pengali 2 | Pengali 2 atau 3 | Pengali sampai 5 dan arah bagi (4/8 jadi 1/2) |
| Kisi desimal (T7) | Persepuluhan | Perseratusan kelipatan 5 | Perseratusan bebas |
| Potong dan warnai (T1) | Penyebut 2, 3, 4 | Penyebut 5, 6, 8 | Perbaiki potongan; penyebut 5 sampai 8 |
| Baca gambar (T2) | Penyebut 2, 3, 4 | Penyebut 5, 6, 8 | Gambar mengecoh (bagian terwarna tersebar) |

### 1.5 Pilihan jawaban dan distraktor

1. Soal pilihan memakai 3 opsi pada kesulitan 1 dan 4 opsi pada kesulitan 2 dan 3.
2. Tepat satu opsi benar. **Tidak boleh ada dua opsi bernilai sama**, termasuk senilai (misalnya 1/2 dan 2/4 tidak boleh sama-sama jadi opsi di soal yang menanyakan nilai, kecuali soal itu memang menguji senilai).
3. Setiap distraktor mewakili satu tag miskonsepsi bila ada (rumusnya per tipe); sisanya distraktor umum yang dekat nilainya. Tag yang diwakili disimpan di soal jadi dan dipakai validator.
4. Distraktor harus masuk akal secara visual: tidak boleh pecahan dengan penyebut di luar rentang level.

### 1.6 Petunjuk tiga tingkat (pola baku)

| Tingkat | Isi | Efek skor latihan |
| --- | --- | --- |
| 1 | Arahan umum dalam satu kalimat (apa yang dicari) | Poin latihan 7 |
| 2 | Sorotan visual pada bagian gambar yang relevan (pembilang, penyebut, potongan) | Poin latihan 5 |
| 3 | Contoh langkah pertama dikerjakan otomatis | Poin latihan 3 |

Ujian tidak menyediakan petunjuk; tombol petunjuk tidak muncul. Di ujian, tombol "tumpuk" pada T3 juga tidak tersedia.

### 1.7 Umpan balik

- **Benar:** satu kalimat pujian dari kumpulan kunci `fb.{tipe}.benar` (rotasi, tidak berurutan sama berturut-turut) dan animasi singkat.
- **Salah dengan tag:** kunci `fb.{tipe}.{tag}` menjelaskan satu hal dan mengajak mencoba lagi. Pesan menunjuk bagian gambar yang relevan (disorot).
- **Salah tanpa tag:** kunci `fb.{tipe}.umum`.
- Umpan balik tidak memakai kata yang menghukum dan tidak membuka jawaban benar pada percobaan pertama latihan. Setelah percobaan kedua yang salah, petunjuk tingkat berikut ditawarkan otomatis.
- Di ujian, jawaban pertama dihitung; umpan balik singkat ("jawabanmu tercatat") tanpa penjelasan, penjelasan lengkap ditunda ke layar skor.

### 1.8 Teks dan audio

- Setiap soal punya `kunciNarasi` untuk instruksi. Instruksi bersifat tetap per varian sehingga bisa direkam.
- Soal cerita (T8) memakai kalimat berslot; narasinya dirakit dari bagian tetap dan bacaan pecahan, jadi selalu dibacakan suara bawaan peramban, bukan rekaman.
- Bacaan pecahan memakai aturan di `lib/fraction`: setengah, sepertiga, seperempat, selain itu "n per d".

---

## 2. Taksonomi tag miskonsepsi

Kolom Dasar menandai sumbernya: **S** = disebut di sumber riset (lihat `materi.md`), **H** = hipotesis umum di literatur yang harus divalidasi saat uji ke anak.

| Tag | Arti | Indikator di jawaban | Dasar | Kartu remedial |
| --- | --- | --- | --- | --- |
| `tertukar` | Menukar pembilang dan penyebut | Memilih atau menulis q/p untuk p/q | S | R1.tertukar |
| `bagian_vs_bagian` | Membandingkan bagian terwarna dengan bagian tak terwarna | Menjawab p/(q−p) | H | R1.bagian_vs_bagian |
| `bagian_tak_sama` | Menganggap bagian tak sama besar sebagai pecahan | Mengumpulkan atau menerima kue dengan potongan tak sama | H | R1.bagian_tak_sama |
| `penyebut_besar_pecahan_besar` | Penyebut lebih besar dianggap pecahan lebih besar | Memilih 1/b sebagai lebih besar bila b > a | H | R2.penyebut_besar |
| `urut_terbalik` | Mengurutkan terbalik dari arah yang diminta | Urutan sama dengan kebalikan jawaban benar | H | R2.urut_terbalik |
| `angka_terpisah` | Memandang pembilang dan penyebut sebagai dua bilangan terpisah | Menjawab "sama" saat penyebut sama tetapi pembilang beda | S | R3.angka_terpisah |
| `garis_off_by_one` | Salah menghitung tanda pada garis bilangan | Penanda di tanda ke p−1 atau p+1 | H | R2.garis_off_by_one |
| `senilai_angka_beda` | Angka berbeda dianggap nilai berbeda | Menjawab "tidak senilai" untuk pasangan senilai | S | R4.angka_beda |
| `senilai_menambah` | Membuat senilai dengan menambah angka sama | Memilih (p+m)/(q+m) | H | R4.menambah |
| `senilai_satu_sisi` | Hanya pembilang atau hanya penyebut yang dikali | Memilih (p·m)/q atau p/(q·m) | H | R4.satu_sisi |
| `desimal_nol_depan` | Salah menaruh nol di belakang koma | Menjawab 0,03 untuk 3/10 atau 0,3 untuk 3/100 | H | R5.nol_depan |
| `desimal_nol_belakang` | Menganggap 0,10 dan 0,1 berbeda | Menolak kesamaan nilai | H | R5.nol_belakang |
| `persen_salah_geser` | Salah memindah koma saat persen dan desimal | Menjawab 2,5% untuk 0,25 atau 250% | H | R5.persen_geser |
| `acak` | Tebakan tanpa pola yang dikenali | Jawaban salah tanpa tag lain | - | (tidak ada) |

Aturan pemilihan kartu remedial di mesin level ada di `arsitektur.md` bagian 4.

---

## 3. Spesifikasi per tipe

Untuk tiap tipe: tujuan, varian, data soal jadi, aturan pembangkit, interaksi, validasi, tag, dan petunjuk.

### T1 Potong dan warnai (Level 1 dan 4)

**Varian**

| Varian | Tugas anak | Level |
| --- | --- | --- |
| T1-warnai | Kue sudah terbagi q bagian sama; ketuk p bagian untuk mewarnai | 1 |
| T1-potong | Kue utuh; geser pisau memilih jumlah bagian q, lalu warnai p bagian | 1 |
| T1-perbaiki | Kue terbagi dengan potongan tak sama; geser garis sampai semua bagian sama besar, lalu jawab pecahan bagian terwarna | 1 |
| T1-bagi-lagi | Kue terwarna p/q; tekan "bagi tiap potongan jadi m" lalu pilih pecahan baru yang menggambarkan hasilnya | 4 |

**Data soal jadi:** bentuk, pecahan target (p, q), jumlah bagian awal, untuk T1-perbaiki: posisi garis awal yang tak sama, untuk T1-bagi-lagi: pengali m.

**Pembangkit**

- T1-warnai dan T1-potong: q dari rentang level, p dari 1 sampai q−1. Hindari p = q−1 bila q ≥ 6 pada kesulitan 1.
- T1-perbaiki: q dari 3 sampai 6 (kesulitan 3: sampai 8). Posisi awal garis digeser acak sehingga setidaknya satu bagian menyimpang ≥ 25% dari ukuran ideal.
- T1-bagi-lagi: basis p/q dari tabel level 4; m dari 2 sampai 3 (kesulitan 3 sampai 4); hasil penyebut ≤ 12.

**Interaksi**

- Pisau menggeser dalam langkah bulat q (2 sampai 8) dan menempel pada pembagian sama; mode bebas hanya dipakai di kartu materi, bukan di soal.
- Mewarnai dengan ketukan; ketukan kedua melepas warna.
- T1-perbaiki: tiap garis pembatas dapat diseret; tombol "Cek" aktif bila anak sudah menggeser sedikitnya satu garis.

**Validasi**

- T1-warnai: jumlah bagian terwarna = p.
- T1-potong: jumlah bagian = q **dan** jumlah terwarna = p. Salah satu salah dihitung salah, dengan tag sesuai.
- T1-perbaiki: setiap bagian dalam batas toleransi **[KONFIRMASI]** ±8% dari ukuran ideal (sudut untuk lingkaran, lebar untuk persegi panjang dan batang), lalu pecahan jawaban benar = p/q.
- T1-bagi-lagi: pecahan yang dipilih senilai dengan (p·m)/(q·m).

**Tag yang bisa muncul:** `bagian_vs_bagian` (terwarna q−p), `tertukar` (jumlah bagian = p dan terwarna = q), `bagian_tak_sama` (mengirim T1-perbaiki tanpa memperbaiki), `senilai_menambah`, `senilai_satu_sisi` (T1-bagi-lagi).

**Petunjuk:** (1) "Penyebut menunjukkan jumlah bagian yang sama besar." (2) Sorot penyebut dan seluruh bagian. (3) Otomatis memotong jadi q bagian atau menggeser satu garis ke tempat benar.

---

### T2 Baca gambar (Level 1)

**Varian**

| Varian | Tugas anak |
| --- | --- |
| T2-a | Pilih pecahan yang menggambarkan bagian terwarna |
| T2-bukan | Kue dengan bagian tak sama; pilih "Bukan pecahan" dengan alasannya |
| T2-c | Tulis pecahan dari gambar dengan papan angka besar (dua kotak: pembilang dan penyebut) |
| T2-d | Dengar bacaan (misalnya "tiga per empat"), lalu pilih gambar atau tulisan yang cocok |

**Pembangkit:** q dari rentang level, p dari 1 sampai q−1. T2-bukan: kue dengan q bagian tetapi satu bagian menyimpang ≥ 25%. Kesulitan 3: bagian terwarna tersebar tidak berurutan.

**Distraktor T2-a dan T2-d** (urut prioritas): q/p (`tertukar`), p/(q−p) (`bagian_vs_bagian`, hanya bila q−p ≥ 1 dan tidak sama dengan jawaban atau distraktor lain), (p+1)/q atau (p−1)/q (`acak`). T2-bukan memuat opsi tetap "Bukan pecahan" dan dua pecahan jebakan.

**Validasi:** pecahan yang dipilih atau ditulis sama persis (bukan hanya senilai) dengan p/q. T2-bukan: benar bila anak memilih "Bukan pecahan".

**Tag:** `tertukar`, `bagian_vs_bagian`, `bagian_tak_sama` (T2-bukan dijawab sebagai pecahan), `acak`.

**Petunjuk:** (1) "Hitung dulu semua bagian, lalu hitung bagian yang berwarna." (2) Sorot seluruh bagian lalu bagian terwarna. (3) Menampilkan "p dari q" dan memisahkan angka atas dan bawah.

---

### T3 Bandingkan (Level 2 dan 3)

**Varian**

| Varian | Tugas anak |
| --- | --- |
| T3-ketuk | Ketuk kue yang jatahnya lebih besar |
| T3-simbol | Pilih lebih besar, lebih kecil, atau sama (tiga tombol) |

**Pembangkit**

- Level 2: dua pecahan satuan 1/a dan 1/b, a ≠ b, menurut kesulitan di bagian 1.4.
- Level 3: dua pecahan berpenyebut sama d dengan pembilang berbeda, menurut kesulitan di bagian 1.4.
- Opsi "sama" tersedia di T3-simbol tetapi tidak pernah jadi jawaban benar di level 2 dan 3. Opsi ini ada untuk menjebak `angka_terpisah`. Bila **[KONFIRMASI]** tim tidak mau opsi yang tidak pernah benar, buang opsi "sama" dari T3-simbol level 2 dan 3.
- Bentuk dan ukuran keseluruhan kedua kue sama (invarian 1.2).

**Interaksi:** tombol "tumpuk" (latihan saja) menumpuk dua potongan dengan animasi untuk menunjukkan mana yang lebih besar. Memakai tombol ini dihitung seperti petunjuk tingkat 2.

**Validasi:** bandingkan lewat perkalian silang di `lib/fraction`.

**Tag:** `penyebut_besar_pecahan_besar` (level 2: memilih pecahan dengan penyebut lebih besar), `angka_terpisah` (level 3: memilih "sama" karena penyebutnya sama), `acak`.

**Petunjuk:** (1) Level 2: "Kue dibagi ke lebih banyak orang, jatah tiap orang makin kecil." Level 3: "Potongannya sama besar; siapa yang punya potongan lebih banyak?" (2) Sorot potongan yang dibandingkan. (3) Menumpuk dua potongan.

---

### T4 Urutkan (Level 2 dan 3)

**Pembangkit:** 3 sampai 5 kartu menurut kesulitan; arah "kecil ke besar" atau "besar ke kecil" (acak, tetapi latihan baru memakai arah turun mulai soal kedua). Level 2: pecahan satuan dengan penyebut berbeda. Level 3: pecahan berpenyebut sama dengan pembilang berbeda. Kartu bergambar pada kesulitan 1 dan 2, hanya angka pada kesulitan 3.

**Interaksi:** seret kartu ke slot di rak; alternatif ketuk kartu lalu ketuk slot. Slot diberi label arah ("terkecil" di salah satu ujung, "terbesar" di ujung lain).

**Validasi:** urutan sama dengan hasil urut dari `lib/fraction`.

**Tag:** `penyebut_besar_pecahan_besar` (level 2: urutan sama dengan urut menurut penyebut dari kecil ke besar saat diminta kecil ke besar nilai), `urut_terbalik` (level 3: urutan tepat kebalikan jawaban benar), `acak`.

**Petunjuk:** (1) Ulang arah urutan dengan kalimat tegas. (2) Sorot kartu yang paling kecil atau terbesar. (3) Menaruh kartu pertama di slot yang benar.

---

### T5 Garis bilangan (Level 2, 3, dan 4)

**Varian**

| Varian | Tugas anak |
| --- | --- |
| T5-seret | Seret penanda ke posisi pecahan p/d pada garis 0 sampai 1 |
| T5-baca | Satu titik ditandai; pilih pecahan yang menunjuk titik itu |
| T5-senilai | Garis memuat tanda 1/2 sekaligus 2/4 dan 4/8; seret penanda ke posisi pecahan senilai yang diminta (level 4) |

**Pembangkit:** garis dibagi d bagian sama (d dari rentang level); p dari 1 sampai d−1. T5-baca: tiga atau empat opsi pecahan. T5-senilai: d dipilih sehingga pecahan target senilai dengan satu tanda di garis lain.

**Interaksi:** penanda menempel pada tanda terdekat. Label angka sesuai kesulitan (bagian 1.4).

**Validasi:** indeks tanda yang dipilih = p.

**Tag:** `garis_off_by_one` (indeks p−1 atau p+1), `senilai_angka_beda` (T5-senilai: memilih posisi lain sebagai pecahan berbeda), `acak`.

**Petunjuk:** (1) "Hitung tanda dari 0, jangan hitung 0 sebagai tanda pertama." (2) Menampilkan penomoran tanda 1 sampai d. (3) Menempatkan penanda satu tanda sebelum posisi benar.

---

### T6 Cocokkan senilai (Level 4)

**Varian**

| Varian | Tugas anak |
| --- | --- |
| T6-a | Cocokkan gambar dengan simbol (3 atau 4 pasang; seret garis atau ketuk dua kartu) |
| T6-b | Lengkapi angka: p/q = ?/r atau p/q = s/?, dengan papan angka |
| T6-c | Pilih satu pecahan yang senilai dari tiga atau empat opsi |

**Pembangkit**

- Basis dan pengali dari bagian 1.3 dan 1.4. Pada kesulitan 3, tambahan arah bagi: diberikan 4/8, tanyakan penyebut atau pembilang yang hilang pada 1/2.
- T6-a: pasangan harus berasal dari kelas senilai yang **berbeda**; tidak boleh ada dua simbol yang senilai satu sama lain kecuali pasangannya.
- T6-b: tanda tanya hanya pada satu angka; jawaban unik.
- T6-c distraktor: (p+m)/(q+m) (`senilai_menambah`), (p·m)/q atau p/(q·m) (`senilai_satu_sisi`), serta satu pecahan acak yang tidak senilai (`acak`). Tidak boleh ada dua opsi senilai.

**Validasi:** perkalian silang; T6-b: nilai yang diketik membuat kedua pecahan senilai.

**Tag:** `senilai_angka_beda` (memasangkan pasangan benar sebagai "tidak cocok"), `senilai_menambah`, `senilai_satu_sisi`, `acak`.

**Petunjuk:** (1) "Pecahan senilai artinya letaknya sama, hanya potongannya yang dibelah lagi." (2) Menumpuk dua batang pecahan. (3) Menunjukkan pengali yang dipakai pada pembilang dan penyebut.

---

### T7 Kisi desimal dan persen (Level 5)

**Varian**

| Varian | Tugas anak |
| --- | --- |
| T7-a | Warnai kotak pada kisi 10 atau 100 sesuai pecahan, desimal, atau persen yang diminta |
| T7-b | Lihat kisi terwarna; pilih pecahan, desimal, atau persen yang benar |
| T7-c | Konversi: pecahan ke desimal, desimal ke persen, dan sebaliknya (pilihan) |

**Pembangkit:** rentang di 1.3 dan 1.4. Disimpan sebagai bilangan bulat perseratus (0,3 menjadi 30; 25% menjadi 25).

**Distraktor:** `desimal_nol_depan` (0,03 untuk 3/10; 0,3 untuk 3/100), `persen_salah_geser` (2,5% atau 250% untuk 25%). `desimal_nol_belakang` hanya muncul di kartu remedial dan T7-b khusus "apakah 0,1 sama dengan 0,10" bila ditambahkan. **Invarian:** tidak boleh ada dua opsi bernilai sama, misalnya 0,3 dan 0,30.

**Validasi:** bandingkan bilangan bulat perseratus.

**Petunjuk:** (1) "Kisi 100 kotak: tiap kotak adalah seperseratus." (2) Menyorot jumlah kotak terwarna dan membandingkannya dengan penyebut. (3) Menunjukkan penulisan pecahan, desimal, dan persen berdampingan.

---

### T8 Soal cerita pelanggan (semua level)

Pembungkus: narasi tentang pelanggan toko dan gambar kue, jawaban lewat salah satu tipe lain. Tidak ada validator sendiri; ia memakai validator tipe yang dibungkus.

**Kerangka kalimat**

| Level | Tipe terbungkus | Kerangka | Contoh isian |
| --- | --- | --- | --- |
| 1 | T1-warnai atau T1-potong | "{nama} memesan {p/q} {kue}. Bantu potong dan warnai pesanannya." | Bu Sari memesan tiga per empat martabak |
| 2 | T3-ketuk | "{nama1} dapat {1/a} {kue}, {nama2} dapat {1/b} {kue}. Siapa yang dapat jatah lebih besar?" | Dedi dapat 1/3, Rani dapat 1/4 |
| 3 | T3-ketuk atau T4 | "{nama1} membeli {p1/d} {kue} dan {nama2} membeli {p2/d}. Siapa yang membeli lebih banyak?" | Pak Budi 3/8, Bu Ani 5/8 |
| 4 | T6-c | "Etalase menjual {p/q} {kue}. {nama} ingin potongan yang sama banyaknya. Pilih yang sama." | Etalase 1/2 kue lapis |
| 5 | T7 | "{nama} mendapat diskon {k}% untuk {kue}. Warnai bagiannya." | Diskon 25% |

**Aturan**

- Kalimat pendek: maksimal 20 kata; satu pertanyaan per soal.
- Nama pelanggan dari daftar netral lintas daerah **[KONFIRMASI]**: Bu Sari, Pak Budi, Kak Rani, Dedi, Nina, Joko, Bu Ani, Pak Rahmat, Tika, Fajar.
- Nama dalam satu soal tidak boleh sama.
- Tidak ada data yang mengecoh (angka tambahan yang tidak dipakai).
- Gambar kue sesuai invarian 1.2.

---

## 4. Komposisi soal per level

Mengikuti `materi.md`. Kolom Kes = kesulitan (1 sampai 3). Kolom Tag uji = tag utama yang diwakili distraktor atau jebakan soal itu.

### 4.1 Level 1: TP 0

**Latihan (8)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T2-a | 1 | tertukar |
| 2 | T1-potong | 2 | bagian_vs_bagian |
| 3 | T2-bukan | 2 | bagian_tak_sama |
| 4 | T2-c | 1 | tertukar |
| 5 | T1-perbaiki | 2 | bagian_tak_sama |
| 6 | T2-c | 2 | tertukar |
| 7 | T2-d | 2 | tertukar |
| 8 | T8 membungkus T1-warnai | 1 | bagian_vs_bagian |

**Ujian (10)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T2-a | 1 | tertukar |
| 2 | T2-a | 2 | bagian_vs_bagian |
| 3 | T2-a | 2 | tertukar |
| 4 | T2-bukan | 2 | bagian_tak_sama |
| 5 | T1-warnai | 1 | bagian_vs_bagian |
| 6 | T1-potong | 2 | tertukar |
| 7 | T1-perbaiki | 3 | bagian_tak_sama |
| 8 | T2-c | 2 | tertukar |
| 9 | T2-d | 2 | tertukar |
| 10 | T8 membungkus T1-potong | 2 | bagian_vs_bagian |

### 4.2 Level 2: TP 1

**Latihan (8)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T3-ketuk | 1 | penyebut_besar_pecahan_besar |
| 2 | T3-ketuk | 2 | penyebut_besar_pecahan_besar |
| 3 | T3-simbol | 2 | penyebut_besar_pecahan_besar |
| 4 | T3-simbol | 3 | penyebut_besar_pecahan_besar |
| 5 | T4 naik | 1 | penyebut_besar_pecahan_besar |
| 6 | T4 turun | 2 | penyebut_besar_pecahan_besar |
| 7 | T5-seret | 2 | garis_off_by_one |
| 8 | T8 membungkus T3-ketuk | 2 | penyebut_besar_pecahan_besar |

**Ujian (10)**

| No | Tipe-varian | Kes | Tag uji | Catatan |
| --- | --- | --- | --- | --- |
| 1 | T3 (ketuk) | 1 | penyebut_besar_pecahan_besar | |
| 2 | T3 (simbol) | 2 | penyebut_besar_pecahan_besar | |
| 3 | T3 (simbol) | 3 | penyebut_besar_pecahan_besar | |
| 4 | T4 naik | 1 | penyebut_besar_pecahan_besar | |
| 5 | T4 turun | 2 | penyebut_besar_pecahan_besar | |
| 6 | T4 | 3 | penyebut_besar_pecahan_besar | 4 atau 5 kartu, angka saja |
| 7 | T5-seret | 2 | garis_off_by_one | |
| 8 | T8 membungkus T3-ketuk | 2 | penyebut_besar_pecahan_besar | |
| 9 | T2-a | 2 | tertukar | Ulang Level 1 |
| 10 | T1-potong | 2 | tertukar | Ulang Level 1 |

### 4.3 Level 3: TP 2

**Latihan (8)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T3-ketuk | 1 | angka_terpisah |
| 2 | T3-simbol | 2 | angka_terpisah |
| 3 | T3-simbol | 2 | angka_terpisah |
| 4 | T4 naik | 1 | urut_terbalik |
| 5 | T4 turun | 2 | urut_terbalik |
| 6 | T5-seret | 1 | garis_off_by_one |
| 7 | T5-seret | 2 | garis_off_by_one |
| 8 | T8 membungkus T3-ketuk | 2 | angka_terpisah |

**Ujian (10)**

| No | Tipe-varian | Kes | Tag uji | Catatan |
| --- | --- | --- | --- | --- |
| 1 | T3 | 1 | angka_terpisah | |
| 2 | T3 | 2 | angka_terpisah | |
| 3 | T3 | 3 | angka_terpisah | |
| 4 | T4 naik | 2 | urut_terbalik | |
| 5 | T4 turun | 3 | urut_terbalik | |
| 6 | T5-seret | 2 | garis_off_by_one | |
| 7 | T5-seret | 3 | garis_off_by_one | |
| 8 | T8 membungkus T4 | 2 | urut_terbalik | |
| 9 | T3 | 2 | penyebut_besar_pecahan_besar | Ulang Level 2 |
| 10 | T4 | 2 | penyebut_besar_pecahan_besar | Ulang Level 2 |

### 4.4 Level 4: TP 3

**Latihan (8)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T6-a | 1 | senilai_angka_beda |
| 2 | T6-a | 1 | senilai_angka_beda |
| 3 | T6-a | 2 | senilai_angka_beda |
| 4 | T1-bagi-lagi | 1 | senilai_satu_sisi |
| 5 | T1-bagi-lagi | 2 | senilai_menambah |
| 6 | T6-b | 2 | senilai_menambah |
| 7 | T6-b | 3 | senilai_satu_sisi |
| 8 | T5-senilai | 2 | senilai_angka_beda |

**Ujian (10)**

| No | Tipe-varian | Kes | Tag uji | Catatan |
| --- | --- | --- | --- | --- |
| 1 | T6-a | 2 | senilai_angka_beda | |
| 2 | T6-b | 2 | senilai_menambah | |
| 3 | T6-c | 2 | senilai_menambah | |
| 4 | T6-b | 3 | senilai_satu_sisi | Arah bagi |
| 5 | T1-bagi-lagi | 2 | senilai_satu_sisi | |
| 6 | T1-bagi-lagi | 3 | senilai_menambah | |
| 7 | T5-senilai | 2 | senilai_angka_beda | |
| 8 | T8 membungkus T6-c | 2 | senilai_menambah | |
| 9 | T3 | 2 | angka_terpisah | Ulang Level 3 |
| 10 | T4 | 2 | penyebut_besar_pecahan_besar | Ulang Level 2 |

### 4.5 Level 5: TP 4 dan 5 (prioritas dua)

**Latihan (8)**

| No | Tipe-varian | Kes | Tag uji |
| --- | --- | --- | --- |
| 1 | T7-a | 1 | desimal_nol_depan |
| 2 | T7-a | 1 | desimal_nol_depan |
| 3 | T7-a | 2 | desimal_nol_depan |
| 4 | T7-c | 1 | desimal_nol_depan |
| 5 | T7-c | 2 | desimal_nol_depan |
| 6 | T7-c | 2 | persen_salah_geser |
| 7 | T7-b | 2 | persen_salah_geser |
| 8 | T8 membungkus T7-a | 2 | persen_salah_geser |

**Ujian (10)**

| No | Tipe-varian | Kes | Tag uji | Catatan |
| --- | --- | --- | --- | --- |
| 1 | T7-a | 2 | desimal_nol_depan | |
| 2 | T7-a | 3 | desimal_nol_depan | |
| 3 | T7-b | 2 | desimal_nol_depan | |
| 4 | T7-b | 3 | persen_salah_geser | |
| 5 | T7-c | 1 | desimal_nol_depan | |
| 6 | T7-c | 2 | persen_salah_geser | |
| 7 | T7-c | 3 | persen_salah_geser | |
| 8 | T8 membungkus T7-a | 2 | persen_salah_geser | |
| 9 | T6-c | 2 | senilai_menambah | Ulang Level 4 |
| 10 | T3 | 2 | angka_terpisah | Ulang Level 3 |

### 4.6 Ujian Akhir (15 soal)

Setiap soal dibingkai sebagai pesanan pelanggan (kerangka T8), dengan jawaban dari tipe berikut. Tidak ada soal yang sama dengan soal di ujian level terakhir anak bila ruang parameter mencukupi.

| Level asal | Jumlah | Isi |
| --- | --- | --- |
| 1 | 2 | T2-a (kes 2), T1-potong (kes 2) |
| 2 | 3 | T3 (kes 2), T4 (kes 2), T5-seret (kes 2) |
| 3 | 5 | T3 (kes 2), T3 (kes 3), T4 (kes 2), T5-seret (kes 2), T5-seret (kes 3) |
| 4 | 5 | T6-c (kes 2), T6-b (kes 2), T6-a (kes 2), T1-bagi-lagi (kes 2), T5-senilai (kes 2) |

Bila Level 5 dibangun, ujian akhir tetap 15 soal: dua soal Level 5 (T7-b dan T7-c, kesulitan 2) menggantikan satu soal Level 3 (T5-seret kesulitan 3) dan satu soal Level 4 (T5-senilai) **[KONFIRMASI]**. Pembagi nilai tetap 15.

---

## 5. Aturan validasi dan skor yang dipakai soal

- Soal benar bila validator mengembalikan benar pada **jawaban akhir**. Di latihan, percobaan sebelum benar tidak dihitung sebagai salah dalam nilai, hanya menambah hitungan tag.
- **Lewati:** setelah petunjuk tingkat 3, tombol "Lewati" muncul di latihan; soal yang dilewati masuk ke akhir antrean sekali, lalu dihitung selesai tanpa poin bila dilewati lagi.
- Di ujian tidak ada lewati; jawaban kosong di akhir dihitung salah.
- Setiap percobaan tercatat: soalId, jawaban, benar, tagSalah, petunjukDipakai (0 sampai 3), waktuMs.

---

## 6. Uji properti pembangkit

Setiap pembangkit diuji dengan 1000 seed untuk setiap kesulitan yang didukung. Semua kondisi berikut harus berlaku.

| Kondisi | Berlaku untuk |
| --- | --- |
| Tepat satu opsi benar | Semua soal pilihan |
| Tidak ada dua opsi bernilai sama | Semua soal pilihan kecuali yang menguji senilai |
| Setiap pecahan di dalam rentang level | Semua |
| Dua pecahan yang dibandingkan memiliki keseluruhan yang sama | T3, T4, T8 |
| Pecahan dalam pasangan T3 level 2 dan 3 tidak sama | T3 |
| Seed sama menghasilkan soal sama | Semua |
| Jawaban benar pada posisi acak (tidak lebih dari 60% di posisi yang sama dalam 1000 seed) | Soal pilihan |
| Kalimat T8 maksimal 20 kata dan nama tidak berulang | T8 |
| Kisi T7 hanya berisi bilangan bulat perseratus | T7 |
| T1-perbaiki: kondisi awal tidak lulus validator; setelah dikoreksi ke posisi ideal lulus | T1 |
| Setiap soal memiliki tiga kunci petunjuk dan sedikitnya satu kunci umpan balik tag atau umum | Semua |

---

## 7. Kunci teks yang perlu ditulis di `copy.md`

| Kelompok | Jumlah perkiraan | Catatan |
| --- | --- | --- |
| Instruksi tiap varian | 20 | Satu per varian di bagian 3 (T1 4, T2 4, T3 2, T4 1, T5 3, T6 3, T7 3) |
| Petunjuk (3 tingkat) | 60 | 20 varian dikalikan 3 |
| Umpan balik benar | 8 sampai 10 per tipe, boleh dibagi | Rotasi agar tidak monoton |
| Umpan balik per tag | 13 tag, masing-masing 1 sampai 2 variasi | Ditautkan ke bagian gambar |
| Kartu remedial | 13 | Satu per tag dengan kartu |
| Kerangka kalimat T8 | 5 sampai 10 | Beberapa variasi per level |
| Bacaan pecahan | Aturan, bukan teks | Dibangkitkan oleh `lib/fraction` |

Pesan umpan balik per tag dirinci maksudnya di bawah. `copy.md` menulis kalimat jadinya.

| Tag | Maksud pesan |
| --- | --- |
| tertukar | Angka di bawah menunjukkan jumlah bagian seluruhnya, angka di atas bagian yang diambil |
| bagian_vs_bagian | Penyebut menghitung semua bagian, bukan hanya yang tidak berwarna |
| bagian_tak_sama | Pecahan hanya berlaku bila semua bagian sama besar; coba geser garisnya |
| penyebut_besar_pecahan_besar | Dibagi ke lebih banyak bagian, tiap bagian jadi lebih kecil |
| urut_terbalik | Periksa lagi arah urutan yang diminta |
| angka_terpisah | Penyebut sama berarti potongan sama besar; yang dibandingkan adalah banyak potongan |
| garis_off_by_one | Hitung loncatan dari 0, bukan hitung tanda 0 sebagai tanda pertama |
| senilai_angka_beda | Angka berbeda tidak selalu berarti nilai berbeda; tumpuk gambarnya |
| senilai_menambah | Senilai dibuat dengan mengalikan atau membagi, bukan menambah |
| senilai_satu_sisi | Pembilang dan penyebut harus dikali atau dibagi dengan angka yang sama |
| desimal_nol_depan | Hitung posisi angka di belakang koma: persepuluhan satu angka, perseratusan dua angka |
| desimal_nol_belakang | Nol di akhir desimal tidak mengubah nilai |
| persen_salah_geser | Persen berarti per seratus; 0,25 sama dengan 25 per seratus |

---

## 8. Keputusan terkonfirmasi dan yang masih terbuka

**Terkonfirmasi** (dari `arsitektur.md` bagian 15): TypeScript, bacaan khusus (setengah, sepertiga, seperempat), multi-profil, Mode Guru tanpa PIN, target JS awal 500 KB, tombol lewati setelah petunjuk ketiga, pernyataan penggunaan AI di Tentang dan deskripsi lomba, nama kerja Toko Kue Pecahan dengan kue lokal.

**Baru, perlu konfirmasi dokumen ini**

1. Nama dan bentuk kue: martabak (lingkaran), kue lapis (persegi panjang), bolu gulung (batang).
2. Toleransi potongan sama di T1-perbaiki: ±8%.
3. Opsi "sama" di T3-simbol level 2 dan 3 (boleh dibuang bila dianggap menyesatkan).
4. Daftar nama pelanggan T8.
5. Level 5 bila dibangun: ganti dua soal ujian akhir.
