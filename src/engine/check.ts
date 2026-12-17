import { compare, frac, isEquivalent, isSame, sortAsc, type Fraction } from '@/lib/fraction'
import type { AnswerOf, Choice, Kind, Question, Tag, Verdict } from './types'

type Q<K extends Kind> = Extract<Question, { kind: K }>

const right: Verdict = { correct: true, tag: null }
const wrong = (tag: Tag | null): Verdict => ({ correct: false, tag: tag ?? 'acak' })

const choiceVerdict = <V,>(choices: Choice<V>[], id: string | null): Verdict => {
  const choice = choices.find((c) => c.id === id)
  if (!choice) return wrong('acak')
  return choice.tag === null ? right : wrong(choice.tag)
}

/** Lebar bagian dari posisi garis (dalam langkah snap). */
export const widthsFromCuts = (cuts: number[], steps: number): number[] => {
  const edges = [0, ...[...cuts].sort((a, b) => a - b), steps]
  return edges.slice(1).map((e, i) => (e - (edges[i] ?? 0)) / steps)
}

/** Semua bagian dalam toleransi ±8% dari ukuran ideal. */
export const piecesAreEqual = (cuts: number[], steps: number): boolean => {
  const widths = widthsFromCuts(cuts, steps)
  const ideal = 1 / widths.length
  return widths.every((w) => Math.abs(w - ideal) <= ideal * 0.08)
}

export const correctOrder = (q: Q<'T4'>): string[] => {
  const asc = sortAsc(q.cards.map((c) => c.value))
  const ordered = q.direction === 'naik' ? asc : asc.reverse()
  return ordered.map((v) => q.cards.find((c) => isSame(c.value, v))?.id ?? '')
}

const checkers: { [K in Kind]: (q: Q<K>, a: AnswerOf<K>) => Verdict } = {
  'T1-warnai': (q, a) => {
    if (a.colored.length === q.target.n) return right
    return wrong(a.colored.length === q.target.d - q.target.n ? 'bagian_vs_bagian' : 'acak')
  },
  'T1-potong': (q, a) => {
    if (a.pieces === q.target.d && a.colored.length === q.target.n) return right
    if (a.pieces === q.target.n) return wrong('tertukar')
    if (a.pieces === q.target.d && a.colored.length === q.target.d - q.target.n) return wrong('bagian_vs_bagian')
    return wrong('acak')
  },
  'T1-perbaiki': (q, a) => {
    if (!piecesAreEqual(a.cuts, q.snapSteps)) return wrong('bagian_tak_sama')
    return choiceVerdict(q.choices, a.choiceId)
  },
  'T1-bagi-lagi': (q, a) => {
    const choice = q.choices.find((c) => c.id === a.choiceId)
    if (!choice) return wrong('acak')
    return isEquivalent(choice.value, q.base) ? right : wrong(choice.tag)
  },
  'T2-a': (q, a) => choiceVerdict(q.choices, a.choiceId),
  'T2-bukan': (q, a) => choiceVerdict(q.choices, a.choiceId),
  'T2-c': (q, a) => {
    const { n, d } = q.target
    if (a.n === n && a.d === d) return right
    if (a.n === d && a.d === n) return wrong('tertukar')
    if (a.n === n && a.d === d - n) return wrong('bagian_vs_bagian')
    return wrong('acak')
  },
  'T2-d': (q, a) => choiceVerdict(q.choices, a.choiceId),
  'T3-ketuk': (q, a) => {
    if (a.picked === null) return wrong('acak')
    const [x, y] = q.pair
    const bigger = compare(x, y) > 0 ? 0 : 1
    if (a.picked === bigger) return right
    return wrong(x.n === 1 && y.n === 1 ? 'penyebut_besar_pecahan_besar' : 'acak')
  },
  'T3-simbol': (q, a) => choiceVerdict(q.choices, a.choiceId),
  T4: (q, a) => {
    const expected = correctOrder(q)
    if (a.order.join() === expected.join()) return right
    if (a.order.join() === [...expected].reverse().join()) {
      const unit = q.cards.every((c) => c.value.n === 1)
      return wrong(unit ? 'penyebut_besar_pecahan_besar' : 'urut_terbalik')
    }
    return wrong('acak')
  },
  'T5-seret': (q, a) => {
    if (a.index === q.target.n) return right
    if (a.index !== null && Math.abs(a.index - q.target.n) === 1) return wrong('garis_off_by_one')
    return wrong('acak')
  },
  'T5-senilai': (q, a) => {
    const expected = q.reference.n * q.multiplier
    if (a.index === expected) return right
    if (a.index !== null && Math.abs(a.index - expected) === 1) return wrong('garis_off_by_one')
    return wrong('senilai_angka_beda')
  },
  'T6-a': (q, a) => {
    const allMatched = q.pictures.every((p) => a.pairs[p.id] !== undefined)
    if (!allMatched) return wrong('acak')
    const ok = q.pictures.every((p) => {
      const sym = q.symbols.find((s) => s.id === a.pairs[p.id])
      return sym !== undefined && isEquivalent(sym.value, p.value)
    })
    return ok ? right : wrong('senilai_angka_beda')
  },
  'T6-b': (q, a) => {
    if (a.value === q.answer) return right
    const trap = q.traps.find((tr) => tr.value === a.value)
    return wrong(trap?.tag ?? 'acak')
  },
  'T6-c': (q, a) => choiceVerdict(q.choices, a.choiceId),
  'T7-a': (q, a) => {
    const target = q.grid === 10 ? q.target / 10 : q.target
    if (a.count === target) return right
    const shifted = q.grid === 100 && (a.count * 10 === target || a.count === target * 10)
    if (shifted) return wrong(q.form === 'persen' ? 'persen_salah_geser' : 'desimal_nol_depan')
    return wrong('acak')
  },
  'T7-b': (q, a) => choiceVerdict(q.choices, a.choiceId),
  'T7-c': (q, a) => choiceVerdict(q.choices, a.choiceId),
}

export const checkAnswer = <K extends Kind>(q: Q<K>, a: AnswerOf<K>): Verdict =>
  (checkers[q.kind] as (q: Q<K>, a: AnswerOf<K>) => Verdict)(q, a)

// ---------------------------------------------------------------- Jawaban awal

const initial: { [K in Kind]: (q: Q<K>) => AnswerOf<K> } = {
  'T1-warnai': () => ({ colored: [] }),
  'T1-potong': () => ({ pieces: 1, colored: [] }),
  'T1-perbaiki': (q) => ({ cuts: [...q.startCuts], choiceId: null, moved: false }),
  'T1-bagi-lagi': () => ({ split: false, choiceId: null }),
  'T2-a': () => ({ choiceId: null }),
  'T2-bukan': () => ({ choiceId: null }),
  'T2-c': () => ({ n: null, d: null }),
  'T2-d': () => ({ choiceId: null }),
  'T3-ketuk': () => ({ picked: null }),
  'T3-simbol': () => ({ choiceId: null }),
  T4: () => ({ order: [] }),
  'T5-seret': () => ({ index: null }),
  'T5-senilai': () => ({ index: null }),
  'T6-a': () => ({ pairs: {} }),
  'T6-b': () => ({ value: null }),
  'T6-c': () => ({ choiceId: null }),
  'T7-a': () => ({ count: 0 }),
  'T7-b': () => ({ choiceId: null }),
  'T7-c': () => ({ choiceId: null }),
}

export const initialAnswer = <K extends Kind>(q: Q<K>): AnswerOf<K> => (initial[q.kind] as (q: Q<K>) => AnswerOf<K>)(q)

// ---------------------------------------------------------------- Tombol Periksa aktif?

const ready: { [K in Kind]: (q: Q<K>, a: AnswerOf<K>) => boolean } = {
  'T1-warnai': (_q, a) => a.colored.length > 0,
  'T1-potong': (_q, a) => a.pieces > 1 && a.colored.length > 0,
  'T1-perbaiki': (_q, a) => a.moved && a.choiceId !== null,
  'T1-bagi-lagi': (_q, a) => a.split && a.choiceId !== null,
  'T2-a': (_q, a) => a.choiceId !== null,
  'T2-bukan': (_q, a) => a.choiceId !== null,
  'T2-c': (_q, a) => a.n !== null && a.d !== null,
  'T2-d': (_q, a) => a.choiceId !== null,
  'T3-ketuk': (_q, a) => a.picked !== null,
  'T3-simbol': (_q, a) => a.choiceId !== null,
  T4: (q, a) => a.order.length === q.cards.length,
  'T5-seret': (_q, a) => a.index !== null,
  'T5-senilai': (_q, a) => a.index !== null,
  'T6-a': (q, a) => q.pictures.every((p) => a.pairs[p.id] !== undefined),
  'T6-b': (_q, a) => a.value !== null,
  'T6-c': (_q, a) => a.choiceId !== null,
  'T7-a': (_q, a) => a.count > 0,
  'T7-b': (_q, a) => a.choiceId !== null,
  'T7-c': (_q, a) => a.choiceId !== null,
}

export const isReady = <K extends Kind>(q: Q<K>, a: AnswerOf<K>): boolean =>
  (ready[q.kind] as (q: Q<K>, a: AnswerOf<K>) => boolean)(q, a)

// ---------------------------------------------------------------- Petunjuk tingkat 3: langkah pertama otomatis

const firstStep: { [K in Kind]: (q: Q<K>, a: AnswerOf<K>) => AnswerOf<K> } = {
  'T1-warnai': (_q, a) => ({ colored: a.colored.length > 0 ? a.colored : [0] }),
  'T1-potong': (q, a) => ({ pieces: q.target.d, colored: a.pieces === q.target.d ? a.colored : [] }),
  'T1-perbaiki': (q, a) => {
    const unit = q.snapSteps / q.target.d
    const cuts = [...a.cuts].sort((x, y) => x - y)
    const index = cuts.findIndex((c, i) => c !== (i + 1) * unit)
    if (index >= 0) cuts[index] = (index + 1) * unit
    return { ...a, cuts, moved: true }
  },
  'T1-bagi-lagi': (_q, a) => ({ ...a, split: true }),
  'T2-a': (_q, a) => a,
  'T2-bukan': (_q, a) => a,
  'T2-c': (q, a) => ({ ...a, d: q.target.d }),
  'T2-d': (_q, a) => a,
  'T3-ketuk': (_q, a) => a,
  'T3-simbol': (_q, a) => a,
  T4: (q) => ({ order: correctOrder(q).slice(0, 1) }),
  'T5-seret': (q) => ({ index: Math.max(0, q.target.n - 1) }),
  'T5-senilai': (q) => ({ index: Math.max(0, q.reference.n * q.multiplier - 1) }),
  'T6-a': (q, a) => {
    const first = q.pictures[0]
    const match = q.symbols.find((s) => first !== undefined && isEquivalent(s.value, first.value))
    if (!first || !match) return a
    return { pairs: { [first.id]: match.id } }
  },
  'T6-b': (_q, a) => a,
  'T6-c': (_q, a) => a,
  'T7-a': (q, a) => ({ count: Math.max(a.count, Math.min(q.grid === 10 ? 1 : 10, q.grid === 10 ? q.target / 10 : q.target)) }),
  'T7-b': (_q, a) => a,
  'T7-c': (_q, a) => a,
}

export const applyFirstStep = <K extends Kind>(q: Q<K>, a: AnswerOf<K>): AnswerOf<K> =>
  (firstStep[q.kind] as (q: Q<K>, a: AnswerOf<K>) => AnswerOf<K>)(q, a)

/** Opsi yang pasti salah untuk dicoret pada petunjuk tingkat 3 (soal pilihan). */
export const struckChoice = (q: Question): string | null => {
  if (!('choices' in q)) return null
  const list = q.choices as Choice<unknown>[]
  return list.find((c) => c.tag !== null)?.id ?? null
}

/** Jawaban benar dalam kalimat singkat untuk ulasan di layar skor. */
export const describeCorrect = (q: Question): string => {
  const f = (x: Fraction) => `${x.n}/${x.d}`
  switch (q.kind) {
    case 'T1-warnai':
    case 'T2-a':
    case 'T2-c':
    case 'T2-d':
      return f(q.target)
    case 'T1-potong':
      return `${q.target.d} bagian, ${q.target.n} berwarna`
    case 'T1-perbaiki':
      return `bagian sama besar, ${f(q.target)}`
    case 'T1-bagi-lagi':
      return f(frac(q.base.n * q.multiplier, q.base.d * q.multiplier))
    case 'T2-bukan':
      return 'Bukan pecahan'
    case 'T3-ketuk': {
      const [x, y] = q.pair
      return compare(x, y) > 0 ? f(x) : f(y)
    }
    case 'T3-simbol':
      return `${f(q.pair[0])} ${compare(q.pair[0], q.pair[1]) > 0 ? 'lebih besar dari' : 'lebih kecil dari'} ${f(q.pair[1])}`
    case 'T4':
      return correctOrder(q)
        .map((id) => q.cards.find((c) => c.id === id))
        .map((c) => (c ? f(c.value) : ''))
        .join(', ')
    case 'T5-seret':
      return f(q.target)
    case 'T5-senilai':
      return f(frac(q.reference.n * q.multiplier, q.denominator))
    case 'T6-a':
      return q.pictures.map((p) => f(p.value)).join(', ') + ' dengan pasangan senilainya'
    case 'T6-b':
      return String(q.answer)
    case 'T6-c':
    case 'T7-b':
    case 'T7-c': {
      const c = (q.choices as Choice<unknown>[]).find((x) => x.tag === null)
      const v = c?.value
      if (v && typeof v === 'object' && 'label' in v) return String((v as { label: string }).label)
      if (v && typeof v === 'object' && 'n' in v) return f(v as Fraction)
      return ''
    }
    case 'T7-a':
      return `${q.grid === 10 ? q.target / 10 : q.target} kotak`
  }
}
