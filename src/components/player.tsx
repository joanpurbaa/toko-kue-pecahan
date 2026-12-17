'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { t, tDynamic } from '@/content/copy'
import { applyFirstStep, checkAnswer, initialAnswer, isReady, struckChoice } from '@/engine/check'
import type { Question, Tag } from '@/engine/types'
import { playSfx, speak, stopSpeaking } from '@/lib/sound'
import { useProgress } from '@/store/progress'
import { Bubble, Customer, Icon, Kuki, PxButton, type KukiMood } from './pixel'
import { describeAnswer, QuestionView, type HintLevel } from './questions'

export type QuestionResult = {
  correct: boolean
  tag: Tag | null
  hints: HintLevel
  skipped: boolean
  answerText: string
}

type Feedback = { tone: 'benar' | 'salah' | 'netral'; text: string } | null

const PRAISE = 10
let praiseCursor = 0
const nextPraise = (q: Question): string => {
  if (q.story?.customers[0] && praiseCursor % 3 === 2) {
    praiseCursor += 1
    return tDynamic(`fb.benar.T8.${(praiseCursor % 2) + 1}`, { nama: q.story.customers[0].name })
  }
  praiseCursor = (praiseCursor % PRAISE) + 1
  return tDynamic(`fb.benar.${praiseCursor}`)
}

const wrongText = (tag: Tag | null, attempt: number): string => {
  const variant = attempt % 2 === 1 ? 'a' : 'b'
  if (tag && tag !== 'acak') return tDynamic(`fb.${tag}.${variant}`, {}, t('fb.umum.a'))
  return tDynamic(`fb.umum.${['a', 'b', 'c'][attempt % 3]}`)
}

type Props = {
  question: Question
  mode: 'latihan' | 'ujian'
  /** Dipanggil saat soal selesai (benar, dilewati, atau jawaban ujian tercatat). */
  onDone: (result: QuestionResult) => void
  /** Setiap percobaan salah di latihan (untuk hitungan tag). */
  onWrong?: (tag: Tag) => void
  canSkip?: boolean
}

export const QuestionPlayer = ({ question: q, mode, onDone, onWrong, canSkip = true }: Props) => {
  const sound = useProgress((s) => s.settings.sound)
  const [answer, setAnswer] = useState<unknown>(() => initialAnswer(q as never))
  const [hint, setHint] = useState<HintLevel>(0)
  const [wrongs, setWrongs] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [solved, setSolved] = useState<null | { correct: boolean; tag: Tag | null }>(null)
  const [mood, setMood] = useState<KukiMood>('berpikir')
  const startRef = useRef(Date.now())
  const liveRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setAnswer(initialAnswer(q as never))
    setHint(0)
    setWrongs(0)
    setFeedback(null)
    setSolved(null)
    setMood('berpikir')
    startRef.current = Date.now()
    return stopSpeaking
  }, [q])

  const ready = isReady(q as never, answer as never)
  const locked = solved !== null
  const struck = hint >= 3 && mode === 'latihan' ? struckChoice(q) : null
  const sfx = (name: Parameters<typeof playSfx>[0]) => sound && playSfx(name)

  const narration = useMemo(() => [q.story?.text, q.narration].filter(Boolean).join(' '), [q])

  const raiseHint = () => {
    const next = Math.min(3, hint + 1) as HintLevel
    setHint(next)
    setFeedback({ tone: 'netral', text: q.hints[next - 1] ?? '' })
    setMood('berpikir')
    if (next === 3) {
      const stepped = applyFirstStep(q as never, answer as never) as Record<string, unknown>
      const strike = struckChoice(q)
      setAnswer(strike !== null && stepped.choiceId === strike ? { ...stepped, choiceId: null } : stepped)
    }
  }

  const check = () => {
    const verdict = checkAnswer(q as never, answer as never)
    if (mode === 'ujian') {
      setSolved(verdict)
      setFeedback({ tone: 'netral', text: t('fb.ujian_tercatat') })
      setMood('kedip')
      sfx('klik')
      return
    }
    if (verdict.correct) {
      setSolved(verdict)
      setFeedback({ tone: 'benar', text: nextPraise(q) })
      setMood('senang')
      sfx('benar')
      return
    }
    const attempt = wrongs + 1
    setWrongs(attempt)
    onWrong?.(verdict.tag ?? 'acak')
    const offer = attempt >= 2 && hint < 3 ? ` ${t('fb.tawar_petunjuk')}` : ''
    setFeedback({ tone: 'salah', text: wrongText(verdict.tag, attempt) + offer })
    setMood('netral')
    sfx('salah')
  }

  const finish = (skipped = false) => {
    onDone({
      correct: solved?.correct ?? false,
      tag: solved?.tag ?? null,
      hints: hint,
      skipped,
      answerText: describeAnswer(q, answer),
    })
  }

  const customer = q.story?.customers[0]

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-[calc(var(--u)*3)] px-[calc(var(--u)*4)] pt-[calc(var(--u)*3)]">
        {q.story ? (
          <div className="flex items-start gap-[calc(var(--u)*3)]">
            {customer && <Customer avatar={customer.avatar} px="kecil" name={customer.name} />}
            <Bubble className="flex-1">
              <p className="text-lg leading-snug">{q.story.text}</p>
            </Bubble>
          </div>
        ) : null}
        <div className="flex items-start gap-[calc(var(--u)*3)]">
          <Kuki mood={mood} px="kecil" className={mood === 'senang' ? 'anim-hop' : ''} />
          <Bubble className="flex-1">
            <p className="text-lg font-semibold leading-snug">{q.instruction}</p>
          </Bubble>
          <button type="button" className="px-btn px-btn--plain px-btn--icon" aria-label={t('ui.dengar_lagi')} onClick={() => speak(narration)}>
            <Icon name="suara_on" px={2} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center px-[calc(var(--u)*4)] py-[calc(var(--u)*5)]">
        <QuestionView q={q} answer={answer} setAnswer={(a) => { if (feedback?.tone === 'salah') setFeedback(null); setAnswer(a) }} hint={mode === 'latihan' ? hint : 0} locked={locked} struck={struck} onStack={() => hint < 2 && setHint(2)} />
      </div>

      <div className="sticky bottom-0 z-10 border-t-[length:var(--u)] border-ink bg-krem px-[calc(var(--u)*4)] pt-[calc(var(--u)*3)] pb-[calc(var(--u)*3+env(safe-area-inset-bottom))]">
        <div ref={liveRef} aria-live="polite" className="min-h-[1.5em]">
          {feedback && (
            <div
              key={feedback.text}
              className={`anim-rise mb-[calc(var(--u)*3)] flex items-start gap-[calc(var(--u)*2)] border-[length:var(--u)] border-ink px-[calc(var(--u)*3)] py-[calc(var(--u)*2)] ${
                feedback.tone === 'benar' ? 'bg-pandan' : feedback.tone === 'salah' ? 'bg-tomat anim-nudge' : 'bg-putih'
              }`}
            >
              {feedback.tone === 'benar' && <Icon name="centang" px={2} label="Benar" />}
              {feedback.tone === 'salah' && <Icon name="silang" px={2} label="Belum tepat" />}
              {feedback.tone === 'netral' && mode === 'latihan' && <Icon name="lampu" px={2} label="Petunjuk" />}
              <p className="font-semibold leading-snug text-ink">{feedback.text}</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-stretch gap-[calc(var(--u)*3)]">
          {mode === 'latihan' && !locked && (
            <PxButton variant="plain" icon="lampu" onClick={raiseHint} disabled={hint >= 3} aria-label={`${t('ui.petunjuk')} ${Math.min(3, hint + 1)} dari 3`}>
              <span className="tabular">{hint}/3</span>
            </PxButton>
          )}
          {mode === 'latihan' && !locked && hint >= 3 && canSkip && (
            <PxButton variant="plain" className="flex-1" onClick={() => finish(true)}>
              {t('ui.lewati')}
            </PxButton>
          )}
          {locked ? (
            <PxButton className="flex-1" onClick={() => finish()} autoFocus>
              {t('ui.lanjut')}
            </PxButton>
          ) : (
            <PxButton className={hint >= 3 && mode === 'latihan' ? 'basis-full' : 'flex-1'} onClick={check} disabled={!ready}>
              {t('ui.periksa')}
            </PxButton>
          )}
        </div>
      </div>
    </div>
  )
}
