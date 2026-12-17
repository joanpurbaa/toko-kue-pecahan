'use client'

import type { CSSProperties, ReactNode } from 'react'
import type { Fraction } from '@/lib/fraction'
import { readFraction } from '@/lib/fraction'

type SheetName = 'kuki' | 'pelanggan' | 'ikon'

const SHEETS: Record<SheetName, { src: string; frame: number; count: number }> = {
  kuki: { src: '/aset/kuki.png', frame: 24, count: 6 },
  pelanggan: { src: '/aset/pelanggan.png', frame: 24, count: 10 },
  ikon: { src: '/aset/ikon.png', frame: 16, count: 17 },
}

export const ICON = {
  bintang_penuh: 0,
  bintang_kosong: 1,
  centang: 2,
  silang: 3,
  suara_on: 4,
  suara_off: 5,
  lampu: 6,
  pisau: 7,
  rumah: 8,
  kunci: 9,
  panah_kanan: 10,
  ulang: 11,
  jeda: 12,
  guru: 13,
  lencana_emas: 14,
  lencana_perak: 15,
  lencana_perunggu: 16,
} as const
export type IconName = keyof typeof ICON

/**
 * Sprite pixel. `scale` dalam kelipatan unit desain --u (bilangan bulat), atau `px` untuk ukuran
 * pixel sprite yang tetap. Selalu skala bilangan bulat supaya tetap tajam.
 */
export const Sprite = ({
  sheet,
  frame,
  scale,
  px,
  label,
  className = '',
}: {
  sheet: SheetName
  frame: number
  scale?: number
  px?: number | 'kecil'
  label?: string
  className?: string
}) => {
  const info = SHEETS[sheet]
  const unit = px === 'kecil' ? 'var(--sp-s)' : px !== undefined ? `${px}px` : `calc(var(--u) * ${scale ?? 1})`
  const style: CSSProperties & Record<'--sp', string> = {
    '--sp': unit,
    width: `calc(${info.frame} * var(--sp))`,
    height: `calc(${info.frame} * var(--sp))`,
    backgroundImage: `url(${info.src})`,
    backgroundSize: `calc(${info.frame * info.count} * var(--sp)) calc(${info.frame} * var(--sp))`,
    backgroundPosition: `calc(${-frame * info.frame} * var(--sp)) 0`,
    backgroundRepeat: 'no-repeat',
  }
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`pixelated inline-block shrink-0 ${className}`}
      style={style}
    />
  )
}

export const Icon = ({ name, px = 2, label, className }: { name: IconName; px?: number; label?: string; className?: string }) => (
  <Sprite sheet="ikon" frame={ICON[name]} px={px} label={label} className={className} />
)

export type KukiMood = 'netral' | 'kedip' | 'senang' | 'berpikir' | 'semangat' | 'bintang'
const KUKI_FRAME: Record<KukiMood, number> = { netral: 0, kedip: 1, senang: 2, berpikir: 3, semangat: 4, bintang: 5 }

export const Kuki = ({ mood = 'netral', scale = 1, px, className = '' }: { mood?: KukiMood; scale?: number; px?: number | 'kecil'; className?: string }) => (
  <Sprite sheet="kuki" frame={KUKI_FRAME[mood]} scale={scale} px={px} label="Kuki, kucing koki" className={className} />
)

export const Customer = ({ avatar, scale = 1, px, name }: { avatar: number; scale?: number; px?: number | 'kecil'; name?: string }) => (
  <Sprite sheet="pelanggan" frame={avatar} scale={scale} px={px} label={name} />
)

/** Gelembung bicara dengan ekor pixel di kiri. */
export const Bubble = ({ children, className = '', tone = 'putih' }: { children: ReactNode; className?: string; tone?: 'putih' | 'krem' }) => (
  <div className={`relative ${className}`}>
    <span
      aria-hidden
      className="absolute top-[calc(var(--u)*4)] -left-[calc(var(--u)*3)] h-[calc(var(--u)*3)] w-[calc(var(--u)*3)] bg-ink"
      style={{ clipPath: 'polygon(100% 0, 0 50%, 100% 100%)' }}
    />
    <div
      className={`border-[length:var(--u)] border-ink px-[calc(var(--u)*3)] py-[calc(var(--u)*2)] ${tone === 'putih' ? 'bg-putih' : 'bg-krem'}`}
    >
      {children}
    </div>
  </div>
)

/** Pecahan bersusun: pembilang di atas garis, penyebut di bawah. */
export const FractionText = ({
  value,
  size = 'md',
  className = '',
}: {
  value: { n: number | string; d: number | string }
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}) => {
  const font = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl', xl: 'text-4xl' }[size]
  const label =
    typeof value.n === 'number' && typeof value.d === 'number' ? readFraction(value as Fraction) : `${value.n} per ${value.d}`
  return (
    <span role="math" aria-label={label} className={`font-display inline-flex flex-col items-center leading-none ${font} ${className}`}>
      <span aria-hidden className="tabular px-[0.15em]">{value.n}</span>
      <span aria-hidden className="my-[0.18em] block h-[max(3px,0.12em)] w-full bg-current" />
      <span aria-hidden className="tabular px-[0.15em]">{value.d}</span>
    </span>
  )
}

export const Stars = ({ count, size = 3 }: { count: number; size?: number }) => (
  <span role="img" aria-label={`${count} dari 3 bintang`} className="inline-flex gap-1">
    {[0, 1, 2].map((i) => (
      <Icon key={i} name={i < count ? 'bintang_penuh' : 'bintang_kosong'} px={size} />
    ))}
  </span>
)

export const Awning = ({ className = '' }: { className?: string }) => <div aria-hidden className={`awning ${className}`} />

type BtnVariant = 'primary' | 'secondary' | 'plain' | 'danger'

export const PxButton = ({
  variant = 'primary',
  icon,
  className = '',
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; icon?: IconName }) => (
  <button type="button" className={`px-btn px-btn--${variant} ${className}`} {...rest}>
    {icon && <Icon name={icon} px={2} />}
    {children}
  </button>
)
