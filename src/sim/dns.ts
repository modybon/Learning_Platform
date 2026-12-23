import type { Mission } from './mission'

export type Place = 'browser' | 'resolver' | 'root' | 'tld' | 'authority'
interface CacheEntry { ip: string; expires: number }

export interface DnsState {
  time: number // seconds
  ttl: number // seconds
  moves: number
  browser: CacheEntry | null
  resolver: CacheEntry | null
}

export interface Lookup {
  ip: string
  source: 'browser' | 'resolver' | 'authority'
  hops: [Place, Place][]
  ms: number
  stale: boolean
  moved: boolean
}

export const createDns = (): DnsState => ({ time: 0, ttl: 300, moves: 0, browser: null, resolver: null })
export const currentIp = (s: DnsState) => `203.0.113.${10 + s.moves}`
export const secondsLeft = (entry: CacheEntry | null, time: number) => (entry ? Math.max(0, entry.expires - time) : 0)

const ASK: [Place, Place][] = [['browser', 'resolver']]
const REPLY: [Place, Place][] = [['resolver', 'browser']]
const FULL: [Place, Place][] = [
  ['resolver', 'root'], ['root', 'resolver'],
  ['resolver', 'tld'], ['tld', 'resolver'],
  ['resolver', 'authority'], ['authority', 'resolver'],
]

export function lookup(state: DnsState): { state: DnsState; result: Lookup } {
  const live = currentIp(state)
  const result = (ip: string, source: Lookup['source'], hops: Lookup['hops'], ms: number): Lookup =>
    ({ ip, source, hops, ms, stale: ip !== live, moved: state.moves > 0 })

  if (state.browser && state.browser.expires > state.time) {
    return { state, result: result(state.browser.ip, 'browser', [], 0) }
  }
  if (state.resolver && state.resolver.expires > state.time) {
    // The browser may only keep the answer for the time the resolver has left.
    return { state: { ...state, browser: state.resolver }, result: result(state.resolver.ip, 'resolver', [...ASK, ...REPLY], 10) }
  }
  const entry = { ip: live, expires: state.time + state.ttl }
  return {
    state: { ...state, browser: entry, resolver: entry },
    result: result(live, 'authority', [...ASK, ...FULL, ...REPLY], 110),
  }
}

export const dnsMissions: Mission<Lookup>[] = [
  {
    title: 'Look up an address',
    task: 'Press Look up and follow the question from server to server.',
    learned: 'The resolver asks the root, then the .com servers, then the site’s own name server.',
    done: (r) => r.source === 'authority',
  },
  {
    title: 'Use the cache',
    task: 'Look up the same name again and compare the time.',
    learned: 'The browser remembered the answer, so it did not have to ask anyone.',
    done: (r) => r.source === 'browser',
  },
  {
    title: 'Get an outdated answer',
    task: 'Move the site to a new server, then look it up while the old answer is still cached.',
    learned: 'Caches do not know that the record changed. Some users keep going to the old server.',
    done: (r) => r.stale,
  },
  {
    title: 'Reach the new server',
    task: 'Wait until the cached answers expire, then look up the name again.',
    learned: 'A change reaches everyone only after the TTL runs out. That is why teams lower it before a move.',
    done: (r) => r.source === 'authority' && r.moved,
  },
]
