'use client'

import { useId, type KeyboardEvent } from 'react'
import type { Shape } from '@/engine/types'
import { CAKE_NAME } from '@/engine/customers'

const TEXTURE_INDEX = { lingkaran: 0, persegi: 1, batang: 2, kosong: 3 } as const

const VIEW: Record<Shape, { w: number; h: number }> = {
  lingkaran: { w: 100, h: 100 },
  persegi: { w: 150, h: 96 },
  batang: { w: 200, h: 48 },
}

type Piece = { d: string; index: number }

const sectorPath = (cx: number, cy: number, r: number, from: number, to: number): string => {
  const a0 = (from * 2 - 0.5) * Math.PI
  const a1 = (to * 2 - 0.5) * Math.PI
  const x0 = cx + r * Math.cos(a0)
  const y0 = cy + r * Math.sin(a0)
  const x1 = cx + r * Math.cos(a1)
  const y1 = cy + r * Math.sin(a1)
  const large = to - from > 0.5 ? 1 : 0
  return `M${cx},${cy} L${x0.toFixed(3)},${y0.toFixed(3)} A${r},${r} 0 ${large} 1 ${x1.toFixed(3)},${y1.toFixed(3)} Z`
}

/** Bagian kue dihitung dalam koordinat desimal; pembagian tetap eksak sebelum digambar. */
export const piecesFor = (shape: Shape, widths: number[]): Piece[] => {
  const { w, h } = VIEW[shape]
  let acc = 0
  return widths.map((width, index) => {
    const from = acc
    acc += width
    if (shape === 'lingkaran') {
      if (widths.length === 1) return { d: `M50,4 A46,46 0 1 1 49.999,4 Z`, index }
      return { d: sectorPath(50, 50, 46, from, acc), index }
    }
    const pad = 4
    const x0 = pad + from * (w - pad * 2)
    const x1 = pad + acc * (w - pad * 2)
    return { d: `M${x0},${pad} H${x1} V${h - pad} H${x0} Z`, index }
  })
}

export type CakeProps = {
  shape: Shape
  parts?: number
  widths?: number[]
  colored: number[]
  onToggle?: (index: number) => void
  highlight?: boolean
  highlightPieces?: number[]
  size?: number
  label?: string
  className?: string
  disabled?: boolean
}

/**
 * Kue pecahan. Lingkaran = martabak (juring), persegi = kue lapis (kolom), batang = bolu gulung (ruas).
 * `size` adalah lebar dalam unit desain (--u).
 */
export const Cake = ({
  shape,
  parts,
  widths,
  colored,
  onToggle,
  highlight = false,
  highlightPieces = [],
  size = 60,
  label,
  className = '',
  disabled = false,
}: CakeProps) => {
  const uid = useId().replace(/:/g, '')
  const list = widths ?? Array.from({ length: parts ?? 1 }, () => 1 / (parts ?? 1))
  const pieces = piecesFor(shape, list)
  const { w, h } = VIEW[shape]
  const filled = new Set(colored)
  const tile = shape === 'batang' ? 10 : 12
  const interactive = Boolean(onToggle) && !disabled
  const description =
    label ??
    (widths
      ? `${CAKE_NAME[shape]} dibagi ${list.length} bagian yang tidak sama besar, ${filled.size} bagian berwarna`
      : `${CAKE_NAME[shape]} dibagi ${list.length} sama besar, ${filled.size} bagian berwarna`)

  const onKey = (index: number) => (e: KeyboardEvent<SVGPathElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onToggle?.(index)
    }
  }

  const texture = (name: keyof typeof TEXTURE_INDEX) => (
    <pattern id={`${uid}-${name}`} patternUnits="userSpaceOnUse" width={tile} height={tile}>
      <image
        href="/aset/tekstur.png"
        x={-TEXTURE_INDEX[name] * tile}
        y={0}
        width={tile * 5}
        height={tile}
        preserveAspectRatio="none"
        style={{ imageRendering: 'pixelated' }}
      />
    </pattern>
  )

  return (
    <svg
      viewBox={`-2 -2 ${w + 4} ${h + 6}`}
      role={interactive ? 'group' : 'img'}
      aria-label={description}
      className={`crisp block max-w-full select-none ${className}`}
      style={{ width: `calc(var(--u) * ${size})`, height: 'auto', touchAction: 'manipulation' }}
    >
      <defs>
        {texture(shape)}
        {texture('kosong')}
      </defs>
      {/* bayangan keras */}
      <g transform="translate(0 3)" opacity="1">
        {shape === 'lingkaran' ? (
          <circle cx={50} cy={50} r={46} fill="var(--color-ink)" />
        ) : (
          <rect x={4} y={4} width={w - 8} height={h - 8} fill="var(--color-ink)" />
        )}
      </g>
      {pieces.map((p) => {
        const on = filled.has(p.index)
        return (
          <path
            key={p.index}
            d={p.d}
            fill={on ? `url(#${uid}-${shape})` : `url(#${uid}-kosong)`}
            stroke="var(--color-ink)"
            strokeLinejoin="miter"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 'calc(var(--u) * 0.75)', cursor: interactive ? 'pointer' : undefined }}
            role={interactive ? 'checkbox' : undefined}
            aria-checked={interactive ? on : undefined}
            aria-label={interactive ? `Bagian ${p.index + 1}${on ? ', berwarna' : ', kosong'}` : undefined}
            tabIndex={interactive ? 0 : undefined}
            onClick={interactive ? () => onToggle?.(p.index) : undefined}
            onKeyDown={interactive ? onKey(p.index) : undefined}
          />
        )
      })}
      {/* tanda berwarna yang tidak bergantung warna: titik di tengah bagian */}
      {pieces.map((p) => {
        if (!filled.has(p.index)) return null
        const c = centerOf(shape, list, p.index)
        return <rect key={`m${p.index}`} x={c.x - 2.5} y={c.y - 2.5} width={5} height={5} fill="var(--color-ink)" pointerEvents="none" />
      })}
      {(highlight || highlightPieces.length > 0) &&
        pieces
          .filter((p) => highlight || highlightPieces.includes(p.index))
          .map((p) => (
            <path
              key={`h${p.index}`}
              d={p.d}
              fill="none"
              stroke="var(--color-langit-tua)"
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
              className="hint-pulse"
              style={{ strokeWidth: 'calc(var(--u) * 0.75)' }}
              pointerEvents="none"
            />
          ))}
    </svg>
  )
}

const centerOf = (shape: Shape, widths: number[], index: number): { x: number; y: number } => {
  const from = widths.slice(0, index).reduce((a, b) => a + b, 0)
  const mid = from + (widths[index] ?? 0) / 2
  if (shape === 'lingkaran') {
    if (widths.length === 1) return { x: 50, y: 50 }
    const a = (mid * 2 - 0.5) * Math.PI
    const r = widths.length <= 2 ? 24 : 30
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) }
  }
  const { w, h } = VIEW[shape]
  return { x: 4 + mid * (w - 8), y: h / 2 }
}

export const CAKE_VIEW = VIEW
