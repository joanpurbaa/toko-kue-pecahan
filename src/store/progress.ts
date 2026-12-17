'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { LevelId, Tag } from '@/engine/types'

export type Stars = 0 | 1 | 2 | 3
export type Stage = 'materi' | 'latihan' | 'tambahan' | 'ujian' | 'skor'

export type LevelProgress = {
  bestScore: number | null
  lastScore: number | null
  stars: Stars
  passed: boolean
  attempts: number
  practicePoints: number
  tagCounts: Partial<Record<Tag, number>>
}

export type PracticeItem = { index: number; skipped: number }

/** Keadaan level yang sedang berjalan, cukup untuk melanjutkan dari soal terakhir. */
export type LevelSession = {
  level: LevelId
  stage: Stage
  practiceSeed: number
  examSeed: number
  cardIndex: number
  queue: PracticeItem[]
  practicePoints: number
  practiceTags: Partial<Record<Tag, number>>
  extraCards: string[]
  examIndex: number
  examResults: { correct: boolean; tag: Tag | null; answer: string }[]
  examRound: number
  avoid: string[]
}

export type FinalSession = {
  seed: number
  index: number
  results: { correct: boolean; tag: Tag | null; answer: string }[]
}

export type Badge = 'emas' | 'perak' | 'perunggu'

export type Profile = {
  id: string
  name: string
  avatar: number
  createdAt: number
  levels: Partial<Record<LevelId, LevelProgress>>
  final: { bestScore: number; badge: Badge; attempts: number } | null
  session: LevelSession | null
  finalSession: FinalSession | null
}

type Settings = { sound: boolean }

type State = {
  profiles: Profile[]
  activeId: string | null
  settings: Settings
}

type Actions = {
  addProfile: (name: string, avatar: number) => string
  removeProfile: (id: string) => void
  resetProfile: (id: string) => void
  setActive: (id: string | null) => void
  saveSession: (session: LevelSession | null) => void
  saveFinalSession: (session: FinalSession | null) => void
  recordExam: (level: LevelId, input: { score: number; practicePoints: number; tags: Partial<Record<Tag, number>> }) => void
  recordFinal: (score: number) => void
  setSound: (on: boolean) => void
}

export const PASS_SCORE = 70

export const starsFor = (score: number): Stars => (score >= 90 ? 3 : score >= 80 ? 2 : score >= PASS_SCORE ? 1 : 0)

export const badgeFor = (score: number): Badge => (score >= 80 ? 'emas' : score >= 70 ? 'perak' : 'perunggu')

const emptyLevel = (): LevelProgress => ({
  bestScore: null,
  lastScore: null,
  stars: 0,
  passed: false,
  attempts: 0,
  practicePoints: 0,
  tagCounts: {},
})

const mergeTags = (a: Partial<Record<Tag, number>>, b: Partial<Record<Tag, number>>) => {
  const out = { ...a }
  for (const [tag, count] of Object.entries(b) as [Tag, number][]) out[tag] = (out[tag] ?? 0) + count
  return out
}

const updateActive = (state: State, fn: (p: Profile) => Profile): Pick<State, 'profiles'> => ({
  profiles: state.profiles.map((p) => (p.id === state.activeId ? fn(p) : p)),
})

export const useProgress = create<State & Actions>()(
  persist(
    (set) => ({
      profiles: [],
      activeId: null,
      settings: { sound: false },
      addProfile: (name, avatar) => {
        const id = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`
        set((s) => ({
          profiles: [...s.profiles, { id, name, avatar, createdAt: Date.now(), levels: {}, final: null, session: null, finalSession: null }],
          activeId: id,
        }))
        return id
      },
      removeProfile: (id) =>
        set((s) => ({ profiles: s.profiles.filter((p) => p.id !== id), activeId: s.activeId === id ? null : s.activeId })),
      resetProfile: (id) =>
        set((s) => ({
          profiles: s.profiles.map((p) => (p.id === id ? { ...p, levels: {}, final: null, session: null, finalSession: null } : p)),
        })),
      setActive: (id) => set({ activeId: id }),
      saveSession: (session) => set((s) => updateActive(s, (p) => ({ ...p, session }))),
      saveFinalSession: (finalSession) => set((s) => updateActive(s, (p) => ({ ...p, finalSession }))),
      recordExam: (level, { score, practicePoints, tags }) =>
        set((s) =>
          updateActive(s, (p) => {
            const prev = p.levels[level] ?? emptyLevel()
            const best = Math.max(prev.bestScore ?? 0, score)
            const next: LevelProgress = {
              bestScore: best,
              lastScore: score,
              stars: starsFor(best),
              passed: prev.passed || score >= PASS_SCORE,
              attempts: prev.attempts + 1,
              practicePoints: Math.max(prev.practicePoints, practicePoints),
              tagCounts: mergeTags(prev.tagCounts, tags),
            }
            return { ...p, levels: { ...p.levels, [level]: next } }
          }),
        ),
      recordFinal: (score) =>
        set((s) =>
          updateActive(s, (p) => {
            const best = Math.max(p.final?.bestScore ?? 0, score)
            return { ...p, final: { bestScore: best, badge: badgeFor(best), attempts: (p.final?.attempts ?? 0) + 1 } }
          }),
        ),
      setSound: (on) => set((s) => ({ settings: { ...s.settings, sound: on } })),
    }),
    {
      name: 'toko-kue-pecahan',
      version: 1,
      storage: createJSONStorage(() => {
        try {
          const probe = '__tkp__'
          window.localStorage.setItem(probe, probe)
          window.localStorage.removeItem(probe)
          return window.localStorage
        } catch {
          const memory = new Map<string, string>()
          return {
            getItem: (k: string) => memory.get(k) ?? null,
            setItem: (k: string, v: string) => void memory.set(k, v),
            removeItem: (k: string) => void memory.delete(k),
          }
        }
      }),
    },
  ),
)

export const useActiveProfile = (): Profile | null =>
  useProgress((s) => s.profiles.find((p) => p.id === s.activeId) ?? null)

export const isLevelOpen = (profile: Profile, level: LevelId): boolean => {
  if (level === 1) return true
  return profile.levels[(level - 1) as LevelId]?.passed === true
}

export const isFinalOpen = (profile: Profile): boolean =>
  ([1, 2, 3, 4, 5] as LevelId[]).every((l) => profile.levels[l]?.passed === true)
