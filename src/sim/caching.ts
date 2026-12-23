import type { Mission } from './mission'

export interface CacheConfig {
  traffic: number // requests per second
  size: number // products the cache can hold
  ttl: number // seconds
  deleteOnUpdate: boolean
}
interface Entry { version: number; expires: number }
interface Sample { hits: number; misses: number; failed: number }

export interface CacheState {
  time: number
  seed: number
  /** Least recently used first. Product 0 is the most popular. */
  cache: Map<number, Entry>
  /** Version of product 0 in the database. */
  version: number
  /** Version of product 0 that a user saw last. */
  served: number
  samples: Sample[]
  update: { time: number; deleted: boolean; stale: number } | null
  flush: { had: number; failed: number } | null
}

export const TICK = 0.1
export const PRODUCTS = 500
export const DB_CAPACITY = 200 // reads per second
const WINDOW = 30
const HIT_MS = 2
const MISS_MS = 50

export const defaultCacheConfig: CacheConfig = { traffic: 500, size: 0, ttl: 60, deleteOnUpdate: false }
export const createCacheSim = (): CacheState => ({
  time: 0, seed: 7, cache: new Map(), version: 1, served: 1, samples: [], update: null, flush: null,
})

// Few products get most of the visits: product n is asked for 1/n as often as the first.
const cumulative: number[] = []
for (let i = 0, sum = 0; i < PRODUCTS; i++) cumulative.push((sum += 1 / (i + 1)))
const total = cumulative[PRODUCTS - 1]

function pick(random: number) {
  let low = 0
  let high = PRODUCTS - 1
  while (low < high) {
    const middle = (low + high) >> 1
    if (cumulative[middle] < random * total) low = middle + 1
    else high = middle
  }
  return low
}

/** Advance by one tick. Pure: the input state is not modified. */
export function stepCache(state: CacheState, config: CacheConfig): CacheState {
  const time = state.time + TICK
  const cache = new Map(state.cache)
  while (cache.size > config.size) cache.delete(cache.keys().next().value!)
  const sample: Sample = { hits: 0, misses: 0, failed: 0 }
  let { seed, served } = state
  let stale = 0

  for (let i = 0; i < Math.round(config.traffic * TICK); i++) {
    // mulberry32
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const id = pick(((t ^ (t >>> 14)) >>> 0) / 4294967296)

    const entry = cache.get(id)
    if (entry && entry.expires > time) {
      sample.hits++
      cache.delete(id)
      cache.set(id, entry) // now the most recently used
      if (id === 0) {
        served = entry.version
        if (entry.version !== state.version) stale++
      }
    } else if (sample.misses < DB_CAPACITY * TICK) {
      sample.misses++
      if (id === 0) served = state.version
      if (config.size > 0) {
        cache.delete(id)
        if (cache.size >= config.size) cache.delete(cache.keys().next().value!)
        cache.set(id, { version: id === 0 ? state.version : 1, expires: time + config.ttl })
      }
    } else {
      sample.failed++
    }
  }

  return {
    ...state, time, seed, served, cache,
    samples: [...state.samples, sample].slice(-WINDOW),
    update: state.update && { ...state.update, stale: state.update.stale + stale },
    flush: state.flush && { ...state.flush, failed: state.flush.failed + sample.failed },
  }
}

export function changePrice(state: CacheState, deleteCopy: boolean): CacheState {
  const cache = new Map(state.cache)
  if (deleteCopy) cache.delete(0)
  return { ...state, cache, version: state.version + 1, update: { time: state.time, deleted: deleteCopy, stale: 0 } }
}

export const emptyCache = (state: CacheState): CacheState =>
  ({ ...state, cache: new Map(), flush: { had: state.cache.size, failed: 0 } })

export function cacheMetrics(state: CacheState) {
  const sum = (key: keyof Sample) => state.samples.reduce((n, s) => n + s[key], 0)
  const [hits, misses, failed] = [sum('hits'), sum('misses'), sum('failed')]
  const all = hits + misses + failed
  const seconds = state.samples.length * TICK
  return {
    hitRate: all ? hits / all : 0,
    missRate: all ? misses / all : 0,
    errorRate: all ? failed / all : 0,
    dbLoad: seconds ? (misses + failed) / seconds : 0, // reads asked for, including refused ones
    latency: hits + misses ? (hits * HIT_MS + misses * MISS_MS) / (hits + misses) : null,
    settled: state.samples.length === WINDOW,
  }
}

export const cachingMissions: Mission<{ config: CacheConfig; state: CacheState }>[] = [
  {
    title: 'Rescue the database',
    task: 'The database can handle 200 reads a second but gets 500. Raise the cache size until fewer than 1% of requests fail.',
    learned: 'A few popular products get most of the visits, so a cache for a small part of the shop takes most of the load.',
    done: ({ config, state }) => {
      const m = cacheMetrics(state)
      return config.traffic >= 500 && m.settled && m.errorRate < 0.01
    },
  },
  {
    title: 'Show an outdated price',
    task: 'Change the price of product 1 and compare the database with what users see.',
    learned: 'The cache does not know that the database changed. Users can see the old price until the TTL runs out.',
    done: ({ state }) => state.update !== null && !state.update.deleted && state.update.stale > 0,
  },
  {
    title: 'Keep the price right',
    task: 'Make price changes delete the cached copy, then change the price again. Nobody may see the old one for 2 seconds.',
    learned: 'Deleting the copy when data changes is called invalidation. The next read fetches the new value.',
    done: ({ config, state }) =>
      config.size > 0 && state.update !== null && state.update.deleted && state.update.stale === 0 && state.time - state.update.time >= 2,
  },
  {
    title: 'Lose the cache',
    task: 'Raise traffic to 800 or more and let the cache fill to at least 150 products. Then empty it and watch the failures.',
    learned: 'An empty cache sends everything to the database at once. If the database cannot cope with that, the cache is no longer optional.',
    done: ({ config, state }) => config.traffic >= 800 && state.flush !== null && state.flush.had >= 150 && state.flush.failed >= 50,
  },
]
