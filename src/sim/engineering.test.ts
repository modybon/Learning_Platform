import { describe, expect, it } from 'vitest'
import { checkLines } from './codeReading'
import {
  branch, canMerge, ciMissions, edit, gitMissions, headOf, jobs, merge, needsBuild, noPipeline, push, release, releaseMissions, revert,
  reviewTasks, rollouts, startRepo, switchTo, type Pipeline, type Release, type Rollout,
} from './delivery'
import {
  agileMissions, bigPlan, CAPACITY, costOf, debtMissions, estimationMissions, followPlan, history, kept, likelySum, needs, open,
  questions, requirementsMissions, simulate, sizeOf, sprint, startProduct, stories, valueOf, wishes, type Product, type Week,
} from './planning'
import {
  allReal, caught, doublesMissions, duration, findings, integrationMissions, journeys, links, mutants, parts, price, romanCode, romanTests,
  runTen, startTdd, tdd, tddMissions, unitMissions, type Broken, type Double, type Setup, type Suite, type TddAction,
} from './testing'

const subsets = <T>(items: T[]) => Array.from({ length: 2 ** items.length }, (_, n) => items.filter((_, i) => (n >> i) & 1))

describe('unit tests', () => {
  it('has six versions that are wrong for some age, and not for 30', () => {
    for (const m of mutants) expect(Array.from({ length: 101 }, (_, i) => i - 5).some((a) => m.price(a) !== price(a))).toBe(true)
    expect(caught([30])).toBe(0)
    expect(caught([3, 10, 30, 80])).toBe(2)
  })
  it('needs exactly four tests to catch all', () => {
    const ages = Array.from({ length: 80 }, (_, i) => i - 5)
    expect(unitMissions[3].done([6, 17, 65, -1])).toBe(true)
    for (const a of ages) for (const b of ages) for (const c of [6, 17, 65, -1, 5, 18]) if (caught([a, b, c]) === 6) throw new Error(`${a} ${b} ${c}`)
  })
})

describe('integration tests', () => {
  const all: Suite[] = [...parts.map((p) => p.id), ...links.map((l) => l.id), ...journeys.map((j) => j.id)]
  it('has exactly one fast and exact combination', () => {
    const good = subsets(all).filter(integrationMissions[3].done)
    expect(good).toHaveLength(1)
    expect(good[0]).not.toContain('return')
    expect(duration(good[0])).toBe(440)
  })
  it('finds four faults with each kind alone', () => {
    const count = (on: Suite[]) => findings(on).filter((f) => f !== 'missed').length
    expect(count(parts.map((p) => p.id))).toBe(4)
    expect(count(['buy', 'return'])).toBe(4)
  })
})

describe('test doubles', () => {
  const kinds: Double[] = ['real', 'stub', 'mock']
  const setups = kinds.flatMap((bank) => kinds.flatMap((mailer) => (['real', 'stub'] as Double[]).flatMap((clock) => (['real', 'stub'] as Double[]).map((prices): Setup => ({ clock, bank, mailer, prices })))))
  const solve = (i: number, broken: Broken) => setups.filter((setup) => doublesMissions[i].done({ setup, broken, run: runTen(setup, broken) }))
  it('fails for reasons outside the code when everything is real', () => {
    const run = runTen(allReal, 'nothing')
    expect(run.passed.filter(Boolean)).toHaveLength(4)
    expect(run.charged).toBeGreaterThan(0)
  })
  it('needs a mock for the mail and the real calculator for the price', () => {
    expect(solve(1, 'nothing').length).toBeGreaterThan(0)
    expect(new Set(solve(2, 'mail').map((s) => s.mailer))).toEqual(new Set(['mock']))
    expect(new Set(solve(3, 'price').map((s) => s.prices))).toEqual(new Set(['real']))
  })
})

describe('test-driven development', () => {
  it.each([[false], [true]])('shows code that passes exactly the tests it claims (clean: %s)', (clean) => {
    for (let passing = clean ? 4 : 0; passing <= 5; passing++) {
      const roman = new Function('n', romanCode({ passing, clean })) as (n: number) => string
      romanTests.forEach(([n, text], i) => expect(roman(n) === text).toBe(i < passing))
    }
  })
  it('can be played through', () => {
    const play = (...actions: TddAction[]) => actions.reduce(tdd, startTdd)
    expect(tddMissions[0].done(play('test'))).toBe(true)
    const three = Array.from({ length: 3 }, () => ['test', 'code'] as TddAction[]).flat()
    expect(tddMissions[1].done(play(...three))).toBe(true)
    expect(tddMissions[1].done(play('test', 'test', 'code', 'code', 'test', 'code'))).toBe(false)
    expect(tddMissions[2].done(play(...three, 'test', 'code', 'clean'))).toBe(true)
    expect(tddMissions[3].done(play(...three, 'test', 'code', 'clean', 'test', 'code'))).toBe(true)
    expect(play('test', 'clean').mess).toBe(true)
    expect(play('test', 'clean', 'code').passing).toBe(0)
  })
})

describe('version control', () => {
  it('undoes with a new commit', () => {
    const r = revert(edit(startRepo, 'price', '$0'))
    expect(gitMissions[0].done(r)).toBe(true)
    expect(r.commits).toHaveLength(3)
  })
  it('merges different lines and asks about the same line', () => {
    const two = edit(edit(branch(startRepo), 'title', 'Running shoes'), 'button', 'Order now')
    expect(gitMissions[1].done(two)).toBe(true)
    const merged = merge(edit(switchTo(two, 'main'), 'price', '$45'))
    expect(gitMissions[2].done(merged)).toBe(true)
    expect(headOf(merged).page).toEqual({ title: 'Running shoes', price: '$45', button: 'Order now' })
    const clash = merge(edit(switchTo(edit(branch(merged), 'title', 'Shoes'), 'main'), 'title', 'Summer shoes'))
    expect(clash.conflict).toEqual(['title'])
    expect(canMerge(clash)).toBe(false)
    expect(edit(clash, 'price', '$50')).toBe(clash)
    expect(headOf(merge(clash, 'main')).page.title).toBe('Summer shoes')
    expect(headOf(merge(clash, 'work')).page.title).toBe('Shoes')
    expect(gitMissions[3].done(merge(clash, 'work'))).toBe(true)
  })
  it('does not call it two changes if only the branch moved', () => {
    expect(gitMissions[2].done(merge(edit(branch(startRepo), 'title', 'Running shoes')))).toBe(false)
  })
})

describe('code review', () => {
  it.each(reviewTasks)('$title accepts exactly the right lines', (task) => {
    const code = task.code.split('\n')
    const noted = Object.keys(task.notes).map(Number)
    for (const n of [...task.answer, ...noted]) expect(code[n - 1].trim()).not.toBe('')
    for (const n of noted) expect(task.answer).not.toContain(n)
    expect(checkLines(task, task.answer).right).toBe(true)
  })
})

describe('continuous integration', () => {
  const all: Pipeline[] = []
  const fill = (p: Pipeline, i: number) => {
    if (i === jobs.length) { if (!needsBuild(p).length) all.push(p); return }
    for (let s = 0; s <= 5; s++) fill({ ...p, [jobs[i].id]: s }, i + 1)
  }
  fill(noPipeline, 0)
  it('can reach 15 minutes with all checks, and not less', () => {
    const complete = all.map((p) => push(p, 10)).filter((e) => e.broken === 0)
    expect(Math.min(...complete.map((e) => e.minutes))).toBe(15)
    expect(push({ types: 1, unit: 2, build: 3, integration: 4, browser: 5 }, 10).minutes).toBe(23)
    expect(ciMissions[0].done(push(noPipeline, 10))).toBe(true)
    expect(ciMissions[3].done(push({ types: 1, unit: 1, build: 1, integration: 2, browser: 2 }, 1))).toBe(true)
  })
})

describe('safe releases', () => {
  const all = ([2, 3, 4] as const).flatMap((version) => (Object.keys(rollouts) as Rollout[]).flatMap((rollout) => [true, false].flatMap((watch) => [true, false].map((ready): Release => ({ version, rollout, watch, ready })))))
  const solve = (i: number) => all.filter((r) => releaseMissions[i].done({ ...r, outcome: release(r) }))
  it('gives the numbers that the texts mention', () => {
    expect(release({ version: 2, rollout: 'all', watch: false, ready: false })).toMatchObject({ failed: 6000, minutes: 30 })
    expect(release({ version: 2, rollout: 'all', watch: false, ready: true }).failed).toBe(2200)
    expect(release({ version: 2, rollout: 'small', watch: true, ready: true })).toMatchObject({ failed: 22, stoppedAt: 1 })
    expect(release({ version: 3, rollout: 'small', watch: true, ready: true })).toMatchObject({ failed: 100, stoppedAt: 50 })
    expect(release({ version: 4, rollout: 'small', watch: true, ready: true })).toMatchObject({ failed: 0, stoppedAt: null })
  })
  it('needs a small start and monitoring for the canary', () => {
    expect(solve(2).every((r) => r.rollout === 'small' && r.watch)).toBe(true)
    for (let i = 0; i < 4; i++) expect(solve(i).length).toBeGreaterThan(0)
    expect(solve(3).every((r) => r.watch && r.ready)).toBe(true)
  })
})

describe('requirements', () => {
  it('fits the needs exactly into the budget and the questions', () => {
    const must = needs.filter((n) => n.must).map((n) => n.id)
    expect(costOf(must)).toBe(12)
    expect(subsets(needs.map((n) => n.id)).filter((built) => requirementsMissions[3].done({ kind: 'build', asked: [], built }))).toHaveLength(1)
    const good = questions.flatMap((q, i) => (q.reveals && must.includes(q.reveals) ? [i] : []))
    expect(good).toHaveLength(4)
    expect(requirementsMissions[1].done({ kind: 'ask', asked: good })).toBe(true)
    expect(requirementsMissions[1].done({ kind: 'ask', asked: good.slice(1) })).toBe(false)
    for (const w of wishes) w.notes.forEach((n, i) => expect(n === '').toBe(i === w.answer))
  })
})

describe('estimation', () => {
  const all = [true, true, true, true, true]
  const promises = Array.from({ length: 41 }, (_, i) => i + 10)
  const solve = (i: number, on: boolean[], spike: boolean) => {
    const runs = simulate(on, spike)
    return promises.filter((promise) => estimationMissions[i].done({ on, spike, promise, kept: kept(runs, promise) }))
  }
  it('makes the likely sum a bad promise', () => {
    expect(likelySum(all, false)).toBe(19)
    expect(kept(simulate(all, false), 19)).toBeLessThan(0.1)
  })
  it('has a solution for each mission, and the last needs a smaller scope', () => {
    const p = solve(1, all, false)
    expect(p.length).toBeGreaterThan(0)
    expect(solve(2, all, true).length).toBeGreaterThan(0)
    expect(solve(3, all, true)).toHaveLength(0)
    const scopes = subsets([1, 3, 4]).map((off) => all.map((_, i) => !off.includes(i)))
    expect(scopes.filter((on) => solve(3, on, true).length).length).toBeGreaterThan(0)
  })
})

describe('agile', () => {
  const picks = (p: Product) => subsets(open(p)).filter((s) => s.length && s.reduce((n, id) => n + sizeOf(id), 0) <= CAPACITY)
  it('plans by guess, and gets 22', () => {
    expect(valueOf(followPlan())).toBe(22)
    expect(bigPlan.flat().every((id) => stories[id].guess >= 5)).toBe(true)
  })
  it('gets less done when overloaded', () => {
    const p = sprint(startProduct, [6, 7, 8])
    expect(p.sprints[0]).toMatchObject({ overloaded: true, finished: [6] })
    expect(agileMissions[1].done(p)).toBe(true)
  })
  it('can reach the goals by listening, without knowing the values before', () => {
    // Sprint 1 and 2: small pieces from all areas. Then the best known value for the size.
    const start = [[6, 8], [7, 5]].reduce(sprint, startProduct)
    const ends = picks(start).map((s) => sprint(start, s)).flatMap((q) => picks(q).map((s) => sprint(q, s)))
    expect(ends.some((p) => agileMissions[2].done(p))).toBe(true)
    expect(ends.some((p) => agileMissions[3].done(p))).toBe(true)
  })
})

describe('technical debt', () => {
  const end = (w: Week[]) => history(w).at(-1)!
  const times = (n: number, w: Week): Week[] => Array.from({ length: n }, () => w)
  it('gives the numbers that the texts mention', () => {
    expect(end(times(12, 'quick')).features).toBeCloseTo(36)
    expect(end(times(12, 'clean')).features).toBeCloseTo(48)
    expect(history(times(6, 'quick'))[6].features).toBeGreaterThan(24)
  })
  it('meets the date only by shortcuts, and can pay back', () => {
    expect(debtMissions[2].done(times(3, 'quick'))).toBe(true)
    expect(debtMissions[2].done(['quick', 'quick', 'clean'])).toBe(false)
    expect(debtMissions[3].done([...times(3, 'quick'), ...times(2, 'repay'), ...times(7, 'clean')])).toBe(true)
    expect(debtMissions[3].done([...times(3, 'quick'), ...times(9, 'clean')])).toBe(false)
  })
})
