import type { Mission } from './mission'

export type ShardKey = 'date' | 'country' | 'hash'
export type LookupId = 'user' | 'country' | 'today'
interface User { id: number; country: string; month: number; requests: number }

export const START_SHARDS = 4
export const MAX_SHARDS = 5
export const CAPACITY = 500 // requests a second for one shard
export const TRAFFIC = 1200

const COUNT = 10_000
const MONTHS = 12
const countries: [string, number][] = [['India', 0.45], ['USA', 0.2], ['Brazil', 0.15], ['Norway', 0.1], ['Kenya', 0.1]]

/** Spreads neighbouring numbers far apart. */
export function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  return (n ^ (n >>> 16)) >>> 0
}

export const users: User[] = (() => {
  const list = Array.from({ length: COUNT }, (_, id): User => {
    let pick = hash(id + 777_777) / 2 ** 32
    const country = countries.find(([, share]) => (pick -= share) < 0)?.[0] ?? 'Kenya'
    const month = Math.floor((id / COUNT) * MONTHS) // ids are handed out in order
    // New users are the most active ones.
    return { id, country, month, requests: 0.6 ** (MONTHS - 1 - month) }
  })
  const total = list.reduce((sum, u) => sum + u.requests, 0)
  return list.map((u) => ({ ...u, requests: (u.requests / total) * TRAFFIC }))
})()

/** Which shard a user lives on. */
export function shardOf(user: User, key: ShardKey, shards: number): number {
  switch (key) {
    // A fifth shard takes over the newest months of the last one.
    case 'date': return shards > 4 && user.month >= 10 ? 4 : Math.floor(user.month / 3)
    // Norway and Kenya share a shard until there are five.
    case 'country': return Math.min(countries.findIndex(([name]) => name === user.country), shards - 1)
    case 'hash': return hash(user.id) % shards
  }
}

export interface ShardLoad { users: number; requests: number }
export function loads(key: ShardKey, shards: number): ShardLoad[] {
  const result = Array.from({ length: shards }, () => ({ users: 0, requests: 0 }))
  for (const u of users) {
    const shard = result[shardOf(u, key, shards)]
    shard.users++
    shard.requests += u.requests
  }
  return result
}

/** Share of users whose data must move when the number of shards changes. */
export const moved = (key: ShardKey, from: number, to: number) => users.filter((u) => shardOf(u, key, from) !== shardOf(u, key, to)).length / COUNT

export const lookups: { id: LookupId; name: string; key: ShardKey }[] = [
  { id: 'user', name: 'Open the profile of user 4711', key: 'hash' },
  { id: 'country', name: 'List all users in Brazil', key: 'country' },
  { id: 'today', name: 'List today’s new users', key: 'date' },
]
/** The shards that have to be asked. Without the shard key in the question, that is all of them. */
export function ask(lookup: LookupId, key: ShardKey, shards: number): number[] {
  if (lookups.find((l) => l.id === lookup)!.key !== key) return Array.from({ length: shards }, (_, i) => i)
  const match = users.find((u) => (lookup === 'user' ? u.id === 4711 : lookup === 'country' ? u.country === 'Brazil' : u.month === MONTHS - 1))!
  return [shardOf(match, key, shards)]
}

export type ShardingEvent =
  | { type: 'split'; key: ShardKey; loads: ShardLoad[] }
  | { type: 'ask'; key: ShardKey; asked: number; shards: number }
  | { type: 'grow'; key: ShardKey; moved: number }

export const shardingMissions: Mission<ShardingEvent>[] = [
  {
    title: 'Create a hot shard',
    task: 'Split the users by sign-up date. What happens to the shard with the newest users?',
    learned: 'Every shard holds as many users, but new users are the most active. One shard does most of the work while the others wait.',
    done: (e) => e.type === 'split' && e.key === 'date' && e.loads.some((l) => l.requests > CAPACITY),
  },
  {
    title: 'Spread the load',
    task: 'Choose a shard key that keeps every shard below its limit.',
    learned: 'A hash turns neighbouring IDs into unrelated numbers, so busy users end up on different shards.',
    done: (e) => e.type === 'split' && e.loads.every((l) => l.requests < CAPACITY),
  },
  {
    title: 'Ask every shard',
    task: 'Stay with the hashed ID and run a query that has to visit all the shards.',
    learned: 'The hash says nothing about country or date. The slowest shard decides how long such a query takes.',
    done: (e) => e.type === 'ask' && e.key === 'hash' && e.asked === e.shards,
  },
  {
    title: 'Grow by one',
    task: 'Still with the hashed ID, add a fifth shard. How much data has to move?',
    learned: 'The remainder changes for most IDs when you divide by 5 instead of 4. Consistent hashing, covered later, avoids this.',
    done: (e) => e.type === 'grow' && e.key === 'hash' && e.moved > 0.5,
  },
]
