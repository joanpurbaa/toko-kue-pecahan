'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { t } from '@/content/copy'
import { LEVELS, LEVEL_IDS } from '@/content/levels'
import { AppShell, Loading, useHydrated } from '@/components/shell'
import { Customer, Icon, Kuki, Stars } from '@/components/pixel'
import { isFinalOpen, isLevelOpen, useActiveProfile, useProgress } from '@/store/progress'
import { BADGE_ICON } from './final-exam'

const ROOF: Record<number, string> = { 1: 'bg-tomat', 2: 'bg-jeruk', 3: 'bg-pandan', 4: 'bg-permen', 5: 'bg-anggur' }

const Shop = ({
  href,
  roof,
  title,
  goal,
  open,
  status,
  offset,
  lockedText,
}: {
  href: string
  roof: string
  title: string
  goal: string
  open: boolean
  status: React.ReactNode
  offset: boolean
  lockedText: string
}) => {
  const body = (
    <>
      <span aria-hidden className={`block h-[calc(var(--u)*4)] border-b-[length:var(--u)] border-ink ${open ? roof : 'bg-abu'}`} />
      <span className="flex flex-col gap-1 px-[calc(var(--u)*3)] py-[calc(var(--u)*3)] text-left">
        <span className="font-display text-xs leading-relaxed sm:text-sm">{title}</span>
        <span className="text-base leading-snug text-ink-soft">{open ? goal : lockedText}</span>
        <span className="mt-1 flex items-center gap-2">{status}</span>
      </span>
    </>
  )
  const cls = `block w-[88%] border-[length:var(--u)] bg-putih ${offset ? 'self-end' : 'self-start'} ${
    open ? 'border-ink shadow-[0_var(--u)_0_var(--color-ink)] active:translate-y-[var(--u)] active:shadow-none' : 'border-dashed border-ink-soft'
  }`
  return open ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls} aria-disabled>
      {body}
    </div>
  )
}

export const LevelMap = () => {
  const hydrated = useHydrated()
  const profile = useActiveProfile()
  const setActive = useProgress((s) => s.setActive)
  const router = useRouter()
  useEffect(() => {
    if (hydrated && !profile) router.replace('/main/')
  }, [hydrated, profile, router])
  if (!hydrated || !profile) return <Loading />

  const finalOpen = isFinalOpen(profile)
  return (
    <AppShell back="/main/" backLabel="Ganti pemain" title={t('peta.judul')}>
      <div className="flex flex-col gap-[calc(var(--u)*5)] px-[calc(var(--u)*4)] py-[calc(var(--u)*3)]">
        <div className="flex items-center gap-[calc(var(--u)*3)]">
          <Customer avatar={profile.avatar} px={2} />
          <p className="flex-1 text-xl font-bold">{profile.name}</p>
          <button
            type="button"
            className="text-base underline"
            onClick={() => {
              setActive(null)
              router.push('/main/')
            }}
          >
            Ganti pemain
          </button>
        </div>

        <ol className="relative flex flex-col gap-[calc(var(--u)*5)]" aria-label="Jalur level toko">
          <span aria-hidden className="absolute top-0 bottom-0 left-1/2 border-l-[length:var(--u)] border-dashed border-cokelat" />
          {LEVEL_IDS.map((id, i) => {
            const info = LEVELS[id]
            const open = isLevelOpen(profile, id)
            const progress = profile.levels[id]
            const current = profile.session?.level === id
            const status = !open ? (
              <>
                <Icon name="kunci" px={2} />
                <span className="text-sm">{t('ui.kunci')}</span>
              </>
            ) : progress?.passed ? (
              <>
                <Stars count={progress.stars} size={2} />
                <span className="text-sm tabular">Nilai terbaik {progress.bestScore}</span>
              </>
            ) : (
              <span className="text-sm font-bold">{current ? t('peta.sedang') : 'Siap dimulai'}</span>
            )
            return (
              <li key={id} className="relative flex flex-col">
                <Shop
                  href={`/main/level/${id}/`}
                  roof={ROOF[id] ?? 'bg-tomat'}
                  title={info.title}
                  goal={info.goal}
                  open={open}
                  status={status}
                  offset={i % 2 === 1}
                  lockedText={t('peta.terkunci')}
                />
              </li>
            )
          })}
          <li className="relative flex flex-col">
            <Shop
              href="/main/ujian-akhir/"
              roof="bg-mentega"
              title={t('peta.ujian_akhir')}
              goal="Ujian akhir 15 pesanan pelanggan. Dapatkan lencana."
              open={finalOpen}
              offset={false}
              lockedText="Selesaikan Level 1 sampai 5 dulu."
              status={
                profile.final ? (
                  <>
                    <Icon name={BADGE_ICON[profile.final.badge]} px={2} />
                    <span className="text-sm">{t(`lencana.${profile.final.badge}`)}</span>
                  </>
                ) : finalOpen ? (
                  <span className="text-sm font-bold">Siap dimulai</span>
                ) : (
                  <>
                    <Icon name="kunci" px={2} />
                    <span className="text-sm">{t('ui.kunci')}</span>
                  </>
                )
              }
            />
          </li>
        </ol>
        <div className="flex items-end justify-center">
          <Kuki mood="kedip" scale={1} />
        </div>
      </div>
    </AppShell>
  )
}
