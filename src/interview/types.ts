import type { Question } from '../content/quiz'
import type { CodeTask } from '../sim/codeReading'
import type { Study } from '../sim/design'
import type { CodeCheck } from './runCode'

/** A question the candidate can ask. The useful ones have a `fact` for the notes. */
export interface Ask { question: string; answer: string; fact?: string }
export interface Estimate { prompt: string; answer: number; unit: string; why: string }

interface Base {
  id: string
  track: string // id in course.ts
  title: string
  about: string
  minutes: number
  opening: string
  asks: Ask[]
  /** `topics` are lesson ids to go back to after a wrong answer. */
  discuss: (Question & { topics: string[] })[]
  explain: { prompt: string; points: string[]; sample: string }
  /** What to repeat if the main task goes wrong. */
  lessons: string[]
}
export interface DesignInterview extends Base {
  kind: 'design'
  estimates: Estimate[]
  /** Two stages: the task, and the change that the interviewer makes later. */
  study: Study<never>
  solution: [string, string]
}
export interface CodeInterview extends Base {
  kind: 'code'
  rules: string[]
  starter: string
  checks: CodeCheck[]
  solution: string
  change: { task: string; checks: CodeCheck[]; solution: string }
  review: CodeTask
}
export type Interview = DesignInterview | CodeInterview

/** How many questions a candidate may ask. */
export const MAX_ASKS = 4
/** An estimate only has to be about right. */
export const closeEnough = (given: number, right: number) => Math.abs(given - right) <= right * 0.2

export interface Part { name: string; score: number; weight: number; notes: string[] }
export const totalOf = (parts: Part[]) => Math.round((parts.reduce((sum, p) => sum + p.score * p.weight, 0) / parts.reduce((sum, p) => sum + p.weight, 0)) * 100)
export const verdictOf = (total: number) => (total >= 85 ? 'A clear yes' : total >= 70 ? 'Yes' : total >= 50 ? 'Close, but not yet' : 'Not yet')
/** Needing a second look is normal; a design that never works earns part of the points. */
export const designScore = (passed: boolean, tries: number, share: number) => (passed ? 1 - 0.15 * (tries - 1) : share * 0.6)
