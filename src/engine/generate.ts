import { compare, formatDecimal, frac, isEquivalent, isSame, readFraction, type Fraction } from '@/lib/fraction'
import { t, tDynamic } from '@/content/copy'
import { CAKE_NAME, pickCustomers } from './customers'
import type { Rng } from './rng'
import type {
  Choice,
  Customer,
  DecimalForm,
  Difficulty,
  LevelId,
  Question,
  QuestionSpec,
  Shape,
  Story,
  Tag,
  WrittenValue,
} from './types'

const CIRCLE_OK = new Set([2, 3, 4, 5, 6, 8, 10])

/** Martabak hanya untuk penyebut yang juringnya tetap jelas; selain itu kue lapis atau bolu. */
export const shapeFor = (rng: Rng, denominators: number[], allow: Shape[] = ['lingkaran', 'persegi', 'batang']): Shape => {
  const usable = allow.filter((s) => s !== 'lingkaran' || denominators.every((d) => CIRCLE_OK.has(d)))
  return rng.pick(usable.length > 0 ? usable : ['persegi'])
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

const hintsFor = (base: string, slots: Record<string, string | number> = {}): [string, string, string] => [
  tDynamic(`hint.${base}.1`, slots),
  tDynamic(`hint.${base}.2`, slots),
  tDynamic(`hint.${base}.3`, slots),
]

type Draft<V> = { value: V; tag: Tag | null }

/** Menyusun opsi unik (tidak senilai satu sama lain), lalu mengacak posisinya. */
const buildChoices = <V,>(
  rng: Rng,
  correct: V,
  candidates: Draft<V>[],
  count: number,
  same: (a: V, b: V) => boolean,
  filler: () => V,
): Choice<V>[] => {
  const picked: Draft<V>[] = [{ value: correct, tag: null }]
  const accept = (draft: Draft<V>) => {
    if (picked.length >= count) return
    if (picked.some((p) => same(p.value, draft.value))) return
    picked.push(draft)
  }
  candidates.forEach(accept)
  for (let guard = 0; picked.length < count && guard < 200; guard += 1) accept({ value: filler(), tag: 'acak' })
  return rng.shuffle(picked).map((p, i) => ({ id: `o${i}`, value: p.value, tag: p.tag }))
}

const optionCount = (difficulty: Difficulty) => (difficulty === 1 ? 3 : 4)

const properFraction = (rng: Rng, denominators: number[], avoidLast = false): Fraction => {
  const d = rng.pick(denominators)
  const top = avoidLast && d >= 6 ? d - 2 : d - 1
  return frac(rng.int(1, Math.max(1, top)), d)
}

const coloredIndices = (rng: Rng, total: number, count: number, scattered: boolean): number[] => {
  if (!scattered) return range(0, count - 1)
  return rng.shuffle(range(0, total - 1)).slice(0, count).sort((a, b) => a - b)
}

const LEVEL1_DENOMS: Record<Difficulty, number[]> = { 1: [2, 3, 4], 2: [5, 6, 8], 3: [4, 5, 6, 8] }

const readingDistractors = (target: Fraction, maxDenominator = 10): Draft<Fraction>[] => {
  const { n: p, d: q } = target
  const out: Draft<Fraction>[] = []
  if (p > 1) out.push({ value: frac(q, p), tag: 'tertukar' })
  if (q - p > 1 && q - p !== p && q - p <= maxDenominator) out.push({ value: frac(p, q - p), tag: 'bagian_vs_bagian' })
  return out
}

/** Distraktor umum: pecahan murni dengan penyebut sama bila memungkinkan, selain itu dari rentang level. */
const nearFraction = (rng: Rng, q: number, denominators: number[] = [2, 3, 4, 5, 6, 8]) => () => {
  const d = q > 2 && rng.chance(0.7) ? q : rng.pick(denominators.filter((x) => x !== q))
  return frac(rng.int(1, d - 1), d)
}

// ---------------------------------------------------------------- Level 1: T1 dan T2

const genT1Color = (rng: Rng, spec: QuestionSpec): Question => {
  const target = properFraction(rng, LEVEL1_DENOMS[spec.difficulty === 1 ? 1 : 2], spec.difficulty === 1)
  const shape = shapeFor(rng, [target.d])
  return {
    ...baseOf(spec),
    kind: 'T1-warnai',
    shape,
    target,
    instruction: t('ins.T1.warnai', { bacaan: readFraction(target) }),
    hints: hintsFor('T1.warnai', { p: target.n, q: target.d }),
  }
}

const genT1Cut = (rng: Rng, spec: QuestionSpec): Question => {
  const target = properFraction(rng, LEVEL1_DENOMS[spec.difficulty === 1 ? 1 : 2])
  const shape = shapeFor(rng, [target.d])
  return {
    ...baseOf(spec),
    kind: 'T1-potong',
    shape,
    target,
    maxPieces: 8,
    instruction: t('ins.T1.potong', { p: target.n, q: target.d }),
    hints: hintsFor('T1.potong', { p: target.n, q: target.d }),
  }
}

/** Garis awal yang menyimpang sehingga sedikitnya satu bagian berbeda ≥ 25% dari ukuran ideal. */
const uneven = (rng: Rng, q: number, steps: number): number[] => {
  const unit = steps / q
  for (let guard = 0; guard < 100; guard += 1) {
    const cuts = range(1, q - 1).map((i) => i * unit + rng.int(-1, 1))
    const shift = rng.int(0, q - 2)
    cuts[shift] = (cuts[shift] ?? 0) + (rng.chance(0.5) ? 1 : -1) * Math.max(1, Math.round(unit * 0.34))
    const sorted = [...cuts].sort((a, b) => a - b)
    const edges = [0, ...sorted, steps]
    const widths = edges.slice(1).map((e, i) => e - (edges[i] ?? 0))
    const valid = widths.every((w) => w >= 1)
    const deviates = widths.some((w) => Math.abs(w - unit) / unit >= 0.25)
    if (valid && deviates) return sorted
  }
  return range(1, q - 1).map((i) => i * unit)
}

const genT1Fix = (rng: Rng, spec: QuestionSpec): Question => {
  const denoms = spec.difficulty === 3 ? [5, 6, 8] : [3, 4, 5, 6]
  const target = properFraction(rng, denoms)
  const steps = target.d * 4
  const shape = rng.pick(['persegi', 'batang'] as const)
  const choices = buildChoices(rng, target, readingDistractors(target), optionCount(spec.difficulty), isEquivalent, nearFraction(rng, target.d))
  return {
    ...baseOf(spec),
    kind: 'T1-perbaiki',
    shape,
    target,
    colored: range(0, target.n - 1),
    startCuts: uneven(rng, target.d, steps),
    snapSteps: steps,
    choices,
    instruction: t('ins.T1.perbaiki'),
    hints: hintsFor('T1.perbaiki', { p: target.n, q: target.d }),
  }
}

const L4_BASES: Fraction[] = [frac(1, 2), frac(1, 3), frac(2, 3), frac(1, 4), frac(3, 4), frac(1, 5), frac(2, 5), frac(3, 5)]

const level4Base = (rng: Rng, difficulty: Difficulty, maxProduct: number): { base: Fraction; m: number } => {
  for (let guard = 0; guard < 200; guard += 1) {
    const pool = difficulty === 1 ? L4_BASES.filter((b) => b.d === 2 || b.d === 4) : L4_BASES
    const base = rng.pick(pool)
    const m = difficulty === 1 ? 2 : difficulty === 2 ? rng.int(2, 3) : rng.int(2, 5)
    if (base.d * m <= maxProduct) return { base, m }
  }
  return { base: frac(1, 2), m: 2 }
}

const equivalentTraps = (base: Fraction, m: number): Draft<Fraction>[] => {
  const traps: Draft<Fraction>[] = [{ value: frac(base.n + m, base.d + m), tag: 'senilai_menambah' }]
  if (base.n * m < base.d) traps.push({ value: frac(base.n * m, base.d), tag: 'senilai_satu_sisi' })
  traps.push({ value: frac(base.n, base.d * m), tag: 'senilai_satu_sisi' })
  return traps
}

const equivalentFiller = (rng: Rng, base: Fraction, m: number) => () => {
  const d = rng.pick([base.d * m, base.d * m, base.d, 6, 8, 10])
  return frac(rng.int(1, d - 1), d)
}

const genT1Split = (rng: Rng, spec: QuestionSpec): Question => {
  const { base, m } = level4Base(rng, spec.difficulty, 10)
  const correct = frac(base.n * m, base.d * m)
  const choices = buildChoices(rng, correct, equivalentTraps(base, m), optionCount(spec.difficulty), isEquivalent, equivalentFiller(rng, base, m))
  return {
    ...baseOf(spec),
    kind: 'T1-bagi-lagi',
    shape: shapeFor(rng, [base.d, base.d * m]),
    base,
    multiplier: m,
    choices,
    instruction: t('ins.T1.bagi_lagi', { m }),
    hints: hintsFor('T1.bagi_lagi'),
  }
}

const genT2Pick = (rng: Rng, spec: QuestionSpec): Question => {
  const target = properFraction(rng, LEVEL1_DENOMS[spec.difficulty])
  const choices = buildChoices(rng, target, readingDistractors(target), optionCount(spec.difficulty), isEquivalent, nearFraction(rng, target.d))
  return {
    ...baseOf(spec),
    kind: 'T2-a',
    shape: shapeFor(rng, [target.d]),
    target,
    colored: coloredIndices(rng, target.d, target.n, spec.difficulty === 3),
    choices,
    instruction: t('ins.T2.a'),
    hints: hintsFor('T2.a', { p: target.n, q: target.d }),
  }
}

const genT2NotFraction = (rng: Rng, spec: QuestionSpec): Question => {
  const q = rng.pick([3, 4, 5])
  const p = rng.int(1, q - 1)
  const steps = q * 4
  const cuts = uneven(rng, q, steps)
  const edges = [0, ...cuts, steps]
  const widths = edges.slice(1).map((e, i) => (e - (edges[i] ?? 0)) / steps)
  const fake = frac(p, q)
  const traps: Draft<Fraction | 'bukan'>[] = [
    { value: fake, tag: 'bagian_tak_sama' },
    { value: frac(q - p === p ? Math.max(1, p - 1) : q - p, q), tag: 'bagian_tak_sama' },
  ]
  const same = (a: Fraction | 'bukan', b: Fraction | 'bukan') =>
    a === 'bukan' || b === 'bukan' ? a === b : isEquivalent(a, b)
  const choices = buildChoices<Fraction | 'bukan'>(rng, 'bukan', traps, 3, same, () => frac(rng.int(1, q - 1), q))
  return {
    ...baseOf(spec),
    kind: 'T2-bukan',
    shape: rng.pick(['persegi', 'batang'] as const),
    widths,
    colored: range(0, p - 1),
    choices,
    instruction: t('ins.T2.bukan'),
    hints: hintsFor('T2.bukan'),
  }
}

const genT2Write = (rng: Rng, spec: QuestionSpec): Question => {
  const target = properFraction(rng, LEVEL1_DENOMS[spec.difficulty])
  return {
    ...baseOf(spec),
    kind: 'T2-c',
    shape: shapeFor(rng, [target.d]),
    target,
    colored: coloredIndices(rng, target.d, target.n, spec.difficulty === 3),
    instruction: t('ins.T2.c'),
    hints: hintsFor('T2.c', { p: target.n, q: target.d }),
  }
}

const genT2Listen = (rng: Rng, spec: QuestionSpec): Question => {
  const target = properFraction(rng, LEVEL1_DENOMS[spec.difficulty])
  const shape = shapeFor(rng, [target.d])
  const choices = buildChoices(rng, target, readingDistractors(target, 8).filter((c) => c.value.n < c.value.d), optionCount(spec.difficulty), isEquivalent, nearFraction(rng, target.d))
  const spoken = readFraction(target)
  return {
    ...baseOf(spec),
    kind: 'T2-d',
    shape,
    target,
    spoken,
    choices,
    instruction: t('ins.T2.d'),
    narration: `${t('ins.T2.d')} ${spoken}.`,
    hints: hintsFor('T2.d', { bacaan: spoken, p: target.n, q: target.d }),
  }
}

// ---------------------------------------------------------------- Level 2 dan 3: T3, T4, T5

export const unitPair = (rng: Rng, difficulty: Difficulty): [Fraction, Fraction] => {
  for (let guard = 0; guard < 200; guard += 1) {
    const a = rng.int(difficulty === 3 ? 6 : 2, 10)
    const b = rng.int(difficulty === 3 ? 6 : 2, 10)
    const gap = Math.abs(a - b)
    const fits = difficulty === 1 ? gap >= 3 : difficulty === 2 ? gap === 1 || gap === 2 : gap >= 1
    if (a !== b && fits) return [frac(1, a), frac(1, b)]
  }
  return [frac(1, 2), frac(1, 6)]
}

const LEVEL3_DENOMS = [4, 5, 6, 8, 10]

export const sameDenominatorPair = (rng: Rng, difficulty: Difficulty): [Fraction, Fraction] => {
  for (let guard = 0; guard < 200; guard += 1) {
    const d = difficulty === 3 ? rng.pick([8, 10]) : rng.pick(LEVEL3_DENOMS)
    const a = rng.int(1, d - 1)
    const b = rng.int(1, d - 1)
    const gap = Math.abs(a - b)
    const fits = difficulty === 1 ? gap >= 3 : difficulty === 2 ? gap === 1 || gap === 2 : gap === 1
    if (fits) return [frac(a, d), frac(b, d)]
  }
  return [frac(3, 8), frac(5, 8)]
}

const comparisonLevel = (spec: QuestionSpec, level: LevelId): 2 | 3 => {
  const from = spec.fromLevel ?? level
  return from === 2 ? 2 : 3
}

const genT3Tap = (rng: Rng, spec: QuestionSpec, level: LevelId): Question => {
  const kind = comparisonLevel(spec, level)
  const pair = kind === 2 ? unitPair(rng, spec.difficulty) : sameDenominatorPair(rng, spec.difficulty)
  return {
    ...baseOf(spec),
    kind: 'T3-ketuk',
    shape: shapeFor(rng, pair.map((f) => f.d)),
    pair,
    instruction: t('ins.T3.ketuk'),
    hints: hintsFor('T3.ketuk'),
  }
}

const genT3Symbol = (rng: Rng, spec: QuestionSpec, level: LevelId, practice: boolean): Question => {
  const kind = comparisonLevel(spec, level)
  const pair = kind === 2 ? unitPair(rng, spec.difficulty) : sameDenominatorPair(rng, spec.difficulty)
  const correct = compare(pair[0], pair[1]) > 0 ? 'lebih_besar' : 'lebih_kecil'
  const choices: Choice<'lebih_besar' | 'lebih_kecil' | 'sama'>[] = [
    { id: 'lebih_besar', value: 'lebih_besar', tag: correct === 'lebih_besar' ? null : kind === 2 ? 'penyebut_besar_pecahan_besar' : 'acak' },
    { id: 'lebih_kecil', value: 'lebih_kecil', tag: correct === 'lebih_kecil' ? null : kind === 2 ? 'penyebut_besar_pecahan_besar' : 'acak' },
    { id: 'sama', value: 'sama', tag: kind === 3 ? 'angka_terpisah' : 'acak' },
  ]
  return {
    ...baseOf(spec),
    kind: 'T3-simbol',
    shape: shapeFor(rng, pair.map((f) => f.d)),
    pair,
    choices,
    allowStack: practice,
    instruction: t('ins.T3.simbol'),
    hints: hintsFor('T3.simbol'),
  }
}

const genT4 = (rng: Rng, spec: QuestionSpec, level: LevelId): Question => {
  const kind = comparisonLevel(spec, level)
  const count = spec.difficulty === 1 ? 3 : spec.difficulty === 2 ? 4 : rng.int(4, 5)
  let values: Fraction[]
  if (kind === 2) {
    values = rng.shuffle(range(2, 10)).slice(0, count).map((d) => frac(1, d))
  } else {
    const d = rng.pick(LEVEL3_DENOMS.filter((x) => x - 1 >= count))
    values = rng.shuffle(range(1, d - 1)).slice(0, count).map((n) => frac(n, d))
  }
  const direction = spec.direction ?? (rng.chance(0.5) ? 'naik' : 'turun')
  const cards = rng.shuffle(values).map((value, i) => ({ id: `k${i}`, value, tag: null }))
  return {
    ...baseOf(spec),
    kind: 'T4',
    shape: shapeFor(rng, values.map((f) => f.d)),
    cards,
    direction,
    pictured: spec.difficulty !== 3,
    instruction: t('ins.T4.urut', { arah: direction === 'naik' ? 'paling kecil ke paling besar' : 'paling besar ke paling kecil' }),
    hints: hintsFor('T4.urut'),
  }
}

const genT5Drag = (rng: Rng, spec: QuestionSpec, level: LevelId): Question => {
  const kind = comparisonLevel(spec, level)
  const denoms = spec.difficulty === 3 ? [8, 10] : kind === 2 ? range(2, 10) : LEVEL3_DENOMS
  const d = rng.pick(denoms)
  const target = kind === 2 ? frac(1, d) : frac(rng.int(1, d - 1), d)
  const simbol = `${target.n}/${target.d}`
  return {
    ...baseOf(spec),
    kind: 'T5-seret',
    target,
    labels: spec.difficulty === 1 ? 'semua' : 'ujung',
    instruction: t('ins.T5.seret', { simbol }),
    narration: t('ins.T5.seret', { simbol: readFraction(target) }),
    hints: hintsFor('T5.seret', { p: target.n, q: target.d }),
  }
}

const genT5Equivalent = (rng: Rng, spec: QuestionSpec): Question => {
  const { base, m } = level4Base(rng, spec.difficulty, 10)
  const simbol = `${base.n}/${base.d}`
  return {
    ...baseOf(spec),
    kind: 'T5-senilai',
    reference: base,
    denominator: base.d * m,
    multiplier: m,
    instruction: t('ins.T5.senilai', { simbol }),
    narration: t('ins.T5.senilai', { simbol: readFraction(base) }),
    hints: hintsFor('T5.senilai', { simbol }),
  }
}

// ---------------------------------------------------------------- Level 4: T6

const genT6Match = (rng: Rng, spec: QuestionSpec): Question => {
  const pool = spec.difficulty === 1 ? L4_BASES.filter((b) => b.d === 2 || b.d === 4) : L4_BASES
  const count = spec.difficulty === 1 ? 3 : 4
  const bases = rng.shuffle(pool).slice(0, count)
  const pictures = bases.map((value, i) => ({ id: `g${i}`, value, tag: null }))
  const symbols = rng.shuffle(
    bases.map((b, i) => {
      const m = spec.difficulty === 1 ? 2 : b.d * 3 <= 12 ? rng.int(2, 3) : 2
      return { id: `s${i}`, value: frac(b.n * m, b.d * m), tag: null }
    }),
  )
  return {
    ...baseOf(spec),
    kind: 'T6-a',
    shape: shapeFor(rng, bases.map((b) => b.d)),
    pictures,
    symbols,
    instruction: t('ins.T6.a'),
    hints: hintsFor('T6.a'),
  }
}

const genT6Fill = (rng: Rng, spec: QuestionSpec): Question => {
  const { base, m } = level4Base(rng, spec.difficulty, 12)
  const big = frac(base.n * m, base.d * m)
  if (spec.difficulty === 3) {
    // Arah bagi: 4/8 = ?/2
    return {
      ...baseOf(spec),
      kind: 'T6-b',
      left: big,
      right: { n: null, d: base.d },
      answer: base.n,
      traps: [
        { value: big.n - (big.d - base.d), tag: 'senilai_menambah' },
        { value: big.n, tag: 'senilai_satu_sisi' },
      ],
      instruction: t('ins.T6.b'),
      hints: hintsFor('T6.b', { p: big.n, q: big.d, r: base.d, m: `1/${m}` }),
    }
  }
  const askTop = rng.chance(0.5)
  return {
    ...baseOf(spec),
    kind: 'T6-b',
    left: base,
    right: askTop ? { n: null, d: big.d } : { n: big.n, d: null },
    answer: askTop ? big.n : big.d,
    traps: askTop
      ? [
          { value: base.n + (big.d - base.d), tag: 'senilai_menambah' },
          { value: base.n, tag: 'senilai_satu_sisi' },
        ]
      : [
          { value: base.d + (big.n - base.n), tag: 'senilai_menambah' },
          { value: base.d, tag: 'senilai_satu_sisi' },
        ],
    instruction: t('ins.T6.b'),
    hints: hintsFor('T6.b', { p: base.n, q: askTop ? base.d : base.n, r: askTop ? big.d : big.n, m }),
  }
}

const genT6Pick = (rng: Rng, spec: QuestionSpec): Question => {
  const { base, m } = level4Base(rng, spec.difficulty, 12)
  const correct = frac(base.n * m, base.d * m)
  const choices = buildChoices(rng, correct, equivalentTraps(base, m), optionCount(spec.difficulty), isEquivalent, equivalentFiller(rng, base, m))
  const simbol = `${base.n}/${base.d}`
  return {
    ...baseOf(spec),
    kind: 'T6-c',
    shape: shapeFor(rng, [base.d]),
    reference: base,
    choices,
    instruction: t('ins.T6.c', { simbol }),
    narration: t('ins.T6.c', { simbol: readFraction(base) }),
    hints: hintsFor('T6.c'),
  }
}

// ---------------------------------------------------------------- Level 5: T7

const decimalValue = (rng: Rng, difficulty: Difficulty): { grid: 10 | 100; value: number } => {
  if (difficulty === 1) return { grid: 10, value: rng.int(1, 9) * 10 }
  if (difficulty === 2) return { grid: 100, value: rng.int(1, 19) * 5 }
  return { grid: 100, value: rng.int(1, 99) }
}

const FORM_LABEL: Record<DecimalForm, string> = { pecahan: 'pecahan', desimal: 'desimal', persen: 'persen' }

export const writeAs = (value: number, form: DecimalForm, grid: 10 | 100): string => {
  if (form === 'persen') return `${value}%`
  if (form === 'desimal') return formatDecimal(value)
  return grid === 10 && value % 10 === 0 ? `${value / 10}/10` : `${value}/100`
}

const decimalTraps = (value: number, form: DecimalForm, grid: 10 | 100): Draft<WrittenValue>[] => {
  if (form === 'persen') {
    return [
      { value: { label: `${String(value / 10).replace('.', ',')}%`, hundredths: value / 10 }, tag: 'persen_salah_geser' },
      { value: { label: `${value * 10}%`, hundredths: value * 10 }, tag: 'persen_salah_geser' },
    ]
  }
  if (form === 'desimal') {
    if (value % 10 === 0) return [{ value: { label: `0,0${value / 10}`, hundredths: value / 10 }, tag: 'desimal_nol_depan' }]
    if (value < 10) return [{ value: { label: `0,${value}`, hundredths: value * 10 }, tag: 'desimal_nol_depan' }]
    return [{ value: { label: `0,0${value}`, hundredths: value / 10 }, tag: 'desimal_nol_depan' }]
  }
  if (grid === 10) return [{ value: { label: `${value / 10}/100`, hundredths: value / 10 }, tag: 'desimal_nol_depan' }]
  return value % 10 === 0 ? [{ value: { label: `${value / 10}/100`, hundredths: value / 10 }, tag: 'desimal_nol_depan' }] : []
}

const decimalChoices = (rng: Rng, value: number, form: DecimalForm, grid: 10 | 100, difficulty: Difficulty) => {
  const correct = { label: writeAs(value, form, grid), hundredths: value }
  const step = grid === 10 ? 10 : value % 5 === 0 ? 5 : 1
  const filler = () => {
    const near = Math.min(99, Math.max(1, value + rng.pick([-2, -1, 1, 2]) * step))
    return { label: writeAs(near, form, grid), hundredths: near }
  }
  const same = (a: WrittenValue, b: WrittenValue) => a.hundredths === b.hundredths
  return buildChoices(rng, correct, decimalTraps(value, form, grid), optionCount(difficulty), same, filler)
}

const genT7Color = (rng: Rng, spec: QuestionSpec): Question => {
  const { grid, value } = decimalValue(rng, spec.difficulty)
  const form: DecimalForm = spec.story ? 'persen' : grid === 10 ? rng.pick(['pecahan', 'desimal'] as const) : rng.pick(['pecahan', 'desimal', 'persen'] as const)
  const prompt = writeAs(value, form, grid)
  return {
    ...baseOf(spec),
    kind: 'T7-a',
    grid,
    target: value,
    form,
    prompt,
    instruction: t('ins.T7.a', { tujuan: `${FORM_LABEL[form]} ${prompt}` }),
    hints: hintsFor('T7.a', { q: grid }),
  }
}

const genT7Read = (rng: Rng, spec: QuestionSpec): Question => {
  const { grid, value } = decimalValue(rng, spec.difficulty)
  const form: DecimalForm = spec.testTag === 'persen_salah_geser' ? 'persen' : rng.pick(['desimal', 'pecahan'] as const)
  return {
    ...baseOf(spec),
    kind: 'T7-b',
    grid,
    colored: grid === 10 ? value / 10 : value,
    form,
    choices: decimalChoices(rng, value, form, grid, spec.difficulty),
    instruction: t('ins.T7.b', { tujuan: FORM_LABEL[form] }),
    hints: hintsFor('T7.b', { p: grid === 10 ? value / 10 : value, q: grid }),
  }
}

const genT7Convert = (rng: Rng, spec: QuestionSpec): Question => {
  const { grid, value } = decimalValue(rng, spec.difficulty)
  const [from, to]: [DecimalForm, DecimalForm] =
    spec.testTag === 'persen_salah_geser'
      ? rng.pick([['desimal', 'persen'], ['pecahan', 'persen']] as const).slice() as [DecimalForm, DecimalForm]
      : rng.pick([['pecahan', 'desimal'], ['desimal', 'pecahan']] as const).slice() as [DecimalForm, DecimalForm]
  return {
    ...baseOf(spec),
    kind: 'T7-c',
    from,
    to,
    source: writeAs(value, from, grid),
    value,
    choices: decimalChoices(rng, value, to, grid, spec.difficulty),
    instruction: t('ins.T7.c', { asal: `${FORM_LABEL[from]} ${writeAs(value, from, grid)}`, tujuan: FORM_LABEL[to] }),
    hints: hintsFor('T7.c'),
  }
}

// ---------------------------------------------------------------- T8: cerita pelanggan

const story = (text: string, customers: Customer[]): Story => ({ text, customers })

export const wrapStory = (rng: Rng, question: Question): Question => {
  const [a, b] = pickCustomers(rng, 2) as [Customer, Customer]
  switch (question.kind) {
    case 'T1-warnai':
      return {
        ...question,
        story: story(`${a.name} memesan ${readFraction(question.target)} ${CAKE_NAME[question.shape]}. Warnai bagian pesanannya.`, [a]),
      }
    case 'T1-potong':
      return {
        ...question,
        story: story(`${a.name} memesan ${readFraction(question.target)} ${CAKE_NAME[question.shape]}. Bantu potong dan warnai pesanannya.`, [a]),
      }
    case 'T3-ketuk': {
      const [x, y] = question.pair
      const cake = CAKE_NAME[question.shape]
      const verb = x.n === 1 && y.n === 1 ? 'dapat' : 'membeli'
      const ask = verb === 'dapat' ? 'Siapa yang jatahnya lebih besar?' : 'Siapa yang membeli lebih banyak?'
      return {
        ...question,
        story: story(`${a.name} ${verb} ${readFraction(x)} ${cake}, ${b.name} ${verb} ${readFraction(y)}. ${ask}`, [a, b]),
      }
    }
    case 'T4':
      return {
        ...question,
        story: story(`${a.name} menata potongan ${CAKE_NAME[question.shape]} di etalase. Bantu urutkan potongannya.`, [a]),
      }
    case 'T6-c':
      return {
        ...question,
        story: story(
          `Etalase menjual ${readFraction(question.reference)} ${CAKE_NAME[question.shape]}. ${a.name} ingin potongan yang sama banyaknya. Pilih yang sama.`,
          [a],
        ),
      }
    case 'T7-a':
      return {
        ...question,
        story: story(`${a.name} mendapat diskon ${question.target}% untuk kue lapis. Warnai bagian diskonnya.`, [a]),
      }
    default:
      return { ...question, story: story(`Pesanan dari ${a.name}.`, [a]) }
  }
}

// ---------------------------------------------------------------- Pintu masuk

let counter = 0
const baseOf = (spec: QuestionSpec) => {
  counter += 1
  return {
    id: `q${counter}`,
    level: (spec.fromLevel ?? 1) as LevelId,
    difficulty: spec.difficulty,
    testTag: spec.testTag,
    narration: '',
  }
}

export type GenerateContext = { level: LevelId; practice: boolean }

export const generateQuestion = (rng: Rng, spec: QuestionSpec, ctx: GenerateContext): Question => {
  const raw = (() => {
    switch (spec.kind) {
      case 'T1-warnai':
        return genT1Color(rng, spec)
      case 'T1-potong':
        return genT1Cut(rng, spec)
      case 'T1-perbaiki':
        return genT1Fix(rng, spec)
      case 'T1-bagi-lagi':
        return genT1Split(rng, spec)
      case 'T2-a':
        return genT2Pick(rng, spec)
      case 'T2-bukan':
        return genT2NotFraction(rng, spec)
      case 'T2-c':
        return genT2Write(rng, spec)
      case 'T2-d':
        return genT2Listen(rng, spec)
      case 'T3-ketuk':
        return genT3Tap(rng, spec, ctx.level)
      case 'T3-simbol':
        return genT3Symbol(rng, spec, ctx.level, ctx.practice)
      case 'T4':
        return genT4(rng, spec, ctx.level)
      case 'T5-seret':
        return genT5Drag(rng, spec, ctx.level)
      case 'T5-senilai':
        return genT5Equivalent(rng, spec)
      case 'T6-a':
        return genT6Match(rng, spec)
      case 'T6-b':
        return genT6Fill(rng, spec)
      case 'T6-c':
        return genT6Pick(rng, spec)
      case 'T7-a':
        return genT7Color(rng, spec)
      case 'T7-b':
        return genT7Read(rng, spec)
      case 'T7-c':
        return genT7Convert(rng, spec)
    }
  })()
  const withLevel = { ...raw, level: spec.fromLevel ?? ctx.level, narration: raw.narration || raw.instruction }
  return spec.story ? wrapStory(rng, withLevel) : withLevel
}

/** Tanda pengenal parameter soal untuk mencegah pasangan pecahan identik dalam satu sesi. */
export const signature = (q: Question): string => {
  const f = (x: Fraction) => `${x.n}/${x.d}`
  switch (q.kind) {
    case 'T1-warnai':
    case 'T1-potong':
    case 'T1-perbaiki':
    case 'T2-a':
    case 'T2-c':
    case 'T2-d':
    case 'T5-seret':
      return `${q.kind}:${f(q.target)}`
    case 'T1-bagi-lagi':
      return `${q.kind}:${f(q.base)}x${q.multiplier}`
    case 'T2-bukan':
      return `${q.kind}:${q.widths.length}:${q.colored.length}`
    case 'T3-ketuk':
    case 'T3-simbol':
      return `T3:${[f(q.pair[0]), f(q.pair[1])].sort().join('|')}`
    case 'T4':
      return `T4:${q.cards.map((c) => f(c.value)).sort().join('|')}`
    case 'T5-senilai':
      return `${q.kind}:${f(q.reference)}x${q.multiplier}`
    case 'T6-a':
      return `${q.kind}:${q.pictures.map((c) => f(c.value)).sort().join('|')}`
    case 'T6-b':
      return `${q.kind}:${f(q.left)}=${q.right.n ?? '?'}/${q.right.d ?? '?'}`
    case 'T6-c':
      return `${q.kind}:${f(q.reference)}`
    case 'T7-a':
      return `T7:${q.target}`
    case 'T7-b':
      return `T7:${q.colored * (q.grid === 10 ? 10 : 1)}`
    case 'T7-c':
      return `T7:${q.value}`
  }
}

export { isSame }
