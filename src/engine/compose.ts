import { createRng, deriveSeed } from './rng'
import { generateQuestion, signature, wrapStory } from './generate'
import type { Difficulty, Kind, LevelId, Question, QuestionSpec, Tag } from './types'

const s = (kind: Kind, difficulty: Difficulty, testTag: Tag, extra: Partial<QuestionSpec> = {}): QuestionSpec => ({
  kind,
  difficulty,
  testTag,
  ...extra,
})

/** Komposisi latihan (8) dan ujian (10) per level, mengikuti soal-spec.md bagian 4. */
export const COMPOSITION: Record<LevelId, { practice: QuestionSpec[]; exam: QuestionSpec[] }> = {
  1: {
    practice: [
      s('T2-a', 1, 'tertukar'),
      s('T1-potong', 2, 'bagian_vs_bagian'),
      s('T2-bukan', 2, 'bagian_tak_sama'),
      s('T2-c', 1, 'tertukar'),
      s('T1-perbaiki', 2, 'bagian_tak_sama'),
      s('T2-c', 2, 'tertukar'),
      s('T2-d', 2, 'tertukar'),
      s('T1-warnai', 1, 'bagian_vs_bagian', { story: true }),
    ],
    exam: [
      s('T2-a', 1, 'tertukar'),
      s('T2-a', 2, 'bagian_vs_bagian'),
      s('T2-a', 2, 'tertukar'),
      s('T2-bukan', 2, 'bagian_tak_sama'),
      s('T1-warnai', 1, 'bagian_vs_bagian'),
      s('T1-potong', 2, 'tertukar'),
      s('T1-perbaiki', 3, 'bagian_tak_sama'),
      s('T2-c', 2, 'tertukar'),
      s('T2-d', 2, 'tertukar'),
      s('T1-potong', 2, 'bagian_vs_bagian', { story: true }),
    ],
  },
  2: {
    practice: [
      s('T3-ketuk', 1, 'penyebut_besar_pecahan_besar'),
      s('T3-ketuk', 2, 'penyebut_besar_pecahan_besar'),
      s('T3-simbol', 2, 'penyebut_besar_pecahan_besar'),
      s('T3-simbol', 3, 'penyebut_besar_pecahan_besar'),
      s('T4', 1, 'penyebut_besar_pecahan_besar', { direction: 'naik' }),
      s('T4', 2, 'penyebut_besar_pecahan_besar', { direction: 'turun' }),
      s('T5-seret', 2, 'garis_off_by_one'),
      s('T3-ketuk', 2, 'penyebut_besar_pecahan_besar', { story: true }),
    ],
    exam: [
      s('T3-ketuk', 1, 'penyebut_besar_pecahan_besar'),
      s('T3-simbol', 2, 'penyebut_besar_pecahan_besar'),
      s('T3-simbol', 3, 'penyebut_besar_pecahan_besar'),
      s('T4', 1, 'penyebut_besar_pecahan_besar', { direction: 'naik' }),
      s('T4', 2, 'penyebut_besar_pecahan_besar', { direction: 'turun' }),
      s('T4', 3, 'penyebut_besar_pecahan_besar'),
      s('T5-seret', 2, 'garis_off_by_one'),
      s('T3-ketuk', 2, 'penyebut_besar_pecahan_besar', { story: true }),
      s('T2-a', 2, 'tertukar', { fromLevel: 1 }),
      s('T1-potong', 2, 'tertukar', { fromLevel: 1 }),
    ],
  },
  3: {
    practice: [
      s('T3-ketuk', 1, 'angka_terpisah'),
      s('T3-simbol', 2, 'angka_terpisah'),
      s('T3-simbol', 2, 'angka_terpisah'),
      s('T4', 1, 'urut_terbalik', { direction: 'naik' }),
      s('T4', 2, 'urut_terbalik', { direction: 'turun' }),
      s('T5-seret', 1, 'garis_off_by_one'),
      s('T5-seret', 2, 'garis_off_by_one'),
      s('T3-ketuk', 2, 'angka_terpisah', { story: true }),
    ],
    exam: [
      s('T3-simbol', 1, 'angka_terpisah'),
      s('T3-ketuk', 2, 'angka_terpisah'),
      s('T3-simbol', 3, 'angka_terpisah'),
      s('T4', 2, 'urut_terbalik', { direction: 'naik' }),
      s('T4', 3, 'urut_terbalik', { direction: 'turun' }),
      s('T5-seret', 2, 'garis_off_by_one'),
      s('T5-seret', 3, 'garis_off_by_one'),
      s('T4', 2, 'urut_terbalik', { story: true }),
      s('T3-simbol', 2, 'penyebut_besar_pecahan_besar', { fromLevel: 2 }),
      s('T4', 2, 'penyebut_besar_pecahan_besar', { fromLevel: 2 }),
    ],
  },
  4: {
    practice: [
      s('T6-a', 1, 'senilai_angka_beda'),
      s('T6-a', 1, 'senilai_angka_beda'),
      s('T6-a', 2, 'senilai_angka_beda'),
      s('T1-bagi-lagi', 1, 'senilai_satu_sisi'),
      s('T1-bagi-lagi', 2, 'senilai_menambah'),
      s('T6-b', 2, 'senilai_menambah'),
      s('T6-b', 3, 'senilai_satu_sisi'),
      s('T5-senilai', 2, 'senilai_angka_beda'),
    ],
    exam: [
      s('T6-a', 2, 'senilai_angka_beda'),
      s('T6-b', 2, 'senilai_menambah'),
      s('T6-c', 2, 'senilai_menambah'),
      s('T6-b', 3, 'senilai_satu_sisi'),
      s('T1-bagi-lagi', 2, 'senilai_satu_sisi'),
      s('T1-bagi-lagi', 3, 'senilai_menambah'),
      s('T5-senilai', 2, 'senilai_angka_beda'),
      s('T6-c', 2, 'senilai_menambah', { story: true }),
      s('T3-simbol', 2, 'angka_terpisah', { fromLevel: 3 }),
      s('T4', 2, 'penyebut_besar_pecahan_besar', { fromLevel: 2 }),
    ],
  },
  5: {
    practice: [
      s('T7-a', 1, 'desimal_nol_depan'),
      s('T7-a', 1, 'desimal_nol_depan'),
      s('T7-a', 2, 'desimal_nol_depan'),
      s('T7-c', 1, 'desimal_nol_depan'),
      s('T7-c', 2, 'desimal_nol_depan'),
      s('T7-c', 2, 'persen_salah_geser'),
      s('T7-b', 2, 'persen_salah_geser'),
      s('T7-a', 2, 'persen_salah_geser', { story: true }),
    ],
    exam: [
      s('T7-a', 2, 'desimal_nol_depan'),
      s('T7-a', 3, 'desimal_nol_depan'),
      s('T7-b', 2, 'desimal_nol_depan'),
      s('T7-b', 3, 'persen_salah_geser'),
      s('T7-c', 1, 'desimal_nol_depan'),
      s('T7-c', 2, 'persen_salah_geser'),
      s('T7-c', 3, 'persen_salah_geser'),
      s('T7-a', 2, 'persen_salah_geser', { story: true }),
      s('T6-c', 2, 'senilai_menambah', { fromLevel: 4 }),
      s('T3-simbol', 2, 'angka_terpisah', { fromLevel: 3 }),
    ],
  },
}

/**
 * Ujian Akhir 15 soal (soal-spec.md 4.6). Level 5 dibangun, jadi dua soal Level 5
 * menggantikan T5-seret kesulitan 3 (Level 3) dan T5-senilai (Level 4).
 */
export const FINAL_EXAM: QuestionSpec[] = [
  s('T2-a', 2, 'tertukar', { fromLevel: 1 }),
  s('T1-potong', 2, 'bagian_vs_bagian', { fromLevel: 1 }),
  s('T3-simbol', 2, 'penyebut_besar_pecahan_besar', { fromLevel: 2 }),
  s('T4', 2, 'penyebut_besar_pecahan_besar', { fromLevel: 2 }),
  s('T5-seret', 2, 'garis_off_by_one', { fromLevel: 2 }),
  s('T3-simbol', 2, 'angka_terpisah', { fromLevel: 3 }),
  s('T3-ketuk', 3, 'angka_terpisah', { fromLevel: 3 }),
  s('T4', 2, 'urut_terbalik', { fromLevel: 3 }),
  s('T5-seret', 2, 'garis_off_by_one', { fromLevel: 3 }),
  s('T6-c', 2, 'senilai_menambah', { fromLevel: 4 }),
  s('T6-b', 2, 'senilai_menambah', { fromLevel: 4 }),
  s('T6-a', 2, 'senilai_angka_beda', { fromLevel: 4 }),
  s('T1-bagi-lagi', 2, 'senilai_satu_sisi', { fromLevel: 4 }),
  s('T7-b', 2, 'desimal_nol_depan', { fromLevel: 5 }),
  s('T7-c', 2, 'persen_salah_geser', { fromLevel: 5 }),
]

export type SetContext = { level: LevelId; practice: boolean; avoid?: Set<string> }

/** Membangkitkan satu set soal tanpa pasangan pecahan berulang. */
export const generateSet = (specs: QuestionSpec[], seed: number, ctx: SetContext): Question[] => {
  const seen = new Set(ctx.avoid ?? [])
  return specs.map((spec, index) => {
    let fallback: Question | null = null
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const rng = createRng(deriveSeed(seed, index * 97 + attempt))
      const level = spec.fromLevel ?? ctx.level
      const q = generateQuestion(rng, spec, { level, practice: ctx.practice })
      fallback ??= q
      const sig = signature(q)
      if (!seen.has(sig)) {
        seen.add(sig)
        return q
      }
    }
    if (!fallback) throw new Error('gagal membangkitkan soal')
    return fallback
  })
}

export const finalExamSet = (seed: number, avoid?: Set<string>): Question[] =>
  generateSet(FINAL_EXAM, seed, { level: 1, practice: false, avoid }).map((q, i) => {
    if (q.story) return q
    return wrapStory(createRng(deriveSeed(seed, 1000 + i)), q)
  })
