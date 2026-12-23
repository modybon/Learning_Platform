import type { Mission } from './mission'
import { hash } from './sharding'

export type Method = 'modulo' | 'ring'
export const KEYS = 3000
export const MIN_SERVERS = 2
export const MAX_SERVERS = 6
export const pointChoices = [1, 10, 100]
export const EVEN = 1.25 // the busiest server may have this many times the average

export interface RingConfig { method: Method; servers: number[]; points: number }
export const defaultRingConfig: RingConfig = { method: 'modulo', servers: [1, 2, 3, 4], points: 1 }

/** Places on the circle, from 0 to 1. */
export const keyPlace = (key: number) => hash(key + 500_009) / 2 ** 32
export const serverPlaces = (server: number, points: number) => Array.from({ length: points }, (_, i) => hash(server * 7919 + i * 104_729 + 674) / 2 ** 32)

export interface RingPoint { place: number; server: number }
export const ringOf = (c: RingConfig): RingPoint[] =>
  c.servers.flatMap((server) => serverPlaces(server, c.points).map((place) => ({ place, server }))).sort((a, b) => a.place - b.place)

/** The owner of every key. */
export function assign(c: RingConfig): number[] {
  if (c.method === 'modulo') return Array.from({ length: KEYS }, (_, key) => c.servers[hash(key + 500_009) % c.servers.length])
  const ring = ringOf(c)
  return Array.from({ length: KEYS }, (_, key) => {
    const place = keyPlace(key)
    // The first server clockwise, starting over after the last one.
    let [low, high] = [0, ring.length]
    while (low < high) {
      const middle = (low + high) >> 1
      if (ring[middle].place < place) low = middle + 1
      else high = middle
    }
    return ring[low % ring.length].server
  })
}

export function shares(c: RingConfig): { server: number; keys: number }[] {
  const owners = assign(c)
  return c.servers.map((server) => ({ server, keys: owners.filter((o) => o === server).length }))
}
/** How many times the average the busiest server holds. */
export const unevenness = (c: RingConfig) => (Math.max(...shares(c).map((s) => s.keys)) * c.servers.length) / KEYS

export interface RingChange { type: 'add' | 'remove' | 'setup'; config: RingConfig; moved: number; receivers: number }
export function compare(type: 'add' | 'remove', before: RingConfig, after: RingConfig): RingChange & { keys: Set<number> } {
  const [a, b] = [assign(before), assign(after)]
  const keys = new Set(a.flatMap((owner, key) => (owner !== b[key] ? [key] : [])))
  return { type, config: after, moved: keys.size / KEYS, receivers: new Set([...keys].map((key) => b[key])).size, keys }
}

export const ringMissions: Mission<RingChange>[] = [
  {
    title: 'Move almost everything',
    task: 'With “hash modulo servers”, add a server. How many keys have to move?',
    learned: 'The divisor changed, so nearly every remainder changed too. If these are caches, most of them just became useless.',
    done: (e) => e.type === 'add' && e.config.method === 'modulo' && e.moved > 0.5,
  },
  {
    title: 'Move only a few',
    task: 'Switch to the ring and add a server again. If all six are in use, remove one first.',
    learned: 'The new server takes over only the stretch that leads up to it. All other keys stay where they are.',
    done: (e) => e.type === 'add' && e.config.method === 'ring' && e.moved < 0.35,
  },
  {
    title: 'Overload the neighbour',
    task: 'Keep one point per server and remove a server from the ring. Who gets its keys?',
    learned: 'All of them went to the next server on the ring. If it cannot take the extra load, it fails as well.',
    done: (e) => e.type === 'remove' && e.config.method === 'ring' && e.config.points === 1 && e.receivers === 1,
  },
  {
    title: 'Share evenly',
    task: `Get at least four servers onto the ring with nobody holding more than ${EVEN} times the average.`,
    learned: 'With many points for each server, long and short stretches balance out. A lost server’s keys are also spread over all the others.',
    done: (e) => e.config.method === 'ring' && e.config.servers.length >= 4 && unevenness(e.config) <= EVEN,
  },
]
