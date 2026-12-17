'use client'

import { useState } from 'react'
import { t } from '@/content/copy'
import { LEVELS, LEVEL_IDS, TAG_LABEL } from '@/content/levels'
import type { Tag } from '@/engine/types'
import { AppShell, Loading, useHydrated } from '@/components/shell'
import { Customer, Icon, PxButton } from '@/components/pixel'
import { useProgress, type Profile } from '@/store/progress'

const tagTotals = (p: Profile): [Tag, number][] => {
  const totals: Partial<Record<Tag, number>> = {}
  LEVEL_IDS.forEach((l) => {
    const counts = p.levels[l]?.tagCounts ?? {}
    ;(Object.entries(counts) as [Tag, number][]).forEach(([tag, n]) => (totals[tag] = (totals[tag] ?? 0) + n))
  })
  return (Object.entries(totals) as [Tag, number][]).filter(([tag]) => tag !== 'acak').sort((a, b) => b[1] - a[1])
}

const csvFor = (profiles: Profile[]): string => {
  const head = ['Nama', ...LEVEL_IDS.flatMap((l) => [`L${l} nilai`, `L${l} bintang`, `L${l} percobaan`]), 'Ujian akhir', 'Kesalahan tersering']
  const rows = profiles.map((p) => [
    p.name,
    ...LEVEL_IDS.flatMap((l) => {
      const x = p.levels[l]
      return [x?.bestScore ?? '', x?.stars ?? '', x?.attempts ?? '']
    }),
    p.final?.bestScore ?? '',
    tagTotals(p)
      .slice(0, 3)
      .map(([tag, n]) => `${TAG_LABEL(tag)} (${n})`)
      .join('; '),
  ])
  return [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
}

const download = (profiles: Profile[]) => {
  const blob = new Blob([`\uFEFF${csvFor(profiles)}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'laporan-toko-kue-pecahan.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export const TeacherMode = () => {
  const hydrated = useHydrated()
  const profiles = useProgress((s) => s.profiles)
  const resetProfile = useProgress((s) => s.resetProfile)
  const [selected, setSelected] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  if (!hydrated) return <Loading />

  const profile = profiles.find((p) => p.id === selected) ?? profiles[0] ?? null
  const tags = profile ? tagTotals(profile) : []
  const maxTag = Math.max(1, ...tags.map(([, n]) => n))

  return (
    <AppShell back="/main/" backLabel="Kembali" title={t('guru.judul')}>
      <div className="flex flex-col gap-[calc(var(--u)*5)] px-[calc(var(--u)*4)] py-[calc(var(--u)*4)]">
        <p>{t('guru.intro')}</p>
        {profiles.length === 0 ? (
          <p className="px-card p-[calc(var(--u)*4)]">Belum ada pemain di perangkat ini. Anak membuat profil dari halaman Main.</p>
        ) : (
          <>
            <div>
              <label htmlFor="anak" className="mb-1 block font-bold">
                {t('guru.pilih')}
              </label>
              <select
                id="anak"
                value={profile?.id ?? ''}
                onChange={(e) => {
                  setSelected(e.target.value)
                  setConfirm(false)
                }}
                className="min-h-[56px] w-full border-[length:var(--u)] border-ink bg-putih px-3 text-lg"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {profile && (
              <>
                <section className="flex flex-col gap-[calc(var(--u)*2)]" aria-labelledby="hasil-level">
                  <div className="flex items-center gap-3">
                    <Customer avatar={profile.avatar} px={2} />
                    <h2 id="hasil-level" className="font-display text-sm leading-relaxed">
                      Hasil {profile.name}
                    </h2>
                  </div>
                  <table className="w-full table-fixed border-collapse border-[length:var(--u)] border-ink bg-putih text-left text-base">
                    <thead className="bg-krem-gelap">
                      <tr>
                        <th scope="col" className="w-[42%] p-2">{t('guru.kolom_level')}</th>
                        <th scope="col" className="p-2 text-right">{t('guru.kolom_nilai')}</th>
                        <th scope="col" className="p-2">{t('guru.kolom_bintang')}</th>
                        <th scope="col" className="p-2 text-right">Coba</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LEVEL_IDS.map((l) => {
                        const x = profile.levels[l]
                        return (
                          <tr key={l} className="border-t-2 border-krem-gelap">
                            <th scope="row" className="p-2 font-normal leading-tight">
                              <span className="block text-sm text-ink-soft">Level {l}</span>
                              {LEVELS[l].short}
                            </th>
                            <td className="p-2 text-right tabular">{x?.bestScore ?? '-'}</td>
                            <td className="p-2 whitespace-nowrap">{x ? <span className="inline-flex items-center gap-1 tabular" aria-label={`${x.stars} dari 3 bintang`}><Icon name="bintang_penuh" px={2} />{x.stars}</span> : '-'}</td>
                            <td className="p-2 text-right tabular">{x?.attempts ?? 0}</td>
                          </tr>
                        )
                      })}
                      <tr className="border-t-2 border-krem-gelap">
                        <th scope="row" className="p-2 font-normal">
                          {t('peta.ujian_akhir')}
                        </th>
                        <td className="p-2 text-right tabular">{profile.final?.bestScore ?? '-'}</td>
                        <td className="p-2 text-sm">{profile.final ? t(`lencana.${profile.final.badge}`) : '-'}</td>
                        <td className="p-2 text-right tabular">{profile.final?.attempts ?? 0}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>

                <section className="flex flex-col gap-[calc(var(--u)*2)]" aria-labelledby="tag-sering">
                  <h2 id="tag-sering" className="font-display text-sm leading-relaxed">
                    {t('guru.tag_sering')}
                  </h2>
                  {tags.length === 0 ? (
                    <p className="text-ink-soft">{t('guru.tag_kosong')}</p>
                  ) : (
                    <ul className="flex flex-col gap-[calc(var(--u)*2)]">
                      {tags.map(([tag, n]) => (
                        <li key={tag} className="flex flex-col gap-1">
                          <span className="flex justify-between gap-2">
                            <span>{TAG_LABEL(tag)}</span>
                            <span className="tabular font-bold">{n}x</span>
                          </span>
                          <span aria-hidden className="block h-[calc(var(--u)*3)] border-[length:2px] border-ink bg-krem">
                            <span className="block h-full bg-tomat" style={{ width: `${(n / maxTag) * 100}%` }} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <div className="flex flex-col gap-[calc(var(--u)*3)]">
                  <PxButton variant="secondary" onClick={() => download(profiles)}>
                    {t('guru.ekspor')} (CSV)
                  </PxButton>
                  {confirm ? (
                    <div className="flex flex-col gap-2 border-[length:var(--u)] border-tomat-tua bg-putih p-3">
                      <p className="font-semibold">{t('guru.reset_tanya', { nama: profile.name })}</p>
                      <div className="flex gap-2">
                        <PxButton
                          variant="danger"
                          className="flex-1"
                          onClick={() => {
                            resetProfile(profile.id)
                            setConfirm(false)
                          }}
                        >
                          Hapus data {profile.name}
                        </PxButton>
                        <PxButton variant="plain" onClick={() => setConfirm(false)}>
                          {t('ui.batal')}
                        </PxButton>
                      </div>
                    </div>
                  ) : (
                    <PxButton variant="plain" onClick={() => setConfirm(true)}>
                      {t('guru.reset')}
                    </PxButton>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
