import { describe, expect, it } from 'vitest'
import { tracks } from '../content/course'
import { lessons } from '../content/lessons'
import { checkLines } from '../sim/codeReading'
import { costOf, emptyDesign, judge, linked, withoutPart, type Design, type Kind, type Place } from '../sim/design'
import { interviews } from './interviews'
import { runChecks } from './runCode'
import { closeEnough, designScore, MAX_ASKS, totalOf } from './types'

const design = (counts: Partial<Record<Kind, number>>, links: string, choice: string, followers = 0): Design => ({
  parts: Object.fromEntries(Object.entries(counts).map(([k, count]) => [k, { count, followers: k === 'db' ? followers : 0 }])),
  links: links.split(' ').map((l) => l.split('-') as [Place, Place]),
  choice,
})
// The designs that the reports describe in words.
const photoLinks = 'users-cdn cdn-storage users-balancer balancer-server server-cache server-db server-storage server-queue queue-worker worker-storage'
const scoreLinks = 'users-cdn cdn-balancer users-balancer balancer-server balancer-socket server-db server-bus bus-socket'
const meterLinks = 'users-balancer balancer-server server-queue queue-worker worker-db server-db'
const shopLinks = 'users-cdn cdn-storage server-db server-queue queue-worker'
const solved: Record<string, [Design, Design]> = {
  'photo-service': [
    design({ cdn: 1, storage: 1, balancer: 1, server: 7, cache: 1, db: 1, queue: 1, worker: 6 }, photoLinks, 'upload'),
    design({ cdn: 1, storage: 1, balancer: 1, server: 14, cache: 1, db: 1, queue: 1, worker: 6 }, photoLinks, 'upload', 1),
  ],
  'live-scores': [
    design({ cdn: 1, balancer: 1, server: 1, socket: 10, bus: 1, db: 1 }, scoreLinks, 'push'),
    design({ cdn: 1, balancer: 1, server: 6, socket: 31, bus: 1, db: 1, cache: 1 }, `${scoreLinks} server-cache`, 'push', 1),
  ],
  'smart-meters': [
    design({ balancer: 1, server: 8, queue: 1, worker: 4, db: 2 }, meterLinks, 'meter'),
    design({ balancer: 1, server: 34, queue: 1, worker: 17, db: 8 }, meterLinks, 'meter'),
  ],
  'online-shop': [
    design({ cdn: 1, storage: 1, server: 1, db: 1, queue: 1, worker: 5 }, `${shopLinks} users-server cdn-server`, 'atomic'),
    design({ cdn: 1, storage: 1, balancer: 1, server: 7, cache: 1, db: 2, queue: 1, worker: 15 }, `${shopLinks} users-balancer cdn-balancer balancer-server server-cache`, 'atomic', 1),
  ],
}

describe.each(interviews)('interview: $title', (x) => {
  it('is complete', () => {
    expect(tracks.map((t) => t.id)).toContain(x.track)
    expect(x.asks.filter((a) => a.fact)).toHaveLength(MAX_ASKS)
    expect(x.asks.length).toBeGreaterThanOrEqual(8)
    expect(x.discuss.length).toBeGreaterThanOrEqual(4)
    expect(x.explain.points).toHaveLength(4)
    const ids = lessons.map((l) => l.id)
    for (const id of [...x.lessons, ...x.discuss.flatMap((q) => q.topics)]) expect(ids).toContain(id)
    for (const q of x.discuss) {
      if (q.kind === 'one') expect(q.options[q.answer]).toBeDefined()
      if (q.kind === 'many') for (const a of q.answers) expect(q.options[a]).toBeDefined()
    }
  })

  if (x.kind === 'design') {
    it('has a design for both stages, in which nothing is superfluous', () => {
      expect(judge(x.study, 0, emptyDesign(x.study)).passed).toBe(false)
      solved[x.id].forEach((d, stage) => {
        const report = judge(x.study, stage, d)
        expect(report.checks.filter((c) => !c.ok)).toEqual([])
        expect(x.study.stages[stage].budget - costOf(d)).toBeGreaterThanOrEqual(50)
        for (const kind of Object.keys(d.parts) as Kind[]) expect([kind, judge(x.study, stage, withoutPart(d, kind)).passed]).toEqual([kind, false])
        for (const { value } of x.study.choice.options) if (value !== d.choice) expect(judge(x.study, stage, { ...d, choice: value }).passed).toBe(false)
        for (const [a, b] of d.links) expect(linked(d, a, b)).toBe(true)
      })
      expect(judge(x.study, 1, solved[x.id][0]).passed).toBe(false)
    })
    it('accepts estimates that are about right', () => {
      for (const e of x.estimates) {
        expect(closeEnough(e.answer * 1.15, e.answer)).toBe(true)
        expect(closeEnough(e.answer * 1.3, e.answer)).toBe(false)
      }
    })
  } else {
    const failing = (code: string, checks: typeof x.checks) => runChecks(code, checks).filter((r) => !r.ok)
    it('accepts the sample solutions, and not the empty start', () => {
      expect(failing(x.solution, x.checks)).toEqual([])
      expect(failing(x.starter, x.checks).length).toBeGreaterThan(x.checks.length / 2)
      expect(failing(x.solution, x.change.checks).length).toBeGreaterThan(0)
      // The change must not break what worked before.
      expect(failing(x.change.solution, [...x.checks, ...x.change.checks])).toEqual([])
      expect(x.checks.filter((c) => c.hidden).length).toBeGreaterThanOrEqual(3)
      expect(x.checks.filter((c) => !c.hidden).length).toBeGreaterThanOrEqual(3)
    })
    it('shows a review in which only hidden checks reveal the faults', () => {
      expect(checkLines(x.review, x.review.answer).right).toBe(true)
      const names = failing(x.review.code, x.checks).map((r) => r.name)
      expect(names.length).toBeGreaterThan(0)
      for (const c of x.checks) if (!c.hidden) expect(names).not.toContain(c.name)
    })
  }
})

it('does not give answers away by length', () => {
  const single = interviews.flatMap((x) => x.discuss).filter((q) => q.kind === 'one')
  const longest = single.filter((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length))
  expect(longest.length / single.length).toBeLessThan(0.35)
})

describe('scoring', () => {
  it('weighs the parts', () => {
    const part = (score: number, weight: number) => ({ name: '', score, weight, notes: [] })
    expect(totalOf([part(1, 30), part(0, 10)])).toBe(75)
    expect([designScore(true, 1, 1), designScore(true, 3, 1), designScore(false, 3, 0.5)]).toEqual([1, 0.7, 0.3])
  })
  it('reports errors in the code instead of stopping', () => {
    const check = { name: 'a', run: 'return f()', expect: undefined }
    expect(runChecks('function f( {', [check])[0]).toMatchObject({ ok: false, got: expect.stringContaining('SyntaxError') })
    expect(runChecks('// f', [check])[0].got).toContain('f is not defined')
    expect(runChecks('function f() {} // end', [check])[0].ok).toBe(true)
  })
})
