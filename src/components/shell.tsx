'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'
import { t } from '@/content/copy'
import { useProgress } from '@/store/progress'
import { Awning, Icon } from './pixel'

/** Render hanya setelah data di localStorage terbaca, supaya tidak terjadi ketidakcocokan hidrasi. */
export const useHydrated = (): boolean => {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return ready
}

export const SoundToggle = () => {
  const sound = useProgress((s) => s.settings.sound)
  const setSound = useProgress((s) => s.setSound)
  return (
    <button
      type="button"
      className="px-btn px-btn--plain px-btn--icon"
      aria-pressed={sound}
      aria-label={sound ? t('ui.suara_nyala') : t('ui.suara_mati')}
      onClick={() => setSound(!sound)}
    >
      <Icon name={sound ? 'suara_on' : 'suara_off'} px={2} />
    </button>
  )
}

/** Bilah progres bersegmen: satu blok per soal. */
export const SegmentBar = ({ done, total, label }: { done: number; total: number; label: string }) => (
  <div className="flex min-w-0 flex-1 items-center gap-[calc(var(--u)*2)]">
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="flex h-[calc(var(--u)*4)] min-w-0 flex-1 gap-[2px] border-[length:var(--u)] border-ink bg-ink"
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`flex-1 ${i < done ? 'bg-pandan' : 'bg-krem-gelap'}`} />
      ))}
    </div>
    <span className="text-sm font-bold tabular">
      {done}/{total}
    </span>
  </div>
)

export const AppShell = ({
  children,
  back,
  backLabel = t('ui.kembali'),
  title,
  progress,
}: {
  children: ReactNode
  back?: string
  backLabel?: string
  title?: string
  progress?: { done: number; total: number; label: string }
}) => (
  <div className="flex min-h-dvh flex-col">
    <Awning />
    <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col pt-[calc(var(--u)*4)]">
      <header className="flex items-center gap-[calc(var(--u)*3)] px-[calc(var(--u)*4)] pb-[calc(var(--u)*2)]">
        {back && (
          <Link href={back} className="px-btn px-btn--plain px-btn--icon" aria-label={backLabel}>
            <span aria-hidden className="font-display text-sm">
              {'<'}
            </span>
          </Link>
        )}
        {progress ? (
          <SegmentBar {...progress} />
        ) : (
          <h1 className="font-display min-w-0 flex-1 truncate text-sm leading-relaxed sm:text-base">{title}</h1>
        )}
        <SoundToggle />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  </div>
)

export const Loading = () => (
  <div className="flex min-h-dvh flex-col">
    <Awning />
    <p className="p-8 text-center text-ink-soft">{t('sys.muat')}</p>
  </div>
)
