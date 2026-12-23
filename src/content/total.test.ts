import { expect, it } from 'vitest'
import { course, tracks } from './course'
import { lessons } from './lessons'
import { testKey, tests } from './tests'
import { totalOf } from './total'

const perfect = Object.fromEntries([...lessons.map((l) => [l.id, { missions: 4, quizScore: 8 }]), ...tests.map((t) => [testKey(t), { missions: 0, quizScore: 20 }])])

it('goes from nothing to everything', () => {
  expect(totalOf(course, {})).toEqual({ percent: 0, lessons: [0, lessons.length], tests: [0, tests.length] })
  expect(totalOf(course, perfect)).toEqual({ percent: 100, lessons: [lessons.length, lessons.length], tests: [tests.length, tests.length] })
  expect(tracks.reduce((sum, t) => sum + totalOf(t.modules, {}).lessons[1], 0)).toBe(lessons.length)
})

it('counts missions, passed quizzes and passed tests', () => {
  const [basics] = course // 4 lessons with 5 steps each, and a test
  expect(totalOf([basics], { dns: { missions: 4, quizScore: 5 } })).toMatchObject({ percent: 19, lessons: [0, 4] })
  expect(totalOf([basics], { dns: { missions: 4, quizScore: 6 } })).toMatchObject({ percent: 23, lessons: [1, 4] })
  expect(totalOf([basics], { 'test:basics': { missions: 0, quizScore: 20 } })).toMatchObject({ percent: 4, tests: [1, 1] })
})

it('shows the first step, and 100% only at the end', () => {
  expect(totalOf(course, { dns: { missions: 1, quizScore: 0 } }).percent).toBe(1)
  expect(totalOf(course, { ...perfect, dns: { missions: 3, quizScore: 8 } }).percent).toBe(99)
  // Interviews do not count.
  expect(totalOf(course, { 'interview:online-shop': { missions: 0, quizScore: 100 } }).percent).toBe(0)
})
