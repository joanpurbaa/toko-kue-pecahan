import { frac, type Fraction } from '@/lib/fraction'
import { t, tDynamic, type CopyKey } from './copy'
import type { LevelId, Shape, Tag } from '@/engine/types'

export type CardVisual =
  | { kind: 'kue'; shape: Shape; parts: number; colored: number[] }
  | { kind: 'tidak-sama'; widths: number[]; colored: number[] }
  | { kind: 'simbol'; value: Fraction }
  | { kind: 'banding'; shape: Shape; values: Fraction[] }
  | { kind: 'tumpuk'; values: Fraction[] }
  | { kind: 'kali'; from: Fraction; by: number }
  | { kind: 'garis'; denominator: number; mark: number }
  | { kind: 'kisi'; grid: 10 | 100; colored: number; caption?: string }

export type LessonCard = { id: string; title: string; body: string; visual: CardVisual }

export type LevelInfo = {
  id: LevelId
  title: string
  short: string
  goal: string
  cards: LessonCard[]
  enrichment: LessonCard
}

const card = (id: string, visual: CardVisual): LessonCard => ({
  id,
  title: tDynamic(`${id}.judul`),
  body: tDynamic(`${id}.isi`),
  visual,
})

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export const LEVELS: Record<LevelId, LevelInfo> = {
  1: {
    id: 1,
    title: t('peta.level1'),
    short: 'Potong yang Adil',
    goal: 'Mengenal pecahan sebagai bagian dari keseluruhan yang dibagi sama besar.',
    cards: [
      card('m1.1', { kind: 'kue', shape: 'lingkaran', parts: 4, colored: [] }),
      card('m1.2', { kind: 'kue', shape: 'lingkaran', parts: 4, colored: [0] }),
      card('m1.3', { kind: 'simbol', value: frac(1, 4) }),
      card('m1.4', { kind: 'tidak-sama', widths: [0.4, 0.2, 0.25, 0.15], colored: [0] }),
    ],
    enrichment: { id: 'p1', title: 'Tantangan', body: t('p1.isi'), visual: { kind: 'kue', shape: 'lingkaran', parts: 6, colored: [] } },
  },
  2: {
    id: 2,
    title: t('peta.level2'),
    short: 'Rak Jatah Kue',
    goal: 'Membandingkan dan mengurutkan pecahan berpembilang satu.',
    cards: [
      card('m2.1', { kind: 'banding', shape: 'lingkaran', values: [frac(1, 2), frac(1, 4), frac(1, 8)] }),
      card('m2.2', { kind: 'banding', shape: 'persegi', values: [frac(1, 2), frac(1, 3), frac(1, 4)] }),
      card('m2.3', { kind: 'tumpuk', values: [frac(1, 2), frac(1, 4)] }),
      card('m2.4', { kind: 'garis', denominator: 4, mark: 1 }),
    ],
    enrichment: { id: 'p2', title: 'Tantangan', body: t('p2.isi'), visual: { kind: 'tumpuk', values: [frac(1, 8), frac(1, 10)] } },
  },
  3: {
    id: 3,
    title: t('peta.level3'),
    short: 'Etalase Sama Besar',
    goal: 'Membandingkan dan mengurutkan pecahan berpenyebut sama.',
    cards: [
      card('m3.1', { kind: 'kue', shape: 'persegi', parts: 8, colored: range(3) }),
      card('m3.2', { kind: 'banding', shape: 'persegi', values: [frac(3, 8), frac(5, 8)] }),
      card('m3.3', { kind: 'banding', shape: 'batang', values: [frac(1, 6), frac(4, 6), frac(2, 6)] }),
      card('m3.4', { kind: 'garis', denominator: 8, mark: 3 }),
    ],
    enrichment: { id: 'p3', title: 'Tantangan', body: t('p3.isi'), visual: { kind: 'garis', denominator: 9, mark: 0 } },
  },
  4: {
    id: 4,
    title: t('peta.level4'),
    short: 'Kue Kembar',
    goal: 'Mengenal pecahan senilai dengan gambar dan simbol.',
    cards: [
      card('m4.1', { kind: 'tumpuk', values: [frac(1, 2), frac(2, 4)] }),
      card('m4.2', { kind: 'tumpuk', values: [frac(1, 2), frac(2, 4), frac(4, 8)] }),
      card('m4.3', { kind: 'kali', from: frac(1, 2), by: 2 }),
      card('m4.4', { kind: 'tumpuk', values: [frac(1, 2), frac(2, 3)] }),
    ],
    enrichment: { id: 'p4', title: 'Tantangan', body: t('p4.isi'), visual: { kind: 'tumpuk', values: [frac(1, 3), frac(2, 6)] } },
  },
  5: {
    id: 5,
    title: t('peta.level5'),
    short: 'Diskon dan Persen',
    goal: 'Mengenal desimal persepuluhan, perseratusan, dan persen.',
    cards: [
      card('m5.1', { kind: 'kisi', grid: 10, colored: 3, caption: '3/10 = 0,3' }),
      card('m5.2', { kind: 'kisi', grid: 100, colored: 25, caption: '25/100 = 0,25' }),
      card('m5.3', { kind: 'kisi', grid: 100, colored: 25, caption: '25/100 = 25%' }),
      card('m5.4', { kind: 'kisi', grid: 100, colored: 50, caption: 'Diskon 50% = setengah' }),
    ],
    enrichment: { id: 'p5', title: 'Tantangan', body: t('p5.isi'), visual: { kind: 'kisi', grid: 10, colored: 5 } },
  },
}

export const LEVEL_IDS: LevelId[] = [1, 2, 3, 4, 5]

/** Kartu "belajar lagi" per tag (copy.md bagian 7). */
const REMEDIAL: Record<Exclude<Tag, 'acak'>, { key: string; visual: CardVisual }> = {
  tertukar: { key: 'r.tertukar', visual: { kind: 'simbol', value: frac(1, 4) } },
  bagian_vs_bagian: { key: 'r.bagian_vs_bagian', visual: { kind: 'kue', shape: 'persegi', parts: 5, colored: [0, 1] } },
  bagian_tak_sama: { key: 'r.bagian_tak_sama', visual: { kind: 'tidak-sama', widths: [0.4, 0.2, 0.25, 0.15], colored: [1] } },
  penyebut_besar_pecahan_besar: { key: 'r.penyebut_besar', visual: { kind: 'banding', shape: 'lingkaran', values: [frac(1, 4), frac(1, 8)] } },
  urut_terbalik: { key: 'r.urut_terbalik', visual: { kind: 'banding', shape: 'batang', values: [frac(1, 5), frac(3, 5), frac(4, 5)] } },
  angka_terpisah: { key: 'r.angka_terpisah', visual: { kind: 'banding', shape: 'persegi', values: [frac(3, 8), frac(5, 8)] } },
  garis_off_by_one: { key: 'r.garis_off_by_one', visual: { kind: 'garis', denominator: 8, mark: 3 } },
  senilai_angka_beda: { key: 'r.angka_beda', visual: { kind: 'tumpuk', values: [frac(1, 2), frac(2, 4)] } },
  senilai_menambah: { key: 'r.menambah', visual: { kind: 'tumpuk', values: [frac(1, 2), frac(2, 3)] } },
  senilai_satu_sisi: { key: 'r.satu_sisi', visual: { kind: 'kali', from: frac(1, 3), by: 2 } },
  desimal_nol_depan: { key: 'r.nol_depan', visual: { kind: 'kisi', grid: 10, colored: 3, caption: '3/10 = 0,3' } },
  desimal_nol_belakang: { key: 'r.nol_belakang', visual: { kind: 'kisi', grid: 10, colored: 1, caption: '0,1 = 0,10' } },
  persen_salah_geser: { key: 'r.persen_geser', visual: { kind: 'kisi', grid: 100, colored: 25, caption: '0,25 = 25%' } },
}

export const remedialCard = (tag: Tag): LessonCard | null => {
  if (tag === 'acak') return null
  const entry = REMEDIAL[tag]
  return {
    id: entry.key,
    title: tDynamic(`${entry.key}.judul`),
    body: tDynamic(`${entry.key}.isi`),
    visual: entry.visual,
  }
}

export const TAG_LABEL = (tag: Tag): string => tDynamic(`guru.tag.${tag}`, {}, tag)

export const goalLabel = (level: LevelId): string => {
  const keys: Record<LevelId, CopyKey> = {
    1: 'skor.tujuan0',
    2: 'skor.tujuan1',
    3: 'skor.tujuan2',
    4: 'skor.tujuan3',
    5: 'skor.tujuan4',
  }
  return t(keys[level])
}
