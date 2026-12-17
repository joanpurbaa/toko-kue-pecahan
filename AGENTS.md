# AGENTS.md

Aturan untuk siapa pun (manusia atau AI) yang mengubah proyek ini.

## Sumber kebenaran

- Isi pembelajaran dan komposisi level: `docs/soal-spec.md` bagian 4, diterapkan di `src/engine/compose.ts`.
- Teks anak: `docs/copy.md`, lalu `node scripts/copy-to-ts.mjs`. Jangan menyunting `copy.generated.ts`.
- Token desain: `docs/desain.md`, diterapkan di `src/app/globals.css`.

## Aturan keras

1. Dua pecahan yang dibandingkan selalu memakai bentuk dan ukuran kue yang sama.
2. Soal pilihan punya tepat satu jawaban benar dan tidak ada dua opsi yang senilai.
3. Pembangkit soal hanya memakai pengacak berbenih (`src/engine/rng.ts`); seed sama, soal sama.
4. Validator membandingkan nilai (perkalian silang), bukan teks.
5. Sprite selalu diskalakan dengan bilangan bulat dan `image-rendering: pixelated`.
6. Teks putih tidak dipakai di atas tomat, anggur, atau pandan terang (kontras kurang); pakai versi `-tua`.
7. Warna tidak pernah menjadi satu-satunya penanda: benar/salah memakai ikon, bagian berwarna memakai titik.
8. Tidak ada data anak yang dikirim keluar perangkat.

## Sebelum selesai

```bash
npm test && npm run build
```

Lalu cek layar di lebar 320, 390, 768, dan 1280 px: tidak boleh ada gulir ke samping.
