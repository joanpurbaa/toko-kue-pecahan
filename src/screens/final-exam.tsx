'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { t } from '@/content/copy'
import { describeCorrect } from '@/engine/check'
import { finalExamSet } from '@/engine/compose'
import { freshSeed } from '@/engine/rng'
import { AppShell, Loading, useHydrated } from '@/components/shell'
import { QuestionPlayer, type QuestionResult } from '@/components/player'
import { Bubble, Icon, Kuki, PxButton } from '@/components/pixel'
import { playSfx } from '@/lib/sound'
import { badgeFor, isFinalOpen, useActiveProfile, useProgress, type Badge, type FinalSession } from '@/store/progress'
import { Interstitial } from './level-runner'

export const BADGE_ICON: Record<Badge, 'lencana_emas' | 'lencana_perak' | 'lencana_perunggu'> = {
  emas: 'lencana_emas',
  perak: 'lencana_perak',
  perunggu: 'lencana_perunggu',
}

export const FinalExam = () => {
  const hydrated = useHydrated()
  const profile = useActiveProfile()
  const router = useRouter()
  useEffect(() => {
    if (!hydrated) return
    if (!profile) router.replace('/main/')
    else if (!isFinalOpen(profile)) router.replace('/main/peta/')
  }, [hydrated, profile, router])
  if (!hydrated || !profile || !isFinalOpen(profile)) return <Loading />
  return <FinalRunner />
}

const FinalRunner = () => {
  const profile = useActiveProfile()
  const saveFinalSession = useProgress((s) => s.saveFinalSession)
  const recordFinal = useProgress((s) => s.recordFinal)
  const sound = useProgress((s) => s.settings.sound)
  const [session, setSession] = useState<FinalSession | null>(profile?.finalSession ?? null)
  const questions = useMemo(() => (session ? finalExamSet(session.seed) : []), [session])

  const start = () => {
    const next = { seed: freshSeed(), index: 0, results: [] }
    setSession(next)
    saveFinalSession(next)
  }

  if (!session) return <Interstitial title={t('akhir.judul')} text={t('akhir.pembuka')} onGo={start} />

  const done = session.results.length >= questions.length
  if (!done) {
    const q = questions[session.index]
    if (!q) return null
    const onDone = (r: QuestionResult) => {
      const results = [...session.results, { correct: r.correct, tag: r.tag, answer: r.answerText }]
      const next = { ...session, results, index: results.length }
      setSession(next)
      saveFinalSession(next)
      if (results.length === questions.length) {
        const score = Math.round((results.filter((x) => x.correct).length / questions.length) * 100)
        recordFinal(score)
        if (sound) playSfx('bintang')
      }
    }
    return (
      <AppShell back="/main/peta/" backLabel="Kembali ke peta" progress={{ done: session.index, total: questions.length, label: t('akhir.judul') }}>
        <QuestionPlayer key={`akhir-${session.seed}-${session.index}`} question={q} mode="ujian" onDone={onDone} />
      </AppShell>
    )
  }

  const correct = session.results.filter((x) => x.correct).length
  const score = Math.round((correct / questions.length) * 100)
  const badge = badgeFor(score)
  return (
    <AppShell back="/main/peta/" backLabel="Kembali ke peta" title={t('akhir.judul')}>
      <div className="flex flex-col gap-[calc(var(--u)*5)] px-[calc(var(--u)*4)] py-[calc(var(--u)*4)]">
        <section className="px-card flex flex-col items-center gap-[calc(var(--u)*3)] p-[calc(var(--u)*5)] text-center">
          <p className="font-display text-sm">{t('akhir.selesai')}</p>
          <span className="anim-pop">
            <Icon name={BADGE_ICON[badge]} px={6} label={`Lencana ${t(`lencana.${badge}`)}`} />
          </span>
          <h2 className="font-display text-base leading-relaxed">{t(`lencana.${badge}`)}</h2>
          <p className="font-display text-3xl tabular">{score}</p>
          <p className="text-ink-soft tabular">
            {correct} dari {questions.length} pesanan benar
          </p>
          <Bubble tone="krem">
            <p>{t(`lencana.${badge}_isi`)}</p>
          </Bubble>
          <Kuki mood={badge === 'emas' ? 'bintang' : 'senang'} scale={1} />
        </section>
        {session.results.some((r) => !r.correct) && (
          <section className="flex flex-col gap-[calc(var(--u)*2)]">
            <h2 className="font-display text-sm leading-relaxed">{t('skor.ulasan_judul')}</h2>
            <ul className="flex flex-col gap-[calc(var(--u)*2)]">
              {session.results.map((r, i) =>
                r.correct ? null : (
                  <li key={i} className="border-l-[length:var(--u)] border-tomat-tua bg-putih px-[calc(var(--u)*3)] py-[calc(var(--u)*2)]">
                    {t('skor.ulasan_item', { n: i + 1, jawab: r.answer || '(kosong)', benar: questions[i] ? describeCorrect(questions[i]) : '' })}
                  </li>
                ),
              )}
            </ul>
          </section>
        )}
        <PxButton onClick={start}>Main lagi</PxButton>
        <Link
          href="/main/peta/"
          className="px-btn px-btn--plain"
          onClick={() => {
            saveFinalSession(null)
          }}
        >
          Ke peta toko
        </Link>
      </div>
    </AppShell>
  )
}
