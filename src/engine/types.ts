import type { Fraction } from '@/lib/fraction'

export type LevelId = 1 | 2 | 3 | 4 | 5
export type Difficulty = 1 | 2 | 3
export type Shape = 'lingkaran' | 'persegi' | 'batang'

export const TAGS = [
  'tertukar',
  'bagian_vs_bagian',
  'bagian_tak_sama',
  'penyebut_besar_pecahan_besar',
  'urut_terbalik',
  'angka_terpisah',
  'garis_off_by_one',
  'senilai_angka_beda',
  'senilai_menambah',
  'senilai_satu_sisi',
  'desimal_nol_depan',
  'desimal_nol_belakang',
  'persen_salah_geser',
  'acak',
] as const
export type Tag = (typeof TAGS)[number]

export type Choice<V> = { id: string; value: V; tag: Tag | null }

export type Customer = { name: string; avatar: number }

export type Story = { text: string; customers: Customer[] }

export type DecimalForm = 'pecahan' | 'desimal' | 'persen'

/** Label opsi tertulis untuk T7 (string bebas) beserta nilainya dalam perseratus. */
export type WrittenValue = { label: string; hundredths: number }

type Base = {
  id: string
  level: LevelId
  difficulty: Difficulty
  testTag: Tag
  instruction: string
  narration: string
  hints: [string, string, string]
  story?: Story
}

export type QT1Color = Base & { kind: 'T1-warnai'; shape: Shape; target: Fraction }
export type QT1Cut = Base & { kind: 'T1-potong'; shape: Shape; target: Fraction; maxPieces: number }
export type QT1Fix = Base & {
  kind: 'T1-perbaiki'
  shape: Exclude<Shape, 'lingkaran'>
  target: Fraction
  colored: number[]
  startCuts: number[]
  snapSteps: number
  choices: Choice<Fraction>[]
}
export type QT1Split = Base & {
  kind: 'T1-bagi-lagi'
  shape: Shape
  base: Fraction
  multiplier: number
  choices: Choice<Fraction>[]
}
export type QT2Pick = Base & { kind: 'T2-a'; shape: Shape; target: Fraction; colored: number[]; choices: Choice<Fraction>[] }
export type QT2NotFraction = Base & {
  kind: 'T2-bukan'
  shape: Exclude<Shape, 'lingkaran'>
  widths: number[]
  colored: number[]
  choices: Choice<Fraction | 'bukan'>[]
}
export type QT2Write = Base & { kind: 'T2-c'; shape: Shape; target: Fraction; colored: number[] }
export type QT2Listen = Base & { kind: 'T2-d'; shape: Shape; target: Fraction; spoken: string; choices: Choice<Fraction>[] }
export type QT3Tap = Base & { kind: 'T3-ketuk'; shape: Shape; pair: [Fraction, Fraction] }
export type CompareAnswer = 'lebih_besar' | 'lebih_kecil' | 'sama'
export type QT3Symbol = Base & {
  kind: 'T3-simbol'
  shape: Shape
  pair: [Fraction, Fraction]
  choices: Choice<CompareAnswer>[]
  allowStack: boolean
}
export type QT4Order = Base & {
  kind: 'T4'
  shape: Shape
  cards: Choice<Fraction>[]
  direction: 'naik' | 'turun'
  pictured: boolean
}
export type QT5Drag = Base & { kind: 'T5-seret'; target: Fraction; labels: 'semua' | 'ujung' }
export type QT5Equivalent = Base & { kind: 'T5-senilai'; reference: Fraction; denominator: number; multiplier: number }
export type QT6Match = Base & { kind: 'T6-a'; shape: Shape; pictures: Choice<Fraction>[]; symbols: Choice<Fraction>[] }
export type QT6Fill = Base & {
  kind: 'T6-b'
  left: Fraction
  right: { n: number | null; d: number | null }
  answer: number
  traps: { value: number; tag: Tag }[]
}
export type QT6Pick = Base & { kind: 'T6-c'; shape: Shape; reference: Fraction; choices: Choice<Fraction>[] }
export type QT7Color = Base & { kind: 'T7-a'; grid: 10 | 100; target: number; form: DecimalForm; prompt: string }
export type QT7Read = Base & { kind: 'T7-b'; grid: 10 | 100; colored: number; form: DecimalForm; choices: Choice<WrittenValue>[] }
export type QT7Convert = Base & {
  kind: 'T7-c'
  from: DecimalForm
  to: DecimalForm
  source: string
  value: number
  choices: Choice<WrittenValue>[]
}

export type Question =
  | QT1Color
  | QT1Cut
  | QT1Fix
  | QT1Split
  | QT2Pick
  | QT2NotFraction
  | QT2Write
  | QT2Listen
  | QT3Tap
  | QT3Symbol
  | QT4Order
  | QT5Drag
  | QT5Equivalent
  | QT6Match
  | QT6Fill
  | QT6Pick
  | QT7Color
  | QT7Read
  | QT7Convert

export type Kind = Question['kind']

/** Jawaban per jenis soal. `null` berarti belum ada jawaban. */
export type AnswerOf<K extends Kind> = K extends 'T1-warnai'
  ? { colored: number[] }
  : K extends 'T1-potong'
    ? { pieces: number; colored: number[] }
    : K extends 'T1-perbaiki'
      ? { cuts: number[]; choiceId: string | null; moved: boolean }
      : K extends 'T1-bagi-lagi'
        ? { split: boolean; choiceId: string | null }
        : K extends 'T2-c'
          ? { n: number | null; d: number | null }
          : K extends 'T3-ketuk'
            ? { picked: 0 | 1 | null }
            : K extends 'T4'
              ? { order: string[] }
              : K extends 'T5-seret' | 'T5-senilai'
                ? { index: number | null }
                : K extends 'T6-a'
                  ? { pairs: Record<string, string> }
                  : K extends 'T6-b'
                    ? { value: number | null }
                    : K extends 'T7-a'
                      ? { count: number }
                      : { choiceId: string | null }

export type Answer = AnswerOf<Kind>

export type Verdict = { correct: boolean; tag: Tag | null }

export type QuestionSpec = {
  kind: Kind
  difficulty: Difficulty
  testTag: Tag
  /** Arah urutan untuk T4 bila ditetapkan di komposisi. */
  direction?: 'naik' | 'turun'
  /** Soal cerita pelanggan (T8) yang membungkus tipe ini. */
  story?: boolean
  /** Level asal soal (untuk soal ulangan dan ujian akhir). */
  fromLevel?: LevelId
}
