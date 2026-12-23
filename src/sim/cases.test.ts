import { describe, expect, it } from 'vitest'
import { chat, feed, shortener, video } from './cases'
import { rides, suggestions, sync, tickets } from './moreCases'
import { Board, costOf, emptyDesign, judge, kinds, MAX_COUNT, type Design, type Kind, type Place, type Study } from './design'

const PRIVATE: Kind[] = ['cache', 'db', 'queue', 'worker', 'bus']

/** Everything connected with everything, except users with private parts. */
function wire(parts: Design['parts'], choice: string): Design {
  const places: Place[] = ['users', ...(Object.keys(parts) as Kind[])]
  const links = places.flatMap((a, i) => places.slice(i + 1).filter((b) => a !== 'users' || !PRIVATE.includes(b as Kind)).map((b): [Place, Place] => [a, b]))
  return { parts, links, choice }
}

/** Tries every set of parts and sizes it to fit. Returns all designs that pass. */
function solve(study: Study<never>, stage: number): Design[] {
  const found: Design[] = []
  const { load, drill = [] } = study.stages[stage]
  for (let bits = 1; bits < 1 << study.palette.length; bits++) {
    const chosen = study.palette.filter((_, i) => bits & (1 << i))
    if (!chosen.includes('db')) continue
    for (const { value } of study.choice.options) for (let shards = 1; shards <= 6; shards++) for (const followers of [0, 1, 2]) {
      const parts: Design['parts'] = Object.fromEntries(chosen.map((k) => [k, { count: k === 'db' ? shards : 1, followers: k === 'db' ? followers : 0 }]))
      const probe = new Board(wire(parts, value))
      study.run(probe, load, value)
      for (const k of ['server', 'socket', 'worker'] as const) {
        const p = parts[k]
        if (p) p.count = Math.min(MAX_COUNT, Math.max(1, Math.ceil(probe.busy(k) - 1e-9)) + (drill.includes(k) ? 1 : 0))
      }
      const design = wire(parts, value)
      if (judge(study, stage, design).passed) found.push(design)
    }
  }
  return found
}

// Parts and choices that no solution of a stage can do without.
const expected: [string, Study<never>, { needs: Kind[]; choice?: string[] }[]][] = [
  ['URL shortener', shortener as unknown as Study<never>, [
    { needs: ['server', 'db'] },
    { needs: ['server', 'db', 'balancer', 'cache'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'queue', 'worker'], choice: ['302'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'queue', 'worker'], choice: ['302'] },
  ]],
  ['chat app', chat as unknown as Study<never>, [
    { needs: ['socket', 'db'] },
    { needs: ['socket', 'db', 'balancer', 'bus'], choice: ['conversation'] },
    { needs: ['socket', 'db', 'balancer', 'bus', 'queue', 'worker'], choice: ['conversation'] },
    { needs: ['socket', 'db', 'balancer', 'bus', 'queue', 'worker'], choice: ['conversation'] },
  ]],
  ['news feed', feed as unknown as Study<never>, [
    { needs: ['server', 'db'] },
    { needs: ['server', 'db', 'cdn', 'storage'] },
    { needs: ['server', 'db', 'cdn', 'storage', 'balancer', 'cache', 'queue', 'worker'], choice: ['push', 'mixed'] },
    { needs: ['server', 'db', 'cdn', 'storage', 'balancer', 'cache', 'queue', 'worker'], choice: ['mixed'] },
  ]],
  ['video streaming', video as unknown as Study<never>, [
    { needs: ['server', 'db', 'storage'] },
    { needs: ['server', 'db', 'storage', 'queue', 'worker'] },
    { needs: ['server', 'db', 'storage', 'queue', 'worker', 'cdn', 'balancer'] },
    { needs: ['server', 'db', 'storage', 'queue', 'worker', 'cdn', 'balancer'], choice: ['adaptive'] },
  ]],
  ['ride sharing', rides as unknown as Study<never>, [
    { needs: ['server', 'db'] },
    { needs: ['server', 'db', 'balancer', 'cache'], choice: ['squares'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'socket', 'bus'], choice: ['squares'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'socket', 'bus'], choice: ['squares'] },
  ]],
  ['ticket sales', tickets as unknown as Study<never>, [
    { needs: ['server', 'db'] },
    { needs: ['server', 'db', 'balancer', 'cache'], choice: ['atomic'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'queue', 'worker'], choice: ['atomic'] },
    { needs: ['server', 'db', 'balancer', 'cache', 'queue', 'worker'], choice: ['atomic'] },
  ]],
  ['file sync', sync as unknown as Study<never>, [
    { needs: ['server', 'db', 'storage'] },
    { needs: ['server', 'db', 'storage'], choice: ['blocks'] },
    { needs: ['server', 'db', 'storage', 'balancer', 'socket', 'bus'], choice: ['blocks'] },
    { needs: ['server', 'db', 'storage', 'balancer', 'socket', 'bus'], choice: ['blocks'] },
  ]],
  ['search suggestions', suggestions as unknown as Study<never>, [
    { needs: ['server', 'db'] },
    { needs: ['server', 'db', 'cdn', 'balancer'], choice: ['lists'] },
    { needs: ['server', 'db', 'cdn', 'balancer', 'queue', 'worker'], choice: ['lists'] },
    { needs: ['server', 'db', 'cdn', 'balancer', 'queue', 'worker', 'cache'], choice: ['lists'] },
  ]],
]

describe.each(expected)('%s', (_, study, stages) => {
  it('has four stages, and an empty board solves none', () => {
    expect(study.stages).toHaveLength(4)
    for (let i = 0; i < 4; i++) expect(judge(study, i, emptyDesign(study)).passed).toBe(false)
  })
  it.each([0, 1, 2, 3])('stage %i can be solved only with the parts it teaches', (stage) => {
    const solutions = solve(study, stage)
    expect(solutions.length).toBeGreaterThan(0)
    const always = kinds.filter((k) => solutions.every((s) => s.parts[k]))
    const choices = [...new Set(solutions.map((s) => s.choice))]
    const cheapest = Math.min(...solutions.map(costOf))
    expect(new Set(always)).toEqual(new Set(stages[stage].needs))
    if (stages[stage].choice) expect(new Set(choices)).toEqual(new Set(stages[stage].choice))
    // Some room for a design that is good but not perfect.
    expect(study.stages[stage].budget - cheapest).toBeGreaterThanOrEqual(50)
  })
  it('makes the solution of one stage fail the next', () => {
    for (let stage = 0; stage < 3; stage++) {
      const cheapest = solve(study, stage).reduce((a, b) => (costOf(b) < costOf(a) ? b : a))
      expect(judge(study, stage + 1, cheapest).passed).toBe(false)
    }
  })
})

describe('design board', () => {
  const small = wire({ server: { count: 1, followers: 0 }, db: { count: 1, followers: 0 } }, '302')
  const text = (d: Design, stage = 0) => judge(shortener, stage, d).checks.filter((c) => !c.ok).map((c) => c.detail).join(' ')
  it('explains what is missing', () => {
    expect(judge(shortener, 0, small).passed).toBe(true)
    expect(text({ ...small, links: [] })).toContain('Users cannot reach the web servers')
    expect(text({ ...small, links: [['users', 'server']] })).toContain('not connected to a database')
    // A link counts in either direction.
    expect(judge(shortener, 0, { ...small, links: [['server', 'users'], ['db', 'server']] }).passed).toBe(true)
  })
  it('uses only one server without a load balancer', () => {
    expect(text(wire({ server: { count: 12, followers: 0 }, db: { count: 1, followers: 0 }, cache: { count: 1, followers: 0 } }, '302'), 1)).toContain('only the first one')
  })
  it('does not accept a database that is open to users', () => {
    expect(text({ ...small, links: [...small.links, ['users', 'db']] })).toContain('Disconnect the users from: database')
  })
  it('counts followers in the price', () => {
    expect(costOf(wire({ db: { count: 2, followers: 1 } }, ''))).toBe(1200)
  })
})
