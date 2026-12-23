import type { Mission } from './mission'

export type WaitFor = 'none' | 'one' | 'all'
export interface Copy { name: string; posts: number; alive: boolean }
export interface Cluster {
  copies: Copy[]
  leader: number
  waitFor: WaitFor
  /** While slow, followers receive a post only when the leader waits for them. */
  slow: boolean
  /** Posts that users were told are saved. */
  confirmed: number
  /** Posts written since the last change of leader. */
  recent: number
}

export type ReplicationEvent =
  | { type: 'write'; ok: boolean; ms: number }
  | { type: 'read'; copy: number; leader: boolean; seen: number; stale: boolean; othersBehind: boolean }
  | { type: 'promote'; name: string; lost: number; slow: boolean; recent: number }
  | { type: 'crash'; name: string }

export const createCluster = (): Cluster => ({
  copies: ['Server A', 'Server B', 'Server C'].map((name) => ({ name, posts: 3, alive: true })),
  leader: 0, waitFor: 'none', slow: false, confirmed: 3, recent: 0,
})

export const followersOf = (c: Cluster) => c.copies.map((_, i) => i).filter((i) => i !== c.leader)
const setCopies = (c: Cluster, change: (copy: Copy, i: number) => Copy): Cluster => ({ ...c, copies: c.copies.map(change) })

/** Followers that can be reached copy everything the leader has. */
const catchUp = (c: Cluster): Cluster => {
  const leader = c.copies[c.leader]
  return c.slow || !leader.alive ? c : setCopies(c, (copy) => (copy.alive ? { ...copy, posts: leader.posts } : copy))
}

export const setSlow = (c: Cluster, slow: boolean) => catchUp({ ...c, slow })

export function write(c: Cluster): { cluster: Cluster; event: ReplicationEvent } {
  const leader = c.copies[c.leader]
  const reachable = followersOf(c).filter((i) => c.copies[i].alive)
  const needed = { none: 0, one: 1, all: 2 }[c.waitFor]
  // The write is refused up front when too few followers are there to confirm it.
  if (!leader.alive || reachable.length < needed) return { cluster: c, event: { type: 'write', ok: false, ms: 0 } }
  const posts = leader.posts + 1
  // Waiting for one means the follower that answers first, which is the most complete one.
  const waited = [...reachable].sort((a, b) => c.copies[b].posts - c.copies[a].posts).slice(0, needed)
  const cluster = catchUp(setCopies({ ...c, confirmed: posts, recent: c.recent + 1 }, (copy, i) => (i === c.leader || waited.includes(i) ? { ...copy, posts } : copy)))
  const wait = needed === 0 ? 0 : c.slow ? (needed === 1 ? 800 : 1500) : needed === 1 ? 20 : 35
  return { cluster, event: { type: 'write', ok: true, ms: 5 + wait } }
}

export function read(c: Cluster, copy: number): ReplicationEvent {
  const seen = c.copies[copy].posts
  return { type: 'read', copy, leader: copy === c.leader, seen, stale: seen < c.confirmed, othersBehind: followersOf(c).some((i) => c.copies[i].posts < c.confirmed) }
}

export const crash = (c: Cluster, copy: number): Cluster => setCopies(c, (x, i) => (i === copy ? { ...x, alive: false } : x))
/** A repaired server returns as a follower and copies the leader. Posts only it had are dropped. */
export function repair(c: Cluster, copy: number): Cluster {
  const posts = copy === c.leader ? c.copies[copy].posts : Math.min(c.copies[copy].posts, c.copies[c.leader].posts)
  return catchUp(setCopies(c, (x, i) => (i === copy ? { ...x, alive: true, posts } : x)))
}

/** The follower with the most posts takes over. Whatever it never received is lost. */
export function promote(c: Cluster): { cluster: Cluster; event: ReplicationEvent } | null {
  const candidates = followersOf(c).filter((i) => c.copies[i].alive)
  if (c.copies[c.leader].alive || candidates.length === 0) return null
  const leader = candidates.reduce((best, i) => (c.copies[i].posts > c.copies[best].posts ? i : best))
  const { posts, name } = c.copies[leader]
  return {
    cluster: catchUp({ ...c, leader, confirmed: posts, recent: 0 }),
    event: { type: 'promote', name, lost: c.confirmed - posts, slow: c.slow, recent: c.recent },
  }
}

export const replicationMissions: Mission<ReplicationEvent>[] = [
  {
    title: 'Read an old copy',
    task: 'Slow down the network, publish a post, then read from a follower.',
    learned: 'The post was saved, but the follower has not received it yet. This delay is called replication lag.',
    done: (e) => e.type === 'read' && e.stale,
  },
  {
    title: 'See your own post',
    task: 'Keep the followers behind. Which server shows an author their new post right away?',
    learned: 'The leader always has the latest data. Many sites read a user’s own recent changes from it and everything else from followers.',
    done: (e) => e.type === 'read' && e.leader && e.othersBehind,
  },
  {
    title: 'Lose a saved post',
    task: 'With the followers still behind, crash the leader and promote a follower.',
    learned: 'The author was told that the post was saved, but it existed only on the server that failed.',
    done: (e) => e.type === 'promote' && e.lost > 0,
  },
  {
    title: 'Survive the same crash',
    task: 'On the slow network, publish a post, crash the leader and promote a follower without losing anything.',
    learned: 'Waiting for at least one follower keeps every confirmed post. The author pays with a slower save.',
    done: (e) => e.type === 'promote' && e.lost === 0 && e.slow && e.recent > 0,
  },
]
