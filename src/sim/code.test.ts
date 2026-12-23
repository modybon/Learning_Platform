import { describe, expect, it } from 'vitest'
import { checkLines, cleanTasks, solidTasks } from './codeReading'
import { couplingMissions, crossings, functions, sizes, startPlaces, tidyPlaces, touched, type Fn, type Places } from './coupling'
import { charged, cheapest, parcels, patternMissions, write } from './patterns'
import { refactoringMissions, startWork, work, type Action, type Work } from './refactoring'

describe('code reading', () => {
  it.each([...cleanTasks, ...solidTasks])('$title: accepts exactly the right lines', (task) => {
    const lines = task.code.split('\n')
    const noted = Object.keys(task.notes).map(Number)
    for (const n of [...task.answer, ...noted]) expect(lines[n - 1].trim()).not.toBe('')
    for (const n of noted) {
      expect(task.answer).not.toContain(n)
      expect(checkLines(task, [n]).text).toContain(task.notes[n])
    }
    expect(checkLines(task, task.answer).right).toBe(true)
    expect(checkLines(task, []).right).toBe(false)
    if (task.answer.length > 1) expect(checkLines(task, task.answer.slice(1)).text).toContain('one line is still missing')
  })
  it('hides one weight among the taxes', () => {
    const lines = cleanTasks[0].code.split('\n')
    expect(lines.flatMap((l, i) => (l.includes('1.2') ? [i + 1] : []))).toEqual([5, 11, 15, 19])
  })
})

describe('coupling', () => {
  const all = Array.from({ length: 3 ** functions.length }, (_, n) => Object.fromEntries(functions.map((f, i) => [f.id, Math.floor(n / 3 ** i) % 3])) as Places)
  const done = (i: number, places: Places, changed?: Fn, hidden = false) => couplingMissions[i].done({ places, changed, hidden })
  it('starts in a mess', () => {
    expect(Math.min(...sizes(startPlaces))).toBeGreaterThan(1)
    expect(crossings(startPlaces)).toBeGreaterThan(5)
    expect(touched(startPlaces, 'cartTotal', false)).toEqual([0, 1, 2])
    expect(done(0, startPlaces, 'cartTotal')).toBe(true)
    expect([1, 2, 3].some((i) => done(i, startPlaces, 'cartTotal', true))).toBe(false)
  })
  it('avoids every crossing only with everything in one module', () => {
    expect(all.filter((p) => crossings(p) === 0).every((p) => Math.max(...sizes(p)) === functions.length)).toBe(true)
  })
  it('has few tidy solutions, and cart, payment and stock is one of them', () => {
    const groups = new Set(all.filter((p) => done(2, p)).map((p) => functions.map((f) => functions.findIndex((g) => p[g.id] === p[f.id])).join()))
    expect(groups.size).toBeLessThanOrEqual(8)
    expect(done(2, tidyPlaces)).toBe(true)
    expect(done(3, tidyPlaces, 'cartTotal')).toBe(false)
    expect(done(3, tidyPlaces, 'refundCard', true)).toBe(false)
    expect(done(3, tidyPlaces, 'cartTotal', true)).toBe(true)
  })
})

describe('patterns', () => {
  it('needs a different strategy for each parcel', () => {
    expect(parcels.map(cheapest)).toEqual(['bike', 'courier'])
    expect(patternMissions[0].done({ pattern: 'strategy', picks: ['courier', 'courier'] })).toBe(false)
  })
  it('compresses only before encrypting', () => {
    expect(write(['compress', 'encrypt'])).toEqual({ kb: 30, secret: true })
    expect(write(['encrypt', 'compress'])).toEqual({ kb: 100, secret: true })
  })
  it('charges the right amount only through the adapter', () => {
    expect([charged('old', false, 20), charged('new', false, 20), charged('new', true, 20)]).toEqual([20, 0.2, 20])
  })
})

describe('refactoring', () => {
  const run = (...actions: Action[]) => actions.reduce<Work>(work, startWork)
  const times = (n: number, a: Action) => Array<Action>(n).fill(a)
  it('lets slips reach the customers', () => expect(refactoringMissions[0].done(run(...times(8, 'step'), 'release'))).toBe(true))
  it('leaves eight suspects when testing late', () => expect(refactoringMissions[1].done(run(...times(8, 'step'), 'test'))).toBe(true))
  it('can be finished in small steps', () => {
    let w = startWork
    for (let i = 0; i < 40 && !(w.done === 8 && w.tests === 'green'); i++) {
      w = work(work(w, 'step'), 'test')
      if (w.tests === 'red') w = work(w, 'undo')
    }
    expect(refactoringMissions[2].done(w)).toBe(true)
    expect(refactoringMissions[3].done(work(w, 'feature'))).toBe(true)
    expect(refactoringMissions[3].done(run('feature'))).toBe(false)
  })
  it('teaches nothing about slips nobody has seen', () => {
    expect(run('step', 'step', 'step', 'undo', 'step', 'step', 'step').bugs).toEqual([2])
  })
})
