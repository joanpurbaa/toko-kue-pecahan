'use client'

import { readFraction } from '@/lib/fraction'
import type { CardVisual, LessonCard } from '@/content/levels'
import { speak } from '@/lib/sound'
import { t } from '@/content/copy'
import { Cake } from './cake'
import { DecimalGrid } from './grid'
import { NumberLine } from './number-line'
import { Bubble, FractionText, Icon, Kuki, PxButton } from './pixel'
import { StackedBars } from './questions'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export const CardVisualView = ({ visual }: { visual: CardVisual }) => {
  switch (visual.kind) {
    case 'kue':
      return <Cake shape={visual.shape} parts={visual.parts} colored={visual.colored} size={visual.shape === 'batang' ? 76 : 56} />
    case 'tidak-sama':
      return <Cake shape="persegi" widths={visual.widths} colored={visual.colored} size={70} />
    case 'simbol':
      return (
        <div className="flex items-center gap-[calc(var(--u)*5)]">
          <FractionText value={visual.value} size="xl" />
          <div className="flex flex-col gap-[calc(var(--u)*5)] text-base">
            <span>
              <strong>{visual.value.n}</strong> = pembilang
              <span className="block text-sm text-ink-soft">bagian yang diambil</span>
            </span>
            <span>
              <strong>{visual.value.d}</strong> = penyebut
              <span className="block text-sm text-ink-soft">semua bagian</span>
            </span>
          </div>
        </div>
      )
    case 'banding':
      return (
        <div className="flex flex-wrap items-end justify-center gap-[calc(var(--u)*4)]">
          {visual.values.map((v, i) => (
            <figure key={i} className="flex flex-col items-center gap-[calc(var(--u)*2)]">
              <Cake shape={visual.shape} parts={v.d} colored={range(v.n)} size={visual.shape === 'batang' ? 40 : visual.values.length > 2 ? 24 : 32} />
              <figcaption>
                <FractionText value={v} size="md" />
              </figcaption>
            </figure>
          ))}
        </div>
      )
    case 'tumpuk':
      return <StackedBars values={visual.values} size={64} guide />
    case 'kali': {
      const to = { n: visual.from.n * visual.by, d: visual.from.d * visual.by }
      return (
        <div className="flex flex-col items-center gap-[calc(var(--u)*3)]">
          <div className="flex items-center gap-[calc(var(--u)*4)]" aria-label={`${readFraction(visual.from)} dikali ${visual.by} di atas dan di bawah menjadi ${readFraction(to)}`}>
            <FractionText value={visual.from} size="xl" />
            <span className="font-display flex flex-col items-center gap-[calc(var(--u)*5)] text-sm text-langit-tua" aria-hidden>
              <span>x{visual.by}</span>
              <span>x{visual.by}</span>
            </span>
            <FractionText value={to} size="xl" />
          </div>
          <StackedBars values={[visual.from, to]} size={60} />
        </div>
      )
    }
    case 'garis':
      return (
        <div className="w-full">
          <NumberLine denominator={visual.denominator} value={visual.mark > 0 ? visual.mark : null} labels="semua" numbering={visual.mark > 0} label={`Garis bilangan 0 sampai 1 dibagi ${visual.denominator}`} />
        </div>
      )
    case 'kisi':
      return (
        <figure className="flex flex-col items-center gap-[calc(var(--u)*2)]">
          <DecimalGrid grid={visual.grid} count={visual.colored} size={visual.grid === 10 ? 72 : 56} />
          {visual.caption && <figcaption className="font-display text-sm tabular">{visual.caption}</figcaption>}
        </figure>
      )
  }
}

export const LessonCardView = ({
  card,
  step,
  total,
  onNext,
  nextLabel,
  tone = 'materi',
}: {
  card: LessonCard
  step: number
  total: number
  onNext: () => void
  nextLabel?: string
  tone?: 'materi' | 'tambahan'
}) => (
  <div className="flex flex-1 flex-col">
    <article key={card.id} className="anim-blink flex flex-1 flex-col gap-[calc(var(--u)*4)] px-[calc(var(--u)*4)] py-[calc(var(--u)*4)]">
      <p className="text-sm text-ink-soft tabular">
        {tone === 'materi' ? t('tahap.materi') : t('tahap.tambahan')}, kartu {step} dari {total}
      </p>
      <h2 className="font-display text-base leading-relaxed sm:text-lg">{card.title}</h2>
      <div className="px-card flex min-h-[calc(var(--u)*50)] items-center justify-center p-[calc(var(--u)*4)]">
        <CardVisualView visual={card.visual} />
      </div>
      <div className="flex items-start gap-[calc(var(--u)*3)]">
        <Kuki mood={tone === 'tambahan' ? 'semangat' : 'netral'} px="kecil" />
        <Bubble className="flex-1">
          <p className="text-lg leading-snug">{card.body}</p>
        </Bubble>
        <button type="button" className="px-btn px-btn--plain px-btn--icon" aria-label={t('ui.dengar_lagi')} onClick={() => speak(`${card.title}. ${card.body}`)}>
          <Icon name="suara_on" px={2} />
        </button>
      </div>
    </article>
    <div className="sticky bottom-0 border-t-[length:var(--u)] border-ink bg-krem px-[calc(var(--u)*4)] pt-[calc(var(--u)*3)] pb-[calc(var(--u)*3+env(safe-area-inset-bottom))]">
      <PxButton className="w-full" onClick={onNext}>
        {nextLabel ?? t('ui.lanjut')}
      </PxButton>
    </div>
  </div>
)
