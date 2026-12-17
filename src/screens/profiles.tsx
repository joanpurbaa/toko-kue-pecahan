'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { t } from '@/content/copy'
import { CUSTOMERS } from '@/engine/customers'
import { AppShell, Loading, useHydrated } from '@/components/shell'
import { Bubble, Customer, Icon, Kuki, PxButton } from '@/components/pixel'
import { useProgress, type Profile } from '@/store/progress'
import type { LevelId } from '@/engine/types'

const totalStars = (p: Profile) => ([1, 2, 3, 4, 5] as LevelId[]).reduce((sum, l) => sum + (p.levels[l]?.stars ?? 0), 0)
const currentLevel = (p: Profile) => ([1, 2, 3, 4, 5] as LevelId[]).find((l) => !p.levels[l]?.passed) ?? 5

export const Profiles = () => {
  const hydrated = useHydrated()
  const profiles = useProgress((s) => s.profiles)
  const setActive = useProgress((s) => s.setActive)
  const addProfile = useProgress((s) => s.addProfile)
  const removeProfile = useProgress((s) => s.removeProfile)
  const router = useRouter()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)

  if (!hydrated) return <Loading />
  const showForm = adding || profiles.length === 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) {
      setError(t('home.nama_kosong'))
      return
    }
    addProfile(clean.slice(0, 20), avatar)
    router.push('/main/peta/')
  }

  return (
    <AppShell back="/" backLabel="Ke halaman depan" title={t('home.judul')}>
      <div className="flex flex-col gap-[calc(var(--u)*6)] px-[calc(var(--u)*4)] py-[calc(var(--u)*4)]">
        <div className="flex items-end gap-[calc(var(--u)*3)]">
          <Kuki mood="senang" scale={1} />
          <Bubble className="mb-[calc(var(--u)*4)] flex-1">
            <p className="text-lg">{profiles.length > 0 ? t('kuki.sambut_ulang') : t('home.sapa')}</p>
          </Bubble>
        </div>

        {profiles.length > 0 && (
          <section className="flex flex-col gap-[calc(var(--u)*3)]">
            <h2 className="font-display text-sm leading-relaxed">{t('home.pilih_profil')}</h2>
            <ul className="flex flex-col gap-[calc(var(--u)*3)]">
              {profiles.map((p) => (
                <li key={p.id} className="flex items-stretch gap-[calc(var(--u)*2)]">
                  <button
                    type="button"
                    className="px-option flex flex-1 items-center gap-[calc(var(--u)*3)] px-[calc(var(--u)*3)] py-[calc(var(--u)*2)] text-left"
                    onClick={() => {
                      setActive(p.id)
                      router.push('/main/peta/')
                    }}
                  >
                    <Customer avatar={p.avatar} px={2} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-xl">{p.name}</span>
                      <span className="text-sm font-normal text-ink-soft">
                        {t('home.lanjut_dari', { n: currentLevel(p) })}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-base tabular" aria-label={`${totalStars(p)} bintang`}>
                      <Icon name="bintang_penuh" px={2} />
                      {totalStars(p)}
                    </span>
                  </button>
                  {confirming === p.id ? (
                    <div className="flex flex-col gap-1">
                      <button type="button" className="px-btn px-btn--danger min-h-[44px] px-3 text-sm" onClick={() => removeProfile(p.id)}>
                        Hapus {p.name}
                      </button>
                      <button type="button" className="px-btn px-btn--plain min-h-[44px] px-3 text-sm" onClick={() => setConfirming(null)}>
                        {t('ui.batal')}
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="px-btn px-btn--plain px-btn--icon" aria-label={`Hapus pemain ${p.name}`} onClick={() => setConfirming(p.id)}>
                      <Icon name="silang" px={2} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {confirming && <p className="text-sm text-tomat-tua">{t('home.hapus_tanya', { nama: profiles.find((p) => p.id === confirming)?.name ?? '' })}</p>}
          </section>
        )}

        {showForm ? (
          <form onSubmit={submit} className="px-card flex flex-col gap-[calc(var(--u)*4)] p-[calc(var(--u)*4)]" noValidate>
            <h2 className="font-display text-sm leading-relaxed">{t('home.profil_baru')}</h2>
            <div className="flex flex-col gap-1">
              <label htmlFor="nama" className="font-bold">
                {t('home.nama_label')}
              </label>
              <input
                id="nama"
                value={name}
                maxLength={20}
                autoComplete="off"
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError(null)
                }}
                onBlur={() => !name.trim() && name.length > 0 && setError(t('home.nama_kosong'))}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'nama-error' : undefined}
                className="min-h-[56px] border-[length:var(--u)] border-ink bg-krem px-3 text-xl outline-none focus-visible:bg-putih"
                placeholder={t('home.nama_placeholder')}
              />
              {error && (
                <p id="nama-error" className="font-semibold text-tomat-tua">
                  {error}
                </p>
              )}
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-bold">{t('home.pilih_avatar')}</legend>
              <div className="grid grid-cols-5 gap-[calc(var(--u)*2)]">
                {CUSTOMERS.map((c) => (
                  <label key={c.avatar} className={`flex cursor-pointer items-center justify-center border-[length:var(--u)] p-1 ${avatar === c.avatar ? 'border-ink bg-mentega' : 'border-transparent'}`}>
                    <input type="radio" name="avatar" className="sr-only" checked={avatar === c.avatar} onChange={() => setAvatar(c.avatar)} aria-label={c.name} />
                    <Customer avatar={c.avatar} px={2} />
                  </label>
                ))}
              </div>
            </fieldset>
            <PxButton type="submit">Masuk ke toko</PxButton>
            {profiles.length > 0 && (
              <button type="button" className="underline" onClick={() => setAdding(false)}>
                {t('ui.batal')}
              </button>
            )}
          </form>
        ) : (
          <PxButton variant="plain" onClick={() => setAdding(true)}>
            {t('home.profil_baru')}
          </PxButton>
        )}

        <nav className="flex justify-between border-t-[length:var(--u)] border-dashed border-ink-soft pt-[calc(var(--u)*4)] text-base">
          <Link href="/guru/" className="flex items-center gap-2 underline">
            <Icon name="guru" px={2} />
            {t('ui.mode_guru')}
          </Link>
          <Link href="/tentang/" className="underline">
            {t('ui.tentang')}
          </Link>
        </nav>
      </div>
    </AppShell>
  )
}
