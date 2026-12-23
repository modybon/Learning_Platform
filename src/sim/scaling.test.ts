import { describe, expect, it } from 'vitest'
import { cacheMetrics, cachingMissions, changePrice, createCacheSim, defaultCacheConfig, emptyCache, stepCache, type CacheConfig } from './caching'
import { cdnMissions, cities, createCdn, GOAL_MS, loadEverywhere, placeOf, roundTrip, toggleEdge } from './cdn'

const run = (config: CacheConfig, seconds: number, state = createCacheSim()) => {
  for (let i = 0; i < seconds * 10; i++) state = stepCache(state, config)
  return state
}
const done = (i: number, config: CacheConfig, state = createCacheSim()) => cachingMissions[i].done({ config, state })

describe('caching', () => {
  const cached = { ...defaultCacheConfig, size: 160 }
  it('overloads the database without a cache', () => {
    const m = cacheMetrics(run(defaultCacheConfig, 5))
    expect(m.hitRate).toBe(0)
    expect(m.errorRate).toBeCloseTo(0.6, 2)
    expect(done(0, defaultCacheConfig, run(defaultCacheConfig, 5))).toBe(false)
  })
  it('needs a reasonable cache size for the first mission', () => {
    const passing = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200].filter((size) => {
      const config = { ...defaultCacheConfig, size }
      return done(0, config, run(config, 15))
    })
    expect(passing).toContain(200)
    expect(passing).toContain(160)
    expect(passing).not.toContain(40)
  })
  it('hits more often with a larger cache, and never exceeds its size', () => {
    const rate = (size: number) => cacheMetrics(run({ ...defaultCacheConfig, traffic: 200, size }, 20)).hitRate
    expect(rate(40)).toBeLessThan(rate(100))
    expect(rate(100)).toBeLessThan(rate(200))
    expect(run({ ...cached, size: 60 }, 10).cache.size).toBe(60)
  })
  it('serves the old price until it is deleted or expires', () => {
    const before = run(cached, 10)
    const stale = run(cached, 2, changePrice(before, false))
    expect(stale.served).toBe(1)
    expect([done(1, cached, stale), done(2, cached, stale)]).toEqual([true, false])
    expect(run(cached, 61, stale).served).toBe(2)
    const fresh = run(cached, 3, changePrice(before, true))
    expect(fresh.served).toBe(2)
    expect([done(1, cached, fresh), done(2, cached, fresh)]).toEqual([false, true])
  })
  it('floods the database when the cache is emptied', () => {
    const busy = { ...defaultCacheConfig, traffic: 800, size: 200 }
    const full = run(busy, 20)
    expect(cacheMetrics(full).errorRate).toBeLessThan(0.01)
    expect(done(3, busy, full)).toBe(false)
    const after = run(busy, 2, emptyCache(full))
    expect(cacheMetrics(after).errorRate).toBeGreaterThan(0.03)
    expect(done(3, busy, after)).toBe(true)
  })
})

describe('CDN', () => {
  const withEdges = (ids: string[]) => ids.reduce(toggleEdge, createCdn())
  it('has believable round trips', () => {
    const trip = (a: string, b: string) => roundTrip(placeOf(a), placeOf(b))
    expect(trip('origin', 'new-york')).toBeLessThan(15)
    expect(trip('origin', 'london')).toBeGreaterThan(70)
    expect(trip('origin', 'london')).toBeLessThan(110)
    expect(trip('origin', 'sydney')).toBeGreaterThan(200)
  })
  it('can reach the goal with three edges, but not easily', () => {
    const ids = cities.map((c) => c.id)
    const solves = (edges: string[]) => loadEverywhere(loadEverywhere(withEdges(edges)).state).result.worst < GOAL_MS
    const pairs = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]))
    const triples = pairs.flatMap(([a, b]) => ids.slice(ids.indexOf(b) + 1).map((c) => [a, b, c]))
    const good = triples.filter(solves)
    expect(good.length).toBeGreaterThan(1)
    expect(good.length).toBeLessThan(triples.length / 5)
  })
  it('walks through the missions', () => {
    const [a, b, c, d] = cdnMissions
    expect(a.done(loadEverywhere(createCdn()).result)).toBe(true)
    const first = loadEverywhere(withEdges(['sao-paulo', 'lagos', 'singapore']))
    expect(b.done(first.result)).toBe(false)
    const second = loadEverywhere(first.state)
    expect(b.done(second.result)).toBe(true)
    expect(c.done(second.result)).toBe(false)
    const replaced = { ...second.state, version: 2 }
    expect(loadEverywhere(replaced).result.stale).toBeGreaterThan(0)
    expect(c.done(loadEverywhere(replaced).result)).toBe(false)
    expect(c.done(loadEverywhere({ ...replaced, copies: {} }).result)).toBe(true)
    const account = loadEverywhere({ ...second.state, content: 'account' })
    expect(d.done(account.result)).toBe(true)
    expect(account.result.cities.some((r) => r.source === 'edge')).toBe(false)
  })
  it('never makes a personal page slower than without edges', () => {
    const direct = loadEverywhere({ ...createCdn(), content: 'account' }).result.cities
    for (const edges of [['lagos'], ['sao-paulo', 'lagos', 'singapore'], ['cairo', 'tokyo', 'sydney']]) {
      const routed = loadEverywhere({ ...withEdges(edges), content: 'account' }).result.cities
      routed.forEach((r, i) => expect(r.ms).toBeLessThanOrEqual(direct[i].ms))
      expect(routed.some((r, i) => r.ms < direct[i].ms)).toBe(true)
    }
  })
  it('limits the number of edges and forgets removed ones', () => {
    expect(withEdges(['lagos', 'cairo', 'tokyo', 'london']).edges).toHaveLength(3)
    const filled = loadEverywhere(withEdges(['lagos'])).state
    expect(toggleEdge(filled, 'lagos')).toMatchObject({ edges: [], copies: {} })
  })
})
