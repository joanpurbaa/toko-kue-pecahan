'use client'

import { useState } from 'react'
import { readFraction } from '@/lib/fraction'
import { Cake } from './cake'
import { Bubble, FractionText, Icon, Kuki } from './pixel'

/** Demo hero: potong martabak, ketuk potongan, lihat pecahannya terbentuk. */
export const LandingDemo = () => {
  const [pieces, setPieces] = useState(4)
  const [colored, setColored] = useState<number[]>([0, 1, 2])
  const n = colored.length
  const setCut = (next: number) => {
    setPieces(next)
    setColored((c) => c.filter((i) => i < next))
  }
  const toggle = (i: number) => setColored((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))
  const line =
    n === 0
      ? 'Ketuk potongan untuk mewarnainya.'
      : n === pieces
        ? `Semua ${pieces} potong diambil. Itu satu martabak utuh.`
        : `Kamu mengambil ${n} dari ${pieces} potong. Itu ${readFraction({ n, d: pieces })} martabak.`

  return (
    <div className="px-card relative flex flex-col gap-[calc(var(--u)*4)] p-[calc(var(--u)*4)]">
      <p className="font-display text-xs leading-relaxed">Coba potong martabak ini</p>
      <div className="flex items-center justify-between gap-[calc(var(--u)*3)]">
        <Cake shape="lingkaran" parts={pieces} colored={colored} onToggle={toggle} size={44} />
        <div className="flex flex-col items-center gap-[calc(var(--u)*2)]" aria-live="polite">
          <FractionText value={{ n, d: pieces }} size="xl" />
        </div>
      </div>
      <div className="flex items-center gap-[calc(var(--u)*2)]">
        <button type="button" className="px-option font-display h-[52px] w-[52px] text-lg" aria-label="Kurangi potongan" disabled={pieces <= 2} onClick={() => setCut(pieces - 1)}>
          -
        </button>
        <span className="flex flex-1 items-center justify-center gap-2 font-bold tabular">
          <Icon name="pisau" px={2} />
          {pieces} potong
        </span>
        <button type="button" className="px-option font-display h-[52px] w-[52px] text-lg" aria-label="Tambah potongan" disabled={pieces >= 8} onClick={() => setCut(pieces + 1)}>
          +
        </button>
      </div>
      <div className="flex items-start gap-[calc(var(--u)*2)]">
        <Kuki mood={n > 0 ? 'senang' : 'berpikir'} px={3} />
        <Bubble tone="krem" className="flex-1">
          <p className="leading-snug">{line}</p>
        </Bubble>
      </div>
    </div>
  )
}
