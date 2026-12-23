import type { LessonProgress } from '../progress'
import type { Module } from './course'
import { lessons, lessonStatus } from './lessons'
import { passMark } from './quiz'
import { testKey, tests } from './tests'

export interface Total { percent: number; lessons: [done: number, all: number]; tests: [done: number, all: number] }

/** Every mission, every passed quiz and every passed module test is one step. Interviews are practice and do not count. */
export function totalOf(modules: Module[], all: Record<string, LessonProgress>): Total {
  const of = (key: string) => all[key] ?? { missions: 0, quizScore: 0 }
  const names = modules.flatMap((m) => m.lessons)
  const mine = lessons.filter((l) => names.includes(l.title))
  const exams = tests.filter((t) => modules.some((m) => m.title === t.module))
  const passed = exams.filter((t) => of(testKey(t)).quizScore >= passMark(t.questions)).length
  let done = passed
  let steps = exams.length
  for (const l of mine) {
    const p = of(l.id)
    done += Math.min(p.missions, l.missionCount) + (p.quizScore >= passMark(l.quiz) ? 1 : 0)
    steps += l.missionCount + 1
  }
  // Rounded down, so that 100% means that nothing is missing, and up from 0, so that the first step shows.
  const percent = done === 0 ? 0 : Math.max(1, Math.floor((done / steps) * 100))
  return { percent, lessons: [mine.filter((l) => lessonStatus(l, of(l.id)) === 'Complete').length, mine.length], tests: [passed, exams.length] }
}
