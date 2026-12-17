'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { t } from '@/content/copy'
import { LEVELS, remedialCard, type LessonCard } from '@/content/levels'
import { describeCorrect } from '@/engine/check'
import { COMPOSITION, generateSet } from '@/engine/compose'
import { signature } from '@/engine/generate'
import { freshSeed } from '@/engine/rng'
import type { LevelId, Tag } from '@/engine/types'
import { AppShell, Loading, useHydrated } from '@/components/shell'
import { LessonCardView } from '@/components/lesson'
import { QuestionPlayer, type QuestionResult } from '@/components/player'
import { Bubble, Kuki, PxButton, Stars } from '@/components/pixel'
import { playSfx } from '@/lib/sound'
import { PASS_SCORE, starsFor, useActiveProfile, useProgress, isLevelOpen, type LevelSession } from '@/store/progress'

const POINTS = [10, 7, 5, 3] as const
const PRACTICE_COUNT = 8

const newSession = (level: LevelId): LevelSession => ({
  level,
  stage: 'materi',
  practiceSeed: freshSeed(),
  examSeed: freshSeed(),
  cardIndex: 0,
  queue: Array.from({ length: PRACTICE_COUNT }, (_, index) => ({ index, skipped: 0 })),
  practicePoints: 0,
  practiceTags: {},
  extraCards: [],
  examIndex: 0,
  examResults: [],
  examRound: 1,
  avoid: [],
})

const extraFromTags = (tags: Partial<Record<Tag, number>>, threshold: number): string[] =>
  (Object.entries(tags) as [Tag, number][])
    .filter(([tag, count]) => tag !== 'acak' && count >= threshold)
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag)

export const LevelRunner = ({ level }: { level: LevelId }) => {
  const hydrated = useHydrated()
  const profile = useActiveProfile()
  const router = useRouter()

  useEffect(() => {
    if (!hydrated) return
    if (!profile) router.replace('/main/')
    else if (!isLevelOpen(profile, level)) router.replace('/main/peta/')
  }, [hydrated, profile, level, router])

  if (!hydrated || !profile || !isLevelOpen(profile, level)) return <Loading />
  return <Runner level={level} />
}

const Runner = ({ level }: { level: LevelId }) => {
  const profile = useActiveProfile()
  const saveSession = useProgress((s) => s.saveSession)
  const recordExam = useProgress((s) => s.recordExam)
  const sound = useProgress((s) => s.settings.sound)
  const stored = profile?.session?.level === level ? profile.session : null
  const [session, setSession] = useState<LevelSession>(() => stored ?? newSession(level))
  const [intro, setIntro] = useState<null | 'latihan' | 'ujian'>(null)
  const info = LEVELS[level]

  const update = (next: Partial<LevelSession>) => {
    setSession((prev) => {
      const merged = { ...prev, ...next }
      saveSession(merged)
      return merged
    })
  }

  useEffect(() => {
    if (!stored) saveSession(session)
    // hanya saat masuk level
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const practiceSet = useMemo(
    () => generateSet(COMPOSITION[level].practice, session.practiceSeed, { level, practice: true }),
    [level, session.practiceSeed],
  )
  const examSet = useMemo(
    () => generateSet(COMPOSITION[level].exam, session.examSeed, { level, practice: false, avoid: new Set(session.avoid) }),
    [level, session.examSeed, session.avoid],
  )

  const extraCards: LessonCard[] = useMemo(
    () => session.extraCards.map((id) => (id === 'pengayaan' ? info.enrichment : remedialCard(id as Tag))).filter((c): c is LessonCard => c !== null),
    [session.extraCards, info.enrichment],
  )

  // ------------------------------------------------ latihan
  const onPracticeDone = (result: QuestionResult) => {
    const [head, ...rest] = session.queue
    if (!head) return
    let queue = rest
    let points = session.practicePoints
    if (result.skipped) {
      if (head.skipped === 0) queue = [...rest, { index: head.index, skipped: 1 }]
    } else if (result.correct) {
      points += POINTS[result.hints]
    }
    if (queue.length > 0) {
      update({ queue, practicePoints: points })
      return
    }
    const remedial = extraFromTags(session.practiceTags, 2)
    update({ queue, practicePoints: points, stage: 'tambahan', cardIndex: 0, extraCards: [...remedial, 'pengayaan'] })
  }

  const onPracticeWrong = (tag: Tag) => {
    update({ practiceTags: { ...session.practiceTags, [tag]: (session.practiceTags[tag] ?? 0) + 1 } })
  }

  // ------------------------------------------------ ujian
  const onExamDone = (result: QuestionResult) => {
    const results = [...session.examResults, { correct: result.correct, tag: result.tag, answer: result.answerText }]
    if (results.length < examSet.length) {
      update({ examResults: results, examIndex: results.length })
      return
    }
    const score = results.filter((r) => r.correct).length * 10
    const examTags: Partial<Record<Tag, number>> = {}
    results.forEach((r) => {
      if (!r.correct && r.tag) examTags[r.tag] = (examTags[r.tag] ?? 0) + 1
    })
    const merged = { ...session.practiceTags }
    ;(Object.entries(examTags) as [Tag, number][]).forEach(([tag, n]) => (merged[tag] = (merged[tag] ?? 0) + n))
    recordExam(level, { score, practicePoints: session.practicePoints, tags: merged })
    if (sound && score >= PASS_SCORE) playSfx('bintang')
    update({ examResults: results, stage: 'skor' })
  }

  const retryExam = () => {
    const examTags: Partial<Record<Tag, number>> = {}
    session.examResults.forEach((r) => {
      if (!r.correct && r.tag) examTags[r.tag] = (examTags[r.tag] ?? 0) + 1
    })
    const remedial = extraFromTags(examTags, 1)
    update({
      stage: 'tambahan',
      cardIndex: 0,
      extraCards: remedial.length > 0 ? remedial : extraFromTags(session.practiceTags, 1).slice(0, 2),
      examSeed: freshSeed(),
      examIndex: 0,
      examResults: [],
      examRound: session.examRound + 1,
      avoid: [...session.avoid, ...examSet.map(signature)],
    })
  }

  // ------------------------------------------------ tampilan per tahap
  if (session.stage === 'materi') {
    const card = info.cards[session.cardIndex]
    if (!card) return null
    const last = session.cardIndex === info.cards.length - 1
    return (
      <AppShell back="/main/peta/" backLabel="Kembali ke peta" progress={{ done: session.cardIndex, total: info.cards.length, label: `${info.title}: kartu materi` }}>
        <LessonCardView
          card={card}
          step={session.cardIndex + 1}
          total={info.cards.length}
          nextLabel={last ? 'Mulai latihan' : undefined}
          onNext={() => {
            if (last) {
              update({ stage: 'latihan' })
              setIntro('latihan')
            } else update({ cardIndex: session.cardIndex + 1 })
          }}
        />
      </AppShell>
    )
  }

  if (session.stage === 'latihan') {
    const head = session.queue[0]
    const question = head ? practiceSet[head.index] : undefined
    const done = PRACTICE_COUNT - new Set(session.queue.map((x) => x.index)).size
    if (intro === 'latihan') return <Interstitial title={t('tahap.latihan')} text={t('tahap.pembuka_latihan')} onGo={() => setIntro(null)} />
    if (!question || !head) return null
    return (
      <AppShell back="/main/peta/" backLabel="Kembali ke peta" progress={{ done, total: PRACTICE_COUNT, label: `${info.title}: latihan` }}>
        <QuestionPlayer key={`${head.index}-${head.skipped}`} question={question} mode="latihan" onDone={onPracticeDone} onWrong={onPracticeWrong} canSkip />
      </AppShell>
    )
  }

  if (session.stage === 'tambahan') {
    const card = extraCards[session.cardIndex]
    const onlyEnrichment = session.extraCards.length === 1 && session.extraCards[0] === 'pengayaan'
    if (!card) {
      return <Interstitial title={t('tahap.ujian')} text={t('tahap.tanpa_tambahan')} onGo={() => update({ stage: 'ujian' })} />
    }
    const last = session.cardIndex === extraCards.length - 1
    return (
      <AppShell back="/main/peta/" backLabel="Kembali ke peta" progress={{ done: session.cardIndex, total: extraCards.length, label: `${info.title}: belajar lagi` }}>
        {session.cardIndex === 0 && (
          <p className="mx-[calc(var(--u)*4)] mt-[calc(var(--u)*2)] border-[length:var(--u)] border-ink bg-mentega px-[calc(var(--u)*3)] py-[calc(var(--u)*2)] font-semibold">
            {onlyEnrichment ? t('tahap.pembuka_pengayaan') : t('tahap.pembuka_tambahan')}
          </p>
        )}
        <LessonCardView
          card={card}
          step={session.cardIndex + 1}
          total={extraCards.length}
          tone="tambahan"
          nextLabel={last ? 'Mulai ujian' : undefined}
          onNext={() => {
            if (last) {
              update({ stage: 'ujian' })
              setIntro('ujian')
            } else update({ cardIndex: session.cardIndex + 1 })
          }}
        />
      </AppShell>
    )
  }

  if (session.stage === 'ujian') {
    const question = examSet[session.examIndex]
    if (intro === 'ujian') return <Interstitial title={t('tahap.ujian')} text={t('tahap.pembuka_ujian')} onGo={() => setIntro(null)} />
    if (!question) return null
    return (
      <AppShell back="/main/peta/" backLabel="Kembali ke peta" progress={{ done: session.examIndex, total: examSet.length, label: `${info.title}: ujian` }}>
        <QuestionPlayer key={`ujian-${session.examRound}-${session.examIndex}`} question={question} mode="ujian" onDone={onExamDone} />
      </AppShell>
    )
  }

  const score = session.examResults.filter((r) => r.correct).length * 10
  return (
    <ResultScreen
      level={level}
      score={score}
      missed={session.examResults
        .map((r, i) => ({ ...r, no: i + 1, correctText: examSet[i] ? describeCorrect(examSet[i]) : '' }))
        .filter((r) => !r.correct)}
      onRetry={retryExam}
      onLeave={() => saveSession(null)}
    />
  )
}

export const Interstitial = ({ title, text, onGo }: { title: string; text: string; onGo: () => void }) => (
  <AppShell back="/main/peta/" backLabel="Kembali ke peta" title={title}>
    <div className="flex flex-1 flex-col items-center justify-center gap-[calc(var(--u)*6)] px-[calc(var(--u)*6)] text-center">
      <Kuki mood="semangat" scale={1} className="anim-hop" />
      <h2 className="font-display text-lg">{title}</h2>
      <p className="max-w-[32ch] text-xl">{text}</p>
      <PxButton className="w-full max-w-[calc(var(--u)*70)]" onClick={onGo} autoFocus>
        {t('ui.mulai')}
      </PxButton>
    </div>
  </AppShell>
)

const ResultScreen = ({
  level,
  score,
  missed,
  onRetry,
  onLeave,
}: {
  level: LevelId
  score: number
  missed: { no: number; answer: string; correctText: string }[]
  onRetry: () => void
  onLeave: () => void
}) => {
  const router = useRouter()
  const stars = starsFor(score)
  const passed = score >= PASS_SCORE
  const kukiLine = [t('kuki.bintang0'), t('kuki.bintang1'), t('kuki.bintang2'), t('kuki.bintang3')][stars]
  const next = level < 5 ? `/main/level/${level + 1}/` : '/main/ujian-akhir/'
  return (
    <AppShell back="/main/peta/" backLabel="Kembali ke peta" title={`${t('skor.judul')}: ${LEVELS[level].short}`}>
      <div className="flex flex-col gap-[calc(var(--u)*5)] px-[calc(var(--u)*4)] py-[calc(var(--u)*4)]">
        <section className="px-card flex flex-col items-center gap-[calc(var(--u)*3)] p-[calc(var(--u)*5)] text-center">
          <Kuki mood={stars === 3 ? 'bintang' : passed ? 'senang' : 'netral'} scale={1} />
          <p className="font-display text-4xl tabular" aria-label={`Nilai ${score}`}>
            {score}
          </p>
          <span className="anim-pop">
            <Stars count={stars} size={4} />
          </span>
          <p className="font-display text-sm leading-relaxed">{passed ? t('skor.lulus') : t('skor.belum_lulus')}</p>
          <Bubble tone="krem">
            <p>{kukiLine}</p>
          </Bubble>
        </section>

        {missed.length > 0 && (
          <section className="flex flex-col gap-[calc(var(--u)*2)]">
            <h2 className="font-display text-sm leading-relaxed">{t('skor.ulasan_judul')}</h2>
            <ul className="flex flex-col gap-[calc(var(--u)*2)]">
              {missed.map((m) => (
                <li key={m.no} className="border-l-[length:var(--u)] border-tomat-tua bg-putih px-[calc(var(--u)*3)] py-[calc(var(--u)*2)]">
                  {t('skor.ulasan_item', { n: m.no, jawab: m.answer || '(kosong)', benar: m.correctText })}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-col gap-[calc(var(--u)*3)]">
          {passed ? (
            <PxButton
              onClick={() => {
                onLeave()
                router.push(next)
              }}
            >
              {level < 5 ? t('ui.level_berikut') : t('peta.ujian_akhir')}
            </PxButton>
          ) : (
            <PxButton onClick={onRetry}>Belajar lagi, lalu ujian ulang</PxButton>
          )}
          <Link href="/main/peta/" onClick={onLeave} className="px-btn px-btn--plain">
            Ke peta toko
          </Link>
        </div>
      </div>
    </AppShell>
  )
}
