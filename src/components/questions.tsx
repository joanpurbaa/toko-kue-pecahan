'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { frac, readFraction, type Fraction } from '@/lib/fraction'
import { t } from '@/content/copy'
import { canSpeak, speak } from '@/lib/sound'
import { correctOrder, widthsFromCuts } from '@/engine/check'
import type { AnswerOf, Choice, Kind, Question, WrittenValue } from '@/engine/types'
import { Cake, CAKE_VIEW } from './cake'
import { DecimalGrid } from './grid'
import { NumberLine } from './number-line'
import { Customer, FractionText, Icon, PxButton } from './pixel'

type Q<K extends Kind> = Extract<Question, { kind: K }>
export type HintLevel = 0 | 1 | 2 | 3

type ViewProps<K extends Kind> = {
  q: Q<K>
  answer: AnswerOf<K>
  setAnswer: (a: AnswerOf<K>) => void
  hint: HintLevel
  locked: boolean
  onStack?: () => void
  struck: string | null
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ---------------------------------------------------------------- bagian kecil yang dipakai bersama

const Stage = ({ children }: { children: ReactNode }) => (
  <div className="flex w-full flex-col items-center gap-[calc(var(--u)*4)]">{children}</div>
)

type ChoiceItem = { id: string; content: ReactNode; label: string }

const ChoiceGrid = ({
  items,
  selected,
  onSelect,
  locked,
  struck,
  columns = 2,
}: {
  items: ChoiceItem[]
  selected: string | null
  onSelect: (id: string) => void
  locked: boolean
  struck: string | null
  columns?: 2 | 3
}) => (
  <div role="radiogroup" className={`grid w-full gap-[calc(var(--u)*3)] ${columns === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
    {items.map((item) => (
      <button
        key={item.id}
        type="button"
        role="radio"
        aria-checked={selected === item.id}
        aria-label={item.label}
        disabled={locked || struck === item.id}
        onClick={() => onSelect(item.id)}
        className={`px-option flex min-h-[calc(var(--u)*18)] items-center justify-center p-[calc(var(--u)*2)] ${struck === item.id ? 'is-struck' : ''}`}
      >
        {item.content}
      </button>
    ))}
  </div>
)

const fractionChoices = (choices: Choice<Fraction>[]): ChoiceItem[] =>
  choices.map((c) => ({ id: c.id, label: readFraction(c.value), content: <FractionText value={c.value} size="lg" /> }))

const writtenChoices = (choices: Choice<WrittenValue>[]): ChoiceItem[] =>
  choices.map((c) => ({
    id: c.id,
    label: c.value.label.replace('/', ' per '),
    content: c.value.label.includes('/') ? (
      <FractionText value={{ n: c.value.label.split('/')[0] ?? '', d: c.value.label.split('/')[1] ?? '' }} size="lg" />
    ) : (
      <span className="font-display text-xl tabular">{c.value.label}</span>
    ),
  }))

/** Batang-batang pecahan bertumpuk dari keseluruhan yang sama panjang. */
export const StackedBars = ({ values, size = 70, guide = false }: { values: Fraction[]; size?: number; guide?: boolean }) => (
  <div className="relative flex flex-col items-start gap-[calc(var(--u)*2)]" role="img" aria-label={`Batang ditumpuk: ${values.map(readFraction).join(', ')}`}>
    {values.map((v, i) => (
      <div key={i} className="flex items-center gap-[calc(var(--u)*3)]">
        <Cake shape="batang" parts={v.d} colored={range(v.n)} size={size} label={`${readFraction(v)}`} />
        <FractionText value={v} size="sm" />
      </div>
    ))}
    {guide && <span aria-hidden className="pointer-events-none absolute top-0 bottom-0 border-l-[length:var(--u)] border-dashed border-langit-tua" style={{ left: `calc(var(--u) * ${size} * ${(values[0]?.n ?? 0) / (values[0]?.d ?? 1)} * 0.96 + var(--u) * ${size} * 0.02)` }} />}
  </div>
)

const NumberPad = ({ onDigit, onErase, disabled }: { onDigit: (d: number) => void; onErase: () => void; disabled: boolean }) => (
  <div className="grid w-full max-w-[calc(var(--u)*80)] grid-cols-5 gap-[calc(var(--u)*2)]" aria-label="Papan angka">
    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => (
      <button key={d} type="button" disabled={disabled} onClick={() => onDigit(d)} className="px-option font-display text-lg">
        {d}
      </button>
    ))}
    <button type="button" disabled={disabled} onClick={onErase} className="px-option col-span-5 text-lg">
      {t('ui.hapus')}
    </button>
  </div>
)

const SlotBox = ({ value, active, onClick, label, disabled }: { value: number | null; active: boolean; onClick: () => void; label: string; disabled: boolean }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={`${label}: ${value ?? 'kosong'}`}
    aria-pressed={active}
    className={`font-display flex h-[calc(var(--u)*16)] w-[calc(var(--u)*20)] items-center justify-center border-[length:var(--u)] text-2xl tabular ${
      active ? 'border-ink bg-mentega' : 'border-dashed border-ink bg-putih'
    }`}
  >
    {value ?? ''}
  </button>
)

const appendDigit = (current: number | null, digit: number): number => {
  const next = Number(`${current ?? ''}${digit}`)
  return next > 99 ? digit : next
}

const dropDigit = (current: number | null): number | null => {
  if (current === null) return null
  const s = String(current).slice(0, -1)
  return s === '' ? null : Number(s)
}

// ---------------------------------------------------------------- T1

const T1Color = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T1-warnai'>) => {
  const toggle = (i: number) =>
    setAnswer({ colored: answer.colored.includes(i) ? answer.colored.filter((x) => x !== i) : [...answer.colored, i] })
  return (
    <Stage>
      <Cake shape={q.shape} parts={q.target.d} colored={answer.colored} onToggle={toggle} disabled={locked} highlight={hint >= 2} size={q.shape === 'batang' ? 78 : 64} />
      <p className="tabular text-ink-soft" aria-live="polite">
        {answer.colored.length} dari {q.target.d} bagian berwarna
      </p>
    </Stage>
  )
}

const T1Cut = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T1-potong'>) => {
  const setPieces = (n: number) => setAnswer({ pieces: n, colored: answer.colored.filter((i) => i < n) })
  const toggle = (i: number) =>
    setAnswer({ ...answer, colored: answer.colored.includes(i) ? answer.colored.filter((x) => x !== i) : [...answer.colored, i] })
  return (
    <Stage>
      <div className="flex items-center gap-[calc(var(--u)*3)]">
        <button type="button" className="px-option font-display h-[56px] w-[56px] text-xl" aria-label="Kurangi potongan" disabled={locked || answer.pieces <= 1} onClick={() => setPieces(answer.pieces - 1)}>
          -
        </button>
        <div className="flex min-w-[calc(var(--u)*34)] flex-col items-center">
          <Icon name="pisau" px={3} />
          <span className="font-bold" aria-live="polite">
            {answer.pieces} bagian
          </span>
        </div>
        <button type="button" className="px-option font-display h-[56px] w-[56px] text-xl" aria-label="Tambah potongan" disabled={locked || answer.pieces >= q.maxPieces} onClick={() => setPieces(answer.pieces + 1)}>
          +
        </button>
      </div>
      <Cake shape={q.shape} parts={answer.pieces} colored={answer.colored} onToggle={answer.pieces > 1 ? toggle : undefined} disabled={locked} highlight={hint >= 2} size={q.shape === 'batang' ? 78 : 62} />
      <p className="tabular text-ink-soft">{answer.pieces > 1 ? `${answer.colored.length} bagian berwarna` : 'Tekan + untuk memotong kue.'}</p>
    </Stage>
  )
}

const T1Fix = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T1-perbaiki'>) => {
  const { w } = CAKE_VIEW[q.shape]
  const widths = widthsFromCuts(answer.cuts, q.snapSteps)
  const ideal = 1 / q.target.d
  const worst = widths.reduce((best, width, i) => (Math.abs(width - ideal) > Math.abs((widths[best] ?? 0) - ideal) ? i : best), 0)
  const [active, setActive] = useState<number | null>(null)

  const moveCut = (index: number, step: number) => {
    const sorted = [...answer.cuts].sort((a, b) => a - b)
    const min = (sorted[index - 1] ?? 0) + 1
    const max = (sorted[index + 1] ?? q.snapSteps) - 1
    sorted[index] = Math.min(max, Math.max(min, step))
    setAnswer({ ...answer, cuts: sorted, moved: true })
  }

  const stepFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * (w + 4) - 2
    return Math.round(((x - 4) / (w - 8)) * q.snapSteps)
  }

  const sorted = [...answer.cuts].sort((a, b) => a - b)
  return (
    <Stage>
      <div className="relative" style={{ width: 'calc(var(--u) * 78)' }}>
        <Cake shape={q.shape} widths={widths} colored={q.colored} size={78} highlightPieces={hint >= 2 ? [worst] : []} />
        <svg
          viewBox={`-2 -2 ${w + 4} ${CAKE_VIEW[q.shape].h + 6}`}
          className="absolute inset-0 h-full w-full"
          style={{ touchAction: 'none' }}
          onPointerMove={(e) => {
            if (active !== null && !locked) moveCut(active, stepFromPointer(e))
          }}
          onPointerUp={() => setActive(null)}
          onPointerCancel={() => setActive(null)}
        >
          {sorted.map((c, i) => {
            const x = 4 + (c / q.snapSteps) * (w - 8)
            return (
              <g
                key={i}
                role="slider"
                tabIndex={locked ? -1 : 0}
                aria-label={`Garis potong ${i + 1}`}
                aria-valuemin={0}
                aria-valuemax={q.snapSteps}
                aria-valuenow={c}
                onPointerDown={(e) => {
                  if (locked) return
                  e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId)
                  setActive(i)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') moveCut(i, c + 1)
                  else if (e.key === 'ArrowLeft') moveCut(i, c - 1)
                  else return
                  e.preventDefault()
                }}
                style={{ cursor: locked ? undefined : 'ew-resize' }}
              >
                <rect x={x - 9} y={-2} width={18} height={CAKE_VIEW[q.shape].h + 6} fill="transparent" />
                <rect x={x - 1.6} y={0} width={3.2} height={CAKE_VIEW[q.shape].h} fill="var(--color-ink)" />
                <rect x={x - 5} y={CAKE_VIEW[q.shape].h / 2 - 7} width={10} height={14} fill={active === i ? 'var(--color-mentega)' : 'var(--color-putih)'} stroke="var(--color-ink)" strokeWidth={1.6} />
              </g>
            )
          })}
        </svg>
      </div>
      <p className="text-ink-soft">Geser pegangan putih. Lalu pilih pecahannya.</p>
      <ChoiceGrid items={fractionChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ ...answer, choiceId: id })} locked={locked} struck={struck} />
    </Stage>
  )
}

const T1Split = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T1-bagi-lagi'>) => {
  const m = q.multiplier
  const d = answer.split ? q.base.d * m : q.base.d
  const n = answer.split ? q.base.n * m : q.base.n
  return (
    <Stage>
      <Cake shape={q.shape} parts={d} colored={range(n)} size={q.shape === 'batang' ? 78 : 60} highlight={hint >= 2} />
      <PxButton variant="secondary" icon="pisau" disabled={locked || answer.split} onClick={() => setAnswer({ ...answer, split: true })}>
        {t('opt.bagi_jadi', { m })}
      </PxButton>
      {answer.split && (
        <ChoiceGrid items={fractionChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ ...answer, choiceId: id })} locked={locked} struck={struck} />
      )}
    </Stage>
  )
}

// ---------------------------------------------------------------- T2

const T2Pick = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T2-a'>) => (
  <Stage>
    <Cake shape={q.shape} parts={q.target.d} colored={q.colored} size={q.shape === 'batang' ? 78 : 58} highlight={hint >= 2} />
    <ChoiceGrid items={fractionChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} columns={q.choices.length === 3 ? 3 : 2} />
  </Stage>
)

const T2NotFraction = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T2-bukan'>) => {
  const widest = q.widths.reduce((best, w, i) => (w > (q.widths[best] ?? 0) ? i : best), 0)
  const items: ChoiceItem[] = q.choices.map((c) =>
    c.value === 'bukan'
      ? { id: c.id, label: t('opt.bukan_pecahan'), content: <span className="text-lg">{t('opt.bukan_pecahan')}</span> }
      : { id: c.id, label: readFraction(c.value), content: <FractionText value={c.value} size="lg" /> },
  )
  return (
    <Stage>
      <Cake shape={q.shape} widths={q.widths} colored={q.colored} size={78} highlightPieces={hint >= 2 ? [widest] : []} />
      <ChoiceGrid items={items} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} columns={3} />
    </Stage>
  )
}

const T2Write = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T2-c'>) => {
  const [slot, setSlot] = useState<'n' | 'd'>('n')
  const onDigit = (digit: number) => {
    const next = { ...answer, [slot]: appendDigit(answer[slot], digit) }
    setAnswer(next)
    if (slot === 'n' && next.d === null) setSlot('d')
  }
  return (
    <Stage>
      <Cake shape={q.shape} parts={q.target.d} colored={q.colored} size={q.shape === 'batang' ? 72 : 52} highlight={hint >= 2} />
      <div className="flex flex-col items-center gap-[calc(var(--u)*1.5)]">
        <SlotBox value={answer.n} active={slot === 'n'} onClick={() => setSlot('n')} label={t('opt.pembilang')} disabled={locked} />
        <span aria-hidden className="block h-[var(--u)] w-[calc(var(--u)*24)] bg-ink" />
        <SlotBox value={answer.d} active={slot === 'd'} onClick={() => setSlot('d')} label={t('opt.penyebut')} disabled={locked} />
      </div>
      <NumberPad onDigit={onDigit} onErase={() => setAnswer({ ...answer, [slot]: dropDigit(answer[slot]) })} disabled={locked} />
    </Stage>
  )
}

const T2Listen = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T2-d'>) => {
  const [spoken, setSpoken] = useState(true)
  useEffect(() => {
    setSpoken(canSpeak())
    speak(q.spoken)
  }, [q.spoken])
  const items: ChoiceItem[] = q.choices.map((c) => ({
    id: c.id,
    label: `Kue ${q.choices.indexOf(c) + 1}`,
    content: <Cake shape={q.shape} parts={c.value.d} colored={range(c.value.n)} size={q.shape === 'batang' ? 34 : 26} highlight={hint >= 2} />,
  }))
  return (
    <Stage>
      <PxButton variant="secondary" icon="suara_on" onClick={() => speak(q.spoken)}>
        {t('ui.dengar_lagi')}
      </PxButton>
      {(!spoken || hint >= 3) && (
        <p className="px-card px-[calc(var(--u)*3)] py-[calc(var(--u)*2)] text-center">
          {!spoken && <span className="block text-sm text-ink-soft">{t('sys.suara_tak_ada')}</span>}
          <span className="font-bold">&ldquo;{q.spoken}&rdquo;</span>
        </p>
      )}
      <ChoiceGrid items={items} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} />
    </Stage>
  )
}

// ---------------------------------------------------------------- T3

const T3Tap = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T3-ketuk'>) => {
  const people = q.story?.customers ?? []
  return (
    <Stage>
      <div role="radiogroup" className="grid w-full grid-cols-2 gap-[calc(var(--u)*3)]">
        {q.pair.map((f, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={answer.picked === i}
            aria-label={`${people[i]?.name ?? `Kue ${i + 1}`}: ${readFraction(f)}`}
            disabled={locked}
            onClick={() => setAnswer({ picked: i as 0 | 1 })}
            className="px-option flex flex-col items-center gap-[calc(var(--u)*2)] p-[calc(var(--u)*2)]"
          >
            {people[i] && (
              <span className="flex items-center gap-2">
                <Customer avatar={people[i].avatar} px="kecil" />
                <span className="text-base">{people[i].name}</span>
              </span>
            )}
            <Cake shape={q.shape} parts={f.d} colored={range(f.n)} size={q.shape === 'batang' ? 36 : 30} highlight={hint >= 2} />
            <FractionText value={f} size="md" />
          </button>
        ))}
      </div>
      {hint >= 3 && <StackedBars values={q.pair} size={64} />}
    </Stage>
  )
}

const T3Symbol = ({ q, answer, setAnswer, hint, locked, onStack }: ViewProps<'T3-simbol'>) => {
  const [stacked, setStacked] = useState(false)
  const showBars = stacked || hint >= 3
  const symbol = { lebih_besar: '>', lebih_kecil: '<', sama: '=' } as const
  const items: ChoiceItem[] = q.choices.map((c) => ({
    id: c.id,
    label: t(`opt.${c.value}`),
    content: (
      <span className="flex flex-col items-center gap-1">
        <span className="font-display text-xl" aria-hidden>
          {symbol[c.value]}
        </span>
        <span className="text-base leading-tight">{t(`opt.${c.value}`)}</span>
      </span>
    ),
  }))
  return (
    <Stage>
      <div className="flex items-center gap-[calc(var(--u)*5)]">
        <FractionText value={q.pair[0]} size="xl" />
        <span className="font-display flex h-[calc(var(--u)*14)] w-[calc(var(--u)*14)] items-center justify-center border-[length:var(--u)] border-dashed border-ink text-2xl" aria-label="tanda yang dicari">
          {answer.choiceId ? symbol[answer.choiceId as keyof typeof symbol] : '?'}
        </span>
        <FractionText value={q.pair[1]} size="xl" />
      </div>
      {showBars ? (
        <StackedBars values={q.pair} size={64} />
      ) : (
        q.allowStack && (
          <PxButton
            variant="plain"
            disabled={locked}
            onClick={() => {
              setStacked(true)
              onStack?.()
            }}
          >
            {t('opt.tumpuk')}
          </PxButton>
        )
      )}
      <ChoiceGrid items={items} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={null} columns={3} />
    </Stage>
  )
}

// ---------------------------------------------------------------- T4

const T4Order = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T4'>) => {
  const pool = q.cards.filter((c) => !answer.order.includes(c.id))
  const ends = q.direction === 'naik' ? ['terkecil', 'terbesar'] : ['terbesar', 'terkecil']
  const key = hint >= 2 ? correctOrder(q)[0] : null
  const cardFace = (f: Fraction) => (
    <span className="flex flex-col items-center gap-1">
      {q.pictured && <Cake shape="batang" parts={f.d} colored={range(f.n)} size={22} />}
      <FractionText value={f} size="md" />
    </span>
  )
  return (
    <Stage>
      <div className="w-full">
        <div className="mb-1 flex justify-between text-sm text-ink-soft">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
        <ol className="tiles grid gap-[calc(var(--u)*2)] border-[length:var(--u)] border-ink p-[calc(var(--u)*2)]" style={{ gridTemplateColumns: `repeat(${q.cards.length}, minmax(0, 1fr))` }} aria-label="Rak urutan">
          {q.cards.map((_, slot) => {
            const id = answer.order[slot]
            const card = q.cards.find((c) => c.id === id)
            return (
              <li key={slot} className="min-h-[calc(var(--u)*22)]">
                {card ? (
                  <button type="button" disabled={locked} onClick={() => setAnswer({ order: answer.order.filter((x) => x !== card.id) })} className="px-option flex h-full w-full items-center justify-center p-1" aria-label={`Slot ${slot + 1}: ${readFraction(card.value)}. Ketuk untuk mengembalikan.`}>
                    {cardFace(card.value)}
                  </button>
                ) : (
                  <span className="flex h-full items-center justify-center border-[length:var(--u)] border-dashed border-ink-soft text-ink-soft" aria-label={`Slot ${slot + 1} kosong`}>
                    {slot + 1}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>
      <div className="flex flex-wrap justify-center gap-[calc(var(--u)*3)]">
        {pool.map((c) => (
          <button
            key={c.id}
            type="button"
            disabled={locked}
            onClick={() => setAnswer({ order: [...answer.order, c.id] })}
            className={`px-option min-w-[calc(var(--u)*18)] p-[calc(var(--u)*2)] ${key === c.id ? 'outline-[length:var(--u)] outline-dashed outline-langit-tua' : ''}`}
            aria-label={`Kartu ${readFraction(c.value)}`}
          >
            {cardFace(c.value)}
          </button>
        ))}
      </div>
    </Stage>
  )
}

// ---------------------------------------------------------------- T5

const T5Drag = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T5-seret'>) => (
  <Stage>
    <NumberLine
      denominator={q.target.d}
      value={answer.index}
      onChange={locked ? undefined : (index) => setAnswer({ index })}
      labels={q.labels}
      numbering={hint >= 2}
      label={`Garis bilangan dari 0 sampai 1, dibagi ${q.target.d} sama besar`}
    />
    <p className="text-ink-soft">Ketuk atau seret penanda di garis.</p>
  </Stage>
)

const T5Equivalent = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T5-senilai'>) => (
  <Stage>
    <div className="w-full">
      <NumberLine denominator={q.reference.d} value={null} fixedMark={q.reference.n} labels="semua" label={`Garis pertama: ${readFraction(q.reference)} ditandai`} />
      <NumberLine
        denominator={q.denominator}
        value={answer.index}
        onChange={locked ? undefined : (index) => setAnswer({ index })}
        labels="ujung"
        numbering={hint >= 2}
        guideAt={hint >= 2 ? q.reference.n * q.multiplier : null}
        label={`Garis kedua dibagi ${q.denominator} sama besar`}
        tone="mentega"
      />
    </div>
    <p className="text-ink-soft">Garis bawah dibagi {q.denominator}. Letakkan penanda yang sejajar.</p>
  </Stage>
)

// ---------------------------------------------------------------- T6

const PAIR_COLORS = ['bg-mentega', 'bg-mint', 'bg-permen', 'bg-jeruk']

const T6Match = ({ q, answer, setAnswer, locked }: ViewProps<'T6-a'>) => {
  const [picked, setPicked] = useState<string | null>(null)
  const pairOf = (pictureId: string) => answer.pairs[pictureId]
  const colorIndex = (pictureId: string) => q.pictures.findIndex((p) => p.id === pictureId)
  const symbolOwner = (symbolId: string) => Object.entries(answer.pairs).find(([, s]) => s === symbolId)?.[0]

  const choosePicture = (id: string) => {
    if (pairOf(id)) {
      const next = { ...answer.pairs }
      delete next[id]
      setAnswer({ pairs: next })
      return
    }
    setPicked(id)
  }
  const chooseSymbol = (id: string) => {
    if (!picked) return
    const next = Object.fromEntries(Object.entries(answer.pairs).filter(([, s]) => s !== id))
    next[picked] = id
    setAnswer({ pairs: next })
    setPicked(null)
  }

  return (
    <Stage>
      <p className="text-ink-soft">{picked ? 'Sekarang ketuk pecahan pasangannya.' : 'Ketuk gambar kue dulu.'}</p>
      <div className="grid w-full grid-cols-2 gap-[calc(var(--u)*3)]">
        <div className="flex flex-col gap-[calc(var(--u)*3)]">
          {q.pictures.map((p) => {
            const paired = pairOf(p.id)
            const color = paired ? PAIR_COLORS[colorIndex(p.id)] : picked === p.id ? 'bg-mentega' : 'bg-putih'
            return (
              <button key={p.id} type="button" disabled={locked} aria-pressed={picked === p.id || Boolean(paired)} onClick={() => choosePicture(p.id)} className={`px-option flex items-center justify-center gap-2 p-2 ${color}`} aria-label={`Gambar ${readFraction(p.value)}${paired ? ', sudah dipasangkan' : ''}`}>
                <Cake shape={q.shape} parts={p.value.d} colored={range(p.value.n)} size={q.shape === 'batang' ? 30 : 18} />
                {paired && <span className="font-display text-sm">{colorIndex(p.id) + 1}</span>}
              </button>
            )
          })}
        </div>
        <div className="flex flex-col gap-[calc(var(--u)*3)]">
          {q.symbols.map((s) => {
            const owner = symbolOwner(s.id)
            const color = owner ? PAIR_COLORS[colorIndex(owner)] : 'bg-putih'
            return (
              <button key={s.id} type="button" disabled={locked || !picked} onClick={() => chooseSymbol(s.id)} className={`px-option flex items-center justify-center gap-2 p-2 ${color}`} aria-label={`Pecahan ${readFraction(s.value)}${owner ? ', sudah dipasangkan' : ''}`}>
                <FractionText value={s.value} size="md" />
                {owner && <span className="font-display text-sm">{colorIndex(owner) + 1}</span>}
              </button>
            )
          })}
        </div>
      </div>
    </Stage>
  )
}

const T6Fill = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T6-b'>) => {
  const slot = q.right.n === null ? 'n' : 'd'
  const shown = { n: q.right.n ?? (slot === 'n' ? (answer.value ?? '?') : ''), d: q.right.d ?? (slot === 'd' ? (answer.value ?? '?') : '') }
  return (
    <Stage>
      <div className="flex items-center gap-[calc(var(--u)*4)]" aria-label={`${readFraction(q.left)} sama dengan pecahan dengan satu angka hilang`}>
        <FractionText value={q.left} size="xl" />
        <span className="font-display text-2xl">=</span>
        <FractionText value={shown} size="xl" className={answer.value === null ? 'text-ink-soft' : ''} />
      </div>
      {hint >= 2 && <StackedBars values={[q.left, frac(q.left.n, q.left.d)]} size={56} />}
      <NumberPad onDigit={(d) => setAnswer({ value: appendDigit(answer.value, d) })} onErase={() => setAnswer({ value: dropDigit(answer.value) })} disabled={locked} />
    </Stage>
  )
}

const T6Pick = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T6-c'>) => (
  <Stage>
    <div className="flex items-center gap-[calc(var(--u)*4)]">
      <Cake shape={q.shape} parts={q.reference.d} colored={range(q.reference.n)} size={q.shape === 'batang' ? 50 : 34} />
      <FractionText value={q.reference} size="xl" />
    </div>
    {hint >= 2 && answer.choiceId && (
      <StackedBars values={[q.reference, q.choices.find((c) => c.id === answer.choiceId)?.value ?? q.reference]} size={60} />
    )}
    <ChoiceGrid items={fractionChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} />
  </Stage>
)

// ---------------------------------------------------------------- T7

const BigWritten = ({ text }: { text: string }) =>
  text.includes('/') ? (
    <FractionText value={{ n: text.split('/')[0] ?? '', d: text.split('/')[1] ?? '' }} size="xl" />
  ) : (
    <span className="font-display text-3xl tabular">{text}</span>
  )

const T7Color = ({ q, answer, setAnswer, hint, locked }: ViewProps<'T7-a'>) => (
  <Stage>
    <BigWritten text={q.prompt} />
    <DecimalGrid grid={q.grid} count={answer.count} onChange={locked ? undefined : (count) => setAnswer({ count })} highlight={hint >= 2} size={q.grid === 10 ? 76 : 70} />
    <p className="tabular text-ink-soft" aria-live="polite">
      {answer.count} dari {q.grid} kotak berwarna
    </p>
  </Stage>
)

const T7Read = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T7-b'>) => (
  <Stage>
    <DecimalGrid grid={q.grid} count={q.colored} highlight={hint >= 2} size={q.grid === 10 ? 76 : 62} />
    <ChoiceGrid items={writtenChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} />
  </Stage>
)

const T7Convert = ({ q, answer, setAnswer, hint, locked, struck }: ViewProps<'T7-c'>) => (
  <Stage>
    <BigWritten text={q.source} />
    {hint >= 2 && <DecimalGrid grid={100} count={q.value} size={46} />}
    <ChoiceGrid items={writtenChoices(q.choices)} selected={answer.choiceId} onSelect={(id) => setAnswer({ choiceId: id })} locked={locked} struck={struck} />
  </Stage>
)

// ---------------------------------------------------------------- pengirim

export const QuestionView = (props: {
  q: Question
  answer: unknown
  setAnswer: (a: unknown) => void
  hint: HintLevel
  locked: boolean
  onStack?: () => void
  struck: string | null
}) => {
  const { q } = props
  const common = { hint: props.hint, locked: props.locked, onStack: props.onStack, struck: props.struck, setAnswer: props.setAnswer }
  // Batas tipe: jawaban dibuat oleh initialAnswer(q) untuk jenis yang sama, jadi bentuknya selalu cocok.
  const a = props.answer as never
  switch (q.kind) {
    case 'T1-warnai':
      return <T1Color q={q} answer={a} {...common} />
    case 'T1-potong':
      return <T1Cut q={q} answer={a} {...common} />
    case 'T1-perbaiki':
      return <T1Fix q={q} answer={a} {...common} />
    case 'T1-bagi-lagi':
      return <T1Split q={q} answer={a} {...common} />
    case 'T2-a':
      return <T2Pick q={q} answer={a} {...common} />
    case 'T2-bukan':
      return <T2NotFraction q={q} answer={a} {...common} />
    case 'T2-c':
      return <T2Write q={q} answer={a} {...common} />
    case 'T2-d':
      return <T2Listen q={q} answer={a} {...common} />
    case 'T3-ketuk':
      return <T3Tap q={q} answer={a} {...common} />
    case 'T3-simbol':
      return <T3Symbol q={q} answer={a} {...common} />
    case 'T4':
      return <T4Order q={q} answer={a} {...common} />
    case 'T5-seret':
      return <T5Drag q={q} answer={a} {...common} />
    case 'T5-senilai':
      return <T5Equivalent q={q} answer={a} {...common} />
    case 'T6-a':
      return <T6Match q={q} answer={a} {...common} />
    case 'T6-b':
      return <T6Fill q={q} answer={a} {...common} />
    case 'T6-c':
      return <T6Pick q={q} answer={a} {...common} />
    case 'T7-a':
      return <T7Color q={q} answer={a} {...common} />
    case 'T7-b':
      return <T7Read q={q} answer={a} {...common} />
    case 'T7-c':
      return <T7Convert q={q} answer={a} {...common} />
  }
}

/** Ringkasan jawaban anak untuk ulasan di layar skor. */
export const describeAnswer = (q: Question, answer: unknown): string => {
  const a = answer as Record<string, unknown>
  const pickLabel = () => {
    if (!('choices' in q)) return ''
    const c = (q.choices as Choice<unknown>[]).find((x) => x.id === a.choiceId)
    const v = c?.value
    if (v === 'bukan') return 'Bukan pecahan'
    if (typeof v === 'string') return t(`opt.${v}` as 'opt.sama')
    if (v && typeof v === 'object' && 'label' in v) return String((v as WrittenValue).label)
    if (v && typeof v === 'object' && 'n' in v) return `${(v as Fraction).n}/${(v as Fraction).d}`
    return '(kosong)'
  }
  switch (q.kind) {
    case 'T1-warnai':
      return `${(a.colored as number[]).length} bagian berwarna`
    case 'T1-potong':
      return `${a.pieces as number} bagian, ${(a.colored as number[]).length} berwarna`
    case 'T2-c':
      return `${a.n ?? '?'}/${a.d ?? '?'}`
    case 'T3-ketuk': {
      const f = q.pair[(a.picked as 0 | 1) ?? 0]
      return a.picked === null ? '(kosong)' : `${f.n}/${f.d}`
    }
    case 'T4':
      return (a.order as string[]).map((id) => q.cards.find((c) => c.id === id)).map((c) => (c ? `${c.value.n}/${c.value.d}` : '')).join(', ')
    case 'T5-seret':
      return a.index === null ? '(kosong)' : `${a.index as number}/${q.target.d}`
    case 'T5-senilai':
      return a.index === null ? '(kosong)' : `${a.index as number}/${q.denominator}`
    case 'T6-a':
      return 'pasangan belum cocok'
    case 'T6-b':
      return String(a.value ?? '(kosong)')
    case 'T7-a':
      return `${a.count as number} kotak`
    default:
      return pickLabel()
  }
}

