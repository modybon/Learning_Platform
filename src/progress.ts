import { useSyncExternalStore } from 'react'

// The older `quizBest` field is ignored: it counted a shorter, easier quiz.
export interface LessonProgress {
  missions: number // how many lab missions are finished, in order
  quizScore: number // most correct answers in one attempt
}

const KEY = 'system-design-lab:progress:v1'
const EMPTY: LessonProgress = { missions: 0, quizScore: 0 }
const listeners = new Set<() => void>()
let cache: Record<string, LessonProgress> | undefined

function load(): Record<string, LessonProgress> {
  if (cache) return cache
  cache = {}
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (raw && typeof raw === 'object') {
      for (const [id, value] of Object.entries(raw)) {
        cache[id] = { missions: Number(value?.missions) || 0, quizScore: Number(value?.quizScore) || 0 }
      }
    }
  } catch {
    // Blocked or damaged storage: carry on with empty progress.
  }
  return cache
}

export function saveProgress(id: string, change: Partial<LessonProgress>) {
  const all = load()
  const old = all[id] ?? EMPTY
  cache = {
    ...all,
    [id]: {
      missions: Math.max(old.missions, change.missions ?? 0),
      quizScore: Math.max(old.quizScore, change.quizScore ?? 0),
    },
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    // Progress still works until the page is closed.
  }
  listeners.forEach((notify) => notify())
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export const useAllProgress = () => useSyncExternalStore(subscribe, load)
export const useProgress = (id: string) => useAllProgress()[id] ?? EMPTY
