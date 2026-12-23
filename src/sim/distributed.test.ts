import { describe, expect, it } from 'vitest'
import { breakerOpen, createFailureSim, defaultFailureConfig, failureMetrics, failureMissions, POOL, stepFailure, type FailureConfig } from './failure'
import { defaultServiceConfig, loadPage, serviceMissions } from './microservices'
import { crashWorker, createQueueSim, defaultQueueConfig, queueMetrics, queueMissions, stepQueue, type QueueConfig } from './queue'
import { createLimitSim, defaultLimitConfig, limitMetrics, limitMissions, openGallery, stepLimit, type LimitConfig } from './rateLimit'
import { assign, compare, defaultRingConfig, EVEN, KEYS, ringMissions, shares, unevenness, type RingConfig } from './ring'

const repeat = <S, C>(step: (s: S, c: C) => S, state: S, config: C, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * 10); i++) state = step(state, config)
  return state
}

describe('message queue', () => {
  const run = (c: Partial<QueueConfig>, seconds: number, s = createQueueSim()) => repeat(stepQueue, s, { ...defaultQueueConfig, ...c }, seconds)
  const done = (i: number, c: Partial<QueueConfig>, state = createQueueSim()) => queueMissions[i].done({ config: { ...defaultQueueConfig, ...c }, state })
  it('loses only what a worker cannot handle', () => {
    expect(run({ orders: 10 }, 20)).toMatchObject({ lost: 0, waiting: 0 })
    const s = run({ orders: 30 }, 10)
    expect(s.lost).toBe(200)
    expect(s.done).toBe(100)
    expect(done(0, { orders: 30 }, s)).toBe(true)
  })
  it('keeps every order in the queue and catches up with more workers', () => {
    const rush = run({ queue: true, orders: 30 }, 5)
    expect(rush).toMatchObject({ lost: 0, waiting: 100, done: 50 })
    expect(done(1, { queue: true, orders: 30 }, rush)).toBe(true)
    // Three workers only keep pace. A fourth empties the queue.
    expect(run({ queue: true, orders: 30, workers: 3 }, 20, rush).waiting).toBe(100)
    const calm = run({ queue: true, orders: 30, workers: 4 }, 11, rush)
    expect(calm.waiting).toBe(0)
    expect(done(2, { queue: true, orders: 30, workers: 4 }, calm)).toBe(true)
    expect(calm.done + calm.waiting + calm.lost).toBe(150 + 330)
  })
  it('does not lose waiting orders when the queue is switched off', () => {
    const s = run({ queue: true, orders: 30 }, 5)
    const after = run({ orders: 0 }, 5, s)
    expect(after).toMatchObject({ lost: 0, waiting: 50 })
  })
  it('delivers an order again after a crash', () => {
    const c = { ...defaultQueueConfig, queue: true, workers: 2 }
    const once = crashWorker(createQueueSim(), c)
    expect(once.chargedTwice).toBe(1)
    expect(queueMetrics(once, c).capacity).toBe(10)
    expect(done(3, c, once)).toBe(false)
    const safe = crashWorker(once, { ...c, skipFinished: true })
    expect(safe).toMatchObject({ chargedTwice: 1, skipped: 1 })
    expect(done(3, c, safe)).toBe(true)
    expect(crashWorker(safe, c)).toBe(safe)
    expect(queueMetrics(run(c, 4, safe), c).capacity).toBe(20)
  })
})

describe('microservices', () => {
  const services = { ...defaultServiceConfig, design: 'services' as const }
  it('fails as a whole when it is one program', () => {
    expect(loadPage(defaultServiceConfig, 'product')).toMatchObject({ ok: true, ms: 160 })
    const r = loadPage({ ...defaultServiceConfig, down: ['tips'] }, 'product')
    expect(serviceMissions[0].done(r)).toBe(true)
    expect(loadPage({ ...defaultServiceConfig, down: ['tips'] }, 'checkout').ok).toBe(false)
  })
  it('leaves out optional parts, but not required ones', () => {
    expect(serviceMissions[1].done(loadPage({ ...services, down: ['tips'] }, 'product'))).toBe(true)
    expect(loadPage({ ...services, down: ['products'] }, 'product')).toMatchObject({ ok: false, culprit: 'products' })
    expect(loadPage({ ...services, down: ['tips', 'reviews'] }, 'checkout').ok).toBe(true)
  })
  it('is slower one by one and faster at the same time', () => {
    expect(loadPage(services, 'product').ms).toBe(190)
    expect(loadPage({ ...services, parallel: true }, 'product').ms).toBe(90)
    expect(serviceMissions[2].done(loadPage(services, 'product'))).toBe(false)
    expect(serviceMissions[2].done(loadPage({ ...services, parallel: true }, 'product'))).toBe(true)
    // Leaving parts out does not count as a complete page.
    expect(serviceMissions[2].done(loadPage({ ...services, down: ['tips'] }, 'product'))).toBe(false)
  })
  it('sells without email only through the queue', () => {
    expect(loadPage({ ...services, down: ['email'] }, 'checkout')).toMatchObject({ ok: false, culprit: 'email' })
    const r = loadPage({ ...services, down: ['email'], emailQueue: true }, 'checkout')
    expect(r).toMatchObject({ ok: true, ms: 145 })
    expect(serviceMissions[3].done(r)).toBe(true)
    expect(loadPage({ ...services, down: ['payment'], emailQueue: true }, 'checkout').ok).toBe(false)
  })
})

describe('consistent hashing', () => {
  const all = [1, 2, 3, 4, 5, 6]
  const ring = (servers: number[], points = 1): RingConfig => ({ method: 'ring', servers, points })
  it('gives every key to one existing server', () => {
    for (const c of [defaultRingConfig, ring([1, 2]), ring(all, 100)]) {
      expect(shares(c).reduce((n, s) => n + s.keys, 0)).toBe(KEYS)
      expect(assign(c).every((o) => c.servers.includes(o))).toBe(true)
    }
  })
  it('moves most keys with modulo', () => {
    for (let n = 2; n < 6; n++) {
      const r = compare('add', { ...defaultRingConfig, servers: all.slice(0, n) }, { ...defaultRingConfig, servers: all.slice(0, n + 1) })
      expect(ringMissions[0].done(r)).toBe(true)
    }
  })
  it('moves keys on the ring only to the new server', () => {
    for (const points of [1, 10, 100]) for (let n = 3; n < 6; n++) {
      const [before, after] = [ring(all.slice(0, n), points), ring(all.slice(0, n + 1), points)]
      const r = compare('add', before, after)
      expect(r.receivers).toBe(1)
      expect(ringMissions[1].done(r)).toBe(true)
      const [a, b] = [assign(before), assign(after)]
      for (const key of r.keys) expect(b[key]).toBe(n + 1)
      expect(a.filter((o, k) => o === b[k]).length).toBe(KEYS - r.keys.size)
    }
  })
  it('hands a lost server to one neighbour, or to everyone with many points', () => {
    for (const lost of all.slice(0, 5)) {
      const rest = [1, 2, 3, 4, 5].filter((s) => s !== lost)
      expect(ringMissions[2].done(compare('remove', ring([1, 2, 3, 4, 5]), ring(rest)))).toBe(true)
      expect(compare('remove', ring([1, 2, 3, 4, 5], 100), ring(rest, 100)).receivers).toBe(4)
    }
  })
  it('is even only with many points', () => {
    for (let n = 4; n <= 6; n++) {
      const levels = [1, 10, 100].map((p) => unevenness(ring(all.slice(0, n), p)))
      expect(levels[0]).toBeGreaterThan(EVEN)
      expect(levels[2]).toBeLessThanOrEqual(EVEN)
    }
  })
})

describe('rate limiting', () => {
  const run = (c: Partial<LimitConfig>, seconds: number, s = createLimitSim()) => repeat(stepLimit, s, { ...defaultLimitConfig, ...c }, seconds)
  const done = (i: number, c: Partial<LimitConfig>, state = run(c, 5)) => limitMissions[i].done({ config: { ...defaultLimitConfig, ...c }, state })
  it('serves everyone while there is room', () => {
    expect(limitMetrics(run({}, 5)).userFail).toBe(0)
    expect(limitMetrics(run({ bot: 40 }, 5)).userFail).toBeCloseTo(0, 5)
  })
  it('hurts users without a limit and with a shared one', () => {
    expect(limitMetrics(run({ bot: 200 }, 5)).userFail).toBeCloseTo(1 - 100 / 260, 3)
    expect(limitMetrics(run({ bot: 200, scope: 'shared' }, 5)).server).toBeCloseTo(100, 3)
    expect([done(0, { bot: 200 }), done(1, { bot: 200, scope: 'shared' })]).toEqual([true, true])
  })
  it('protects users with a limit for each client, unless it is too strict', () => {
    expect(done(2, { bot: 300, scope: 'client' })).toBe(true)
    expect(limitMetrics(run({ bot: 300, scope: 'client' }, 5)).botRate).toBeCloseTo(5, 3)
    expect(done(2, { bot: 300, scope: 'client', refill: 2 })).toBe(false)
  })
  it('needs a large bucket for the gallery, not a high rate', () => {
    const attempt = (c: Partial<LimitConfig>) => {
      const config = { bot: 200, scope: 'client' as const, ...c }
      return done(3, config, openGallery(run(config, 6), { ...defaultLimitConfig, ...config }))
    }
    expect(attempt({})).toBe(false)
    expect(attempt({ refill: 20, bucket: 20 })).toBe(false)
    expect(attempt({ bucket: 15 })).toBe(true)
    const c = { ...defaultLimitConfig, bot: 200, scope: 'client' as const, bucket: 20 }
    const twice = openGallery(openGallery(run(c, 6), c), c)
    expect(twice.gallery?.accepted).toBe(5)
  })
})

describe('handling failure', () => {
  const run = (c: Partial<FailureConfig>, seconds: number, s = createFailureSim()) => repeat(stepFailure, s, { ...defaultFailureConfig, ...c }, seconds)
  const done = (i: number, c: Partial<FailureConfig>, seconds = 8) => failureMissions[i].done({ config: { ...defaultFailureConfig, ...c }, state: run(c, seconds), since: seconds })
  const hanging = { payment: 'hanging' as const }
  it('is fine while payment is healthy', () => {
    expect(failureMetrics(run({}, 5))).toMatchObject({ browseOk: 1, payOk: 1 })
  })
  it('fills up while waiting, and never exceeds its places', () => {
    const s = run(hanging, 8)
    expect(failureMetrics(s).busy).toBeCloseTo(POOL, 3)
    expect(failureMetrics(s).browseOk).toBeLessThan(0.1)
    expect(done(0, hanging)).toBe(true)
  })
  it('recovers with a short timeout, but not together with many retries', () => {
    expect(done(1, { ...hanging, timeout: 1 })).toBe(true)
    expect(done(1, { ...hanging, timeout: 1, retries: 3 })).toBe(false)
    expect(done(1, { ...hanging, timeout: 5 })).toBe(false)
  })
  it('gets unreliable calls through with two retries', () => {
    expect(failureMetrics(run({ payment: 'unreliable' }, 5)).payOk).toBeCloseTo(0.7, 5)
    expect(done(2, { payment: 'unreliable', retries: 1 })).toBe(false)
    expect(done(2, { payment: 'unreliable', retries: 2 })).toBe(true)
    expect(breakerOpen(run({ payment: 'unreliable', breaker: true }, 8), { ...defaultFailureConfig, breaker: true })).toBe(false)
  })
  it('opens the breaker, and closes it once payment is back', () => {
    const c = { ...hanging, timeout: 1, retries: 2, breaker: true }
    const s = run(c, 5)
    expect(breakerOpen(s, { ...defaultFailureConfig, ...c })).toBe(true)
    expect(done(3, c, 5)).toBe(true)
    // Still failing after the pause, so it opens again.
    expect(breakerOpen(run(c, 5, s), { ...defaultFailureConfig, ...c })).toBe(true)
    const healed = run({ ...c, payment: 'healthy' }, 10, s)
    expect(failureMetrics(healed).payOk).toBeCloseTo(1, 5)
  })
})
