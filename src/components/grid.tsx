'use client'

import { useId, useRef, type KeyboardEvent, type PointerEvent } from 'react'

type Props = {
  grid: 10 | 100
  count: number
  onChange?: (count: number) => void
  highlight?: boolean
  label?: string
  size?: number
}

/**
 * Kisi kue lapis 10 atau 100 kotak. Ketuk atau seret ke sebuah kotak untuk mewarnai sampai kotak itu.
 * Ketuk kotak terakhir yang berwarna untuk melepasnya.
 */
export const DecimalGrid = ({ grid, count, onChange, highlight = false, label, size = 72 }: Props) => {
  const uid = useId().replace(/:/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const cols = 10
  const rows = grid === 10 ? 1 : 10
  const cell = 10
  const w = cols * cell
  const h = rows * cell * (grid === 10 ? 3 : 1)
  const ch = h / rows
  const interactive = Boolean(onChange)

  const indexAt = (e: PointerEvent<SVGSVGElement>) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return 0
    const x = Math.min(cols - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * cols)))
    const y = Math.min(rows - 1, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * rows)))
    return y * cols + x
  }
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!interactive) return
    const i = indexAt(e)
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    onChange?.(count === i + 1 ? i : i + 1)
  }
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragging.current) onChange?.(indexAt(e) + 1)
  }
  const onUp = () => {
    dragging.current = false
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!interactive) return
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]
    if (step === undefined) return
    e.preventDefault()
    onChange?.(Math.max(0, Math.min(grid, count + step)))
  }

  return (
    <svg
      ref={ref}
      viewBox={`-1 -1 ${w + 2} ${h + 3}`}
      className="crisp block max-w-full select-none"
      style={{ width: `calc(var(--u) * ${size})`, touchAction: 'none' }}
      role={interactive ? 'slider' : 'img'}
      aria-label={label ?? `Kisi ${grid} kotak, ${count} berwarna`}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? grid : undefined}
      aria-valuenow={interactive ? count : undefined}
      aria-valuetext={interactive ? `${count} dari ${grid} kotak berwarna` : undefined}
      tabIndex={interactive ? 0 : undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      <defs>
        <pattern id={`${uid}-on`} patternUnits="userSpaceOnUse" width={10} height={10}>
          <image href="/aset/tekstur.png" x={-10} y={0} width={50} height={10} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
        </pattern>
      </defs>
      <rect x={0} y={1.5} width={w} height={h} fill="var(--color-ink)" />
      {Array.from({ length: grid }, (_, i) => {
        const x = (i % cols) * cell
        const y = Math.floor(i / cols) * ch
        const on = i < count
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={cell}
            height={ch}
            fill={on ? `url(#${uid}-on)` : 'var(--color-krem)'}
            stroke="var(--color-ink)"
            strokeWidth={grid === 10 ? 0.8 : 0.5}
          />
        )
      })}
      {highlight &&
        Array.from({ length: rows }, (_, r) => (
          <rect key={r} x={0} y={r * ch} width={w} height={ch} fill="none" stroke="var(--color-langit-tua)" strokeWidth={0.9} strokeDasharray="2 1.5" className="hint-pulse" />
        ))}
    </svg>
  )
}
