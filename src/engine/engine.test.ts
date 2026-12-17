import { describe, expect, it } from 'vitest'
import { compare, isEquivalent, readFraction, type Fraction } from '@/lib/fraction'
import { applyFirstStep, checkAnswer, correctOrder, initialAnswer, piecesAreEqual } from './check'
import { COMPOSITION, FINAL_EXAM, finalExamSet, generateSet } from './compose'
import { generateQuestion } from './generate'
import { createRng } from './rng'
import type { Choice, LevelId, Question, QuestionSpec } from './types'

const SEEDS = 1000
const LEVELS: LevelId[] = [1, 2, 3, 4, 5]

const allSpecs: { level: LevelId; spec: QuestionSpec; practice: boolean }[] = LEVELS.flatMap((level) => [
  ...COMPOSITION[level].practice.map((spec) => ({ level, spec, practice: true })),
  ...COMPOSITION[level].exam.map((spec) => ({ level, spec, practice: false })),
])

const choicesOf = (q: Question): Choice<unknown>[] | null => ('choices' in q ? (q.choices as Choice<unknown>[]) : null)

const valueKey = (v: unknown): string => {
  if (v && typeof v === 'object' && 'hundredths' in v) return `h${(v as { hundredths: number }).hundredths}`
  if (v && typeof v === 'object' && 'n' in v) {
    const f = v as Fraction
    return `f${(f.n / f.d).toFixed(6)}`
  }
  return String(v)
}

describe('pustaka pecahan', () => {
  it('membaca pecahan sesuai keputusan', () => {
    expect(readFraction({ n: 1, d: 2 })).toBe('setengah')
    expect(readFraction({ n: 1, d: 4 })).toBe('seperempat')
    expect(readFraction({ n: 3, d: 4 })).toBe('tiga per empat')
    expect(readFraction({ n: 7, d: 100 })).toBe('tujuh per seratus')
    expect(readFraction({ n: 25, d: 100 })).toBe('dua puluh lima per seratus')
  })
  it('membandingkan dengan perkalian silang', () => {
    expect(compare({ n: 1, d: 3 }, { n: 1, d: 4 })).toBeGreaterThan(0)
    expect(isEquivalent({ n: 2, d: 4 }, { n: 1, d: 2 })).toBe(true)
  })
})

describe('properti pembangkit (1000 seed per spesifikasi)', () => {
  it.each(allSpecs.map((x, i) => [`${x.level}-${i}-${x.spec.kind}-k${x.spec.difficulty}`, x] as const))('%s', (_name, { level, spec, practice }) => {
    const firstPosition = new Map<number, number>()
    let choiceCount = 0
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      const q = generateQuestion(createRng(seed), spec, { level: spec.fromLevel ?? level, practice })
      const again = generateQuestion(createRng(seed), spec, { level: spec.fromLevel ?? level, practice })
      expect({ ...again, id: q.id }).toEqual(q)
      expect(q.hints).toHaveLength(3)
      q.hints.forEach((h) => expect(h.length).toBeGreaterThan(0))
      expect(q.instruction.length).toBeGreaterThan(0)

      const choices = choicesOf(q)
      if (choices && q.kind !== 'T3-simbol') {
        expect(choices.filter((c) => c.tag === null)).toHaveLength(1)
        const expected = q.kind === 'T2-bukan' ? 3 : q.difficulty === 1 ? 3 : 4
        expect(choices).toHaveLength(expected)
        choices.forEach((c) => {
          const v = c.value as Fraction
          if (v && typeof v === 'object' && 'n' in v && q.kind !== 'T2-a' && q.kind !== 'T1-perbaiki') expect(v.n).toBeLessThan(v.d)
        })
        expect(new Set(choices.map((c) => valueKey(c.value))).size).toBe(choices.length)
        const pos = choices.findIndex((c) => c.tag === null)
        firstPosition.set(pos, (firstPosition.get(pos) ?? 0) + 1)
        choiceCount += 1
      }
      if (q.kind === 'T3-ketuk' || q.kind === 'T3-simbol') expect(compare(q.pair[0], q.pair[1])).not.toBe(0)
      if (q.kind === 'T1-perbaiki') {
        expect(piecesAreEqual(q.startCuts, q.snapSteps)).toBe(false)
        const fixed = Array.from({ length: q.target.d - 1 }, (_, i) => ((i + 1) * q.snapSteps) / q.target.d)
        expect(piecesAreEqual(fixed, q.snapSteps)).toBe(true)
      }
      if (q.kind === 'T7-a') expect(Number.isInteger(q.target)).toBe(true)
      if (q.kind === 'T7-b') expect(Number.isInteger(q.colored)).toBe(true)
      if (q.story) {
        expect(q.story.text.split(/\s+/).length).toBeLessThanOrEqual(20)
        const names = q.story.customers.map((c) => c.name)
        expect(new Set(names).size).toBe(names.length)
      }
      const fracs: Fraction[] = []
      if ('target' in q && typeof q.target === 'object') fracs.push(q.target)
      if ('pair' in q) fracs.push(...q.pair)
      fracs.forEach((f) => {
        expect(f.n).toBeGreaterThan(0)
        expect(f.n).toBeLessThan(f.d)
        expect(f.d).toBeLessThanOrEqual(10)
      })
    }
    if (choiceCount > 0) {
      const max = Math.max(...firstPosition.values())
      expect(max / choiceCount).toBeLessThanOrEqual(0.6)
    }
  })
})

describe('validator', () => {
  it('menerima jawaban benar dan memberi tag pada jawaban salah umum', () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      for (const { level, spec, practice } of allSpecs) {
        const q = generateQuestion(createRng(seed), spec, { level: spec.fromLevel ?? level, practice })
        const good = solve(q)
        expect(checkAnswer(q as never, good as never).correct).toBe(true)
        const start = initialAnswer(q as never)
        expect(checkAnswer(q as never, start as never).correct).toBe(false)
        applyFirstStep(q as never, start as never)
      }
    }
  })
  it('T4 terbalik diberi tag yang sesuai level', () => {
    const q = generateQuestion(createRng(7), { kind: 'T4', difficulty: 2, testTag: 'urut_terbalik', direction: 'naik' }, { level: 3, practice: true })
    if (q.kind !== 'T4') throw new Error('jenis salah')
    const verdict = checkAnswer(q, { order: correctOrder(q).reverse() })
    expect(verdict.tag).toBe('urut_terbalik')
  })
})

describe('set soal', () => {
  it('tidak mengulang pasangan pecahan dalam satu sesi dan ujian akhir 15 soal', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      for (const level of LEVELS) {
        const set = generateSet(COMPOSITION[level].exam, seed, { level, practice: false })
        expect(set).toHaveLength(10)
      }
      const final = finalExamSet(seed)
      expect(final).toHaveLength(FINAL_EXAM.length)
      final.forEach((q) => expect(q.story).toBeDefined())
    }
  })
})

/** Penyelesai acuan: menghasilkan jawaban benar untuk tiap jenis soal. */
const solve = (q: Question): unknown => {
  const correctChoice = () => choicesOf(q)?.find((c) => c.tag === null)?.id ?? null
  switch (q.kind) {
    case 'T1-warnai':
      return { colored: Array.from({ length: q.target.n }, (_, i) => i) }
    case 'T1-potong':
      return { pieces: q.target.d, colored: Array.from({ length: q.target.n }, (_, i) => i) }
    case 'T1-perbaiki':
      return { cuts: Array.from({ length: q.target.d - 1 }, (_, i) => ((i + 1) * q.snapSteps) / q.target.d), choiceId: correctChoice(), moved: true }
    case 'T1-bagi-lagi':
      return { split: true, choiceId: correctChoice() }
    case 'T2-c':
      return { n: q.target.n, d: q.target.d }
    case 'T3-ketuk':
      return { picked: compare(q.pair[0], q.pair[1]) > 0 ? 0 : 1 }
    case 'T3-simbol':
      return { choiceId: compare(q.pair[0], q.pair[1]) > 0 ? 'lebih_besar' : 'lebih_kecil' }
    case 'T4':
      return { order: correctOrder(q) }
    case 'T5-seret':
      return { index: q.target.n }
    case 'T5-senilai':
      return { index: q.reference.n * q.multiplier }
    case 'T6-a':
      return {
        pairs: Object.fromEntries(q.pictures.map((p) => [p.id, q.symbols.find((s) => isEquivalent(s.value, p.value))?.id])),
      }
    case 'T6-b':
      return { value: q.answer }
    case 'T7-a':
      return { count: q.grid === 10 ? q.target / 10 : q.target }
    default:
      return { choiceId: correctChoice() }
  }
}
