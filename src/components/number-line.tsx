'use client'

import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { readFraction } from '@/lib/fraction'

const W = 1000
const X0 = 50
const X1 = 950

type Props = {
  denominator: number
  value: number | null
  onChange?: (index: number) => void
  labels: 'semua' | 'ujung'
  numbering?: boolean
  fixedMark?: number | null
  guideAt?: number | null
  label: string
  tone?: 'mentega' | 'permen'
}

const xFor = (i: number, d: number) => X0 + ((X1 - X0) * i) / d

/** Garis bilangan 0 sampai 1. Penanda menempel ke tanda terdekat; bisa diseret, diketuk, atau digeser dengan panah. */
export const NumberLine = ({ denominator: d, value, onChange, labels, numbering = false, fixedMark = null, guideAt = null, label, tone = 'mentega' }: Props) => {
  const ref = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const interactive = Boolean(onChange)

  const indexFromPointer = (e: PointerEvent<SVGSVGElement>): number => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return 0
    const x = ((e.clientX - box.left) / box.width) * W
    const raw = ((x - X0) / (X1 - X0)) * d
    return Math.min(d, Math.max(0, Math.round(raw)))
  }

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!interactive) return
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    onChange?.(indexFromPointer(e))
  }
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (dragging.current) onChange?.(indexFromPointer(e))
  }
  const onUp = () => {
    dragging.current = false
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!interactive) return
    const current = value ?? 0
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange?.(Math.min(d, current + 1))
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange?.(Math.max(0, current - 1))
    else if (e.key === 'Home') onChange?.(0)
    else if (e.key === 'End') onChange?.(d)
    else return
    e.preventDefault()
  }

  const showFractionLabels = labels === 'semua'
  const markFill = tone === 'mentega' ? 'var(--color-mentega)' : 'var(--color-permen)'
  const marker = (i: number, fill: string, key: string) => {
    const x = xFor(i, d)
    return (
      <g key={key} transform={`translate(${x} 0)`} pointerEvents="none">
        <path d="M-26,8 H26 V40 H8 V56 H-8 V40 H-26 Z" fill={fill} stroke="var(--color-ink)" strokeWidth={6} />
        <rect x={-4} y={56} width={8} height={30} fill="var(--color-ink)" />
      </g>
    )
  }

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${showFractionLabels ? 210 : 170}`}
      className="crisp block w-full select-none"
      role={interactive ? 'slider' : 'img'}
      aria-label={label}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? d : undefined}
      aria-valuenow={interactive ? (value ?? 0) : undefined}
      aria-valuetext={interactive ? (value === null ? 'Penanda belum diletakkan' : `Penanda di ${readFraction({ n: value, d })}`) : undefined}
      tabIndex={interactive ? 0 : undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      style={{ touchAction: 'none', cursor: interactive ? 'pointer' : undefined }}
    >
      {/* bolu gulung sebagai garis */}
      <rect x={X0} y={86} width={X1 - X0} height={22} fill="var(--color-mentega)" stroke="var(--color-ink)" strokeWidth={6} />
      {guideAt !== null && (
        <line x1={xFor(guideAt, d)} x2={xFor(guideAt, d)} y1={0} y2={130} stroke="var(--color-langit-tua)" strokeWidth={6} strokeDasharray="14 10" />
      )}
      {Array.from({ length: d + 1 }, (_, i) => {
        const x = xFor(i, d)
        const end = i === 0 || i === d
        return (
          <g key={i}>
            <rect x={x - 4} y={end ? 70 : 78} width={8} height={end ? 54 : 38} fill="var(--color-ink)" />
            {numbering && i > 0 && (
              <text x={(x + xFor(i - 1, d)) / 2} y={70} textAnchor="middle" fontSize={26} fill="var(--color-langit-tua)" className="font-display">
                {i}
              </text>
            )}
            {(end || showFractionLabels) && (
              <g fontFamily="var(--font-display)" fill="var(--color-ink)" textAnchor="middle">
                {end ? (
                  <text x={x} y={158} fontSize={30}>
                    {i === 0 ? 0 : 1}
                  </text>
                ) : (
                  <>
                    <text x={x} y={152} fontSize={24}>
                      {i}
                    </text>
                    <rect x={x - 20} y={160} width={40} height={5} />
                    <text x={x} y={194} fontSize={24}>
                      {d}
                    </text>
                  </>
                )}
              </g>
            )}
          </g>
        )
      })}
      {fixedMark !== null && marker(fixedMark, 'var(--color-permen)', 'fixed')}
      {value !== null && marker(value, markFill, 'mark')}
    </svg>
  )
}
