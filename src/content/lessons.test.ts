import { describe, expect, it } from 'vitest'
import { course, trackOf } from './course'
import { lessons } from './lessons'
import type { Question } from './quiz'
import { tests } from './tests'

const sets: [string, Question[]][] = [
  ...lessons.map((l): [string, Question[]] => [l.title, l.quiz]),
  ...tests.map((t): [string, Question[]] => [t.title, t.questions]),
]

describe('course content', () => {
  it('lists lessons in the same order as the outline', () => {
    const titles = course.flatMap((m) => m.lessons)
    const places = lessons.map((l) => titles.indexOf(l.title))
    expect(places).not.toContain(-1)
    expect(places).toEqual([...places].sort((a, b) => a - b))
    for (const l of lessons) expect([l.missionCount, l.quiz.length]).toEqual([4, 8])
  })

  it('finds the subject of every lesson and module by an unambiguous title', () => {
    const titles = course.flatMap((m) => [m.title, ...m.lessons])
    expect(new Set(titles).size).toBe(titles.length)
    for (const l of lessons) expect(trackOf(l.title)).toBeDefined()
    for (const x of tests) expect(trackOf(x.module)).toBeDefined()
  })

  it.each(sets)('has well-formed questions: %s', (_, questions) => {
    expect(new Set(questions.map((q) => q.kind)).size).toBeGreaterThanOrEqual(3)
    expect(new Set(questions.map((q) => q.prompt)).size).toBe(questions.length)
    for (const q of questions) {
      expect(q.why.length).toBeGreaterThan(40)
      if (q.kind === 'one' || q.kind === 'many') expect(new Set(q.options).size).toBe(q.options.length)
      if (q.kind === 'one') expect(q.options[q.answer]).toBeDefined()
      if (q.kind === 'many') {
        expect(q.answers.length).toBeGreaterThan(1)
        expect(q.answers.length).toBeLessThan(q.options.length)
        for (const a of q.answers) expect(q.options[a]).toBeDefined()
      }
      if (q.kind === 'sort') {
        // Every group is used, so none can be ruled out as a trick.
        expect(new Set(q.items.map(([, g]) => g))).toEqual(new Set(q.groups.map((_, g) => g)))
      }
    }
  })

  it('does not give answers away by length', () => {
    const single = sets.flatMap(([, qs]) => qs).filter((q) => q.kind === 'one')
    const longest = single.filter((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length))
    expect(longest.length / single.length).toBeLessThan(0.35)
  })

  it('has module tests that cover each lesson and mostly connect topics', () => {
    for (const test of tests) {
      const names = course.find((m) => m.title === test.module)!.lessons
      const ids = lessons.filter((l) => names.includes(l.title)).map((l) => l.id)
      expect(ids).toHaveLength(names.length)
      for (const id of ids) expect(test.questions.filter((q) => q.topics.includes(id)).length).toBeGreaterThanOrEqual(4)
      for (const q of test.questions) for (const t of q.topics) expect(ids).toContain(t)
      expect(test.questions.filter((q) => q.topics.length > 1).length).toBeGreaterThan(test.questions.length / 2)
    }
  })
})
