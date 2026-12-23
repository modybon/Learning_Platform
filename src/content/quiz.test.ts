import { describe, expect, it } from 'vitest'
import { isAnswered, isCorrect, layoutOf, parseNumber, passMark, type Question } from './quiz'

const base = { prompt: '', why: '' }
const one: Question = { ...base, kind: 'one', options: ['a', 'b', 'c'], answer: 1 }
const many: Question = { ...base, kind: 'many', options: ['a', 'b', 'c'], answers: [0, 2] }
const order: Question = { ...base, kind: 'order', steps: ['a', 'b', 'c'] }
const sort: Question = { ...base, kind: 'sort', groups: ['x', 'y'], items: [['a', 0], ['b', 1]] }
const number: Question = { ...base, kind: 'number', answer: 1200, unit: 'ms' }

describe('grading', () => {
  it('accepts only the complete right answer', () => {
    expect([isCorrect(one, [1]), isCorrect(one, [0]), isCorrect(one, undefined)]).toEqual([true, false, false])
    expect([isCorrect(many, [2, 0]), isCorrect(many, [0]), isCorrect(many, [0, 1, 2])]).toEqual([true, false, false])
    expect([isCorrect(order, [0, 1, 2]), isCorrect(order, [1, 0, 2])]).toEqual([true, false])
    expect([isCorrect(sort, [0, 1]), isCorrect(sort, [1, 1]), isCorrect(sort, [0, -1])]).toEqual([true, false, false])
  })
  it('reads numbers the way people type them', () => {
    for (const text of ['1200', ' 1200 ', '1,200', '1200.0']) expect(isCorrect(number, text)).toBe(true)
    expect(isCorrect(number, '120')).toBe(false)
    expect(parseNumber('2,5')).toBe(2.5)
    for (const text of ['', 'abc', '12ms']) expect(isAnswered(number, text)).toBe(false)
  })
  it('knows when an answer is unfinished', () => {
    expect(isAnswered(sort, [0, -1])).toBe(false)
    expect(isAnswered(many, [])).toBe(false)
    expect(isAnswered(one, [0])).toBe(true)
  })
  it('shows every choice once and never presents steps already solved', () => {
    for (let i = 0; i < 200; i++) {
      expect(isCorrect(order, layoutOf(order))).toBe(false)
      expect([...layoutOf(one)].sort()).toEqual([0, 1, 2])
    }
  })
  it('needs three quarters to pass', () => {
    expect([passMark(Array(8)), passMark(Array(16))]).toEqual([6, 12])
  })
})
