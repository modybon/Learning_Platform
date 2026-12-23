import { describe, expect, it } from 'vitest'
import { capMissions, createTickets, cut, leftAt, reconnect, request, TICKETS, totalSold } from './cap'
import { createShop, dataModelMissions, postersLeft, runAction, type Action, type Model, type Shop } from './dataModel'
import { indexingMissions, plan, ROWS, writesPerInsert, type IndexId } from './indexing'
import { crash, createCluster, promote, read, repair, replicationMissions, setSlow, write, type Cluster } from './replication'
import { ask, CAPACITY, loads, moved, shardingMissions, TRAFFIC, users, type ShardKey } from './sharding'

describe('tables and documents', () => {
  const go = (shop: Shop, model: Model, action: Action, crash = false, transaction = false) => runAction(shop, { model, action, crash, transaction })
  it('reads three rows or one document', () => {
    expect(go(createShop(), 'tables', 'open').outcome.touched).toHaveLength(3)
    expect(go(createShop(), 'documents', 'open').outcome.touched).toHaveLength(1)
  })
  it('changes an email in one row or in every order', () => {
    expect(go(createShop(), 'tables', 'email').outcome.touched).toEqual(['customers:1'])
    const { shop, outcome } = go(createShop(), 'documents', 'email')
    expect(outcome.touched).toEqual(['orders:1', 'orders:3'])
    expect(outcome.contradiction).toBe(false)
    expect(shop.documents.orders[1].customer.name).toBe('Omar')
  })
  it('can only contradict itself in documents, and a full update repairs it', () => {
    expect(go(createShop(), 'tables', 'email', true).outcome).toMatchObject({ crashed: false, contradiction: false })
    const broken = go(createShop(), 'documents', 'email', true)
    expect(broken.outcome.contradiction).toBe(true)
    expect(dataModelMissions[2].done(broken.outcome)).toBe(true)
    expect(go(broken.shop, 'documents', 'email').outcome.contradiction).toBe(false)
    expect(go(createShop(), 'documents', 'email', true, true).outcome.contradiction).toBe(false)
  })
  it.each(['tables', 'documents'] as const)('loses stock in a crash unless there is a transaction: %s', (model) => {
    expect(go(createShop(), model, 'order').outcome.missing).toBe(0)
    expect(go(createShop(), model, 'order', true).outcome.missing).toBe(1)
    const safe = go(createShop(), model, 'order', true, true)
    expect(safe.shop).toEqual(createShop())
    expect(dataModelMissions[3].done(safe.outcome)).toBe(true)
    let shop = createShop()
    while (postersLeft(shop, model) > 0) shop = go(shop, model, 'order').shop
    expect(new Set(shop[model].orders.map((o) => o.id)).size).toBe(7)
  })
})

describe('indexing', () => {
  it('scans without a useful index', () => {
    expect(plan('email', [])).toMatchObject({ index: null, rows: ROWS })
    expect(plan('email', ['country', 'date'])).toMatchObject({ index: null })
    // An index that starts with country cannot find a date.
    expect(plan('today', ['country-date'])).toMatchObject({ index: null })
  })
  it('picks the fastest index', () => {
    expect(plan('norway', ['country']).rows).toBe(20_000)
    expect(plan('norway', ['country', 'date'])).toMatchObject({ index: 'date', rows: 1000 })
    expect(plan('norway', ['country', 'date', 'country-date'])).toMatchObject({ index: 'country-date', rows: 20 })
  })
  it('has exactly one solution for the last mission', () => {
    const all: IndexId[] = ['email', 'country', 'country-date', 'date']
    const sets = Array.from({ length: 16 }, (_, n) => all.filter((_, i) => n & (1 << i)))
    const good = sets.filter((available) => indexingMissions[3].done({ type: 'insert', available }))
    expect(good).toEqual([['email', 'country-date', 'date']])
    expect(writesPerInsert(good[0])).toBe(4)
  })
})

describe('replication', () => {
  const posted = (c: Cluster) => write(c).cluster
  const slow = () => setSlow(createCluster(), true)
  it('keeps followers up to date on a fast network', () => {
    const c = posted(createCluster())
    expect(c.copies.map((x) => x.posts)).toEqual([4, 4, 4])
    expect(replicationMissions[0].done(read(c, 1))).toBe(false)
  })
  it('lags on a slow network, and catches up afterwards', () => {
    const c = posted(slow())
    expect(read(c, 1)).toMatchObject({ stale: true })
    expect(replicationMissions[1].done(read(c, 0))).toBe(true)
    expect(setSlow(c, false).copies.map((x) => x.posts)).toEqual([4, 4, 4])
  })
  it('loses confirmed posts only if nobody else had them', () => {
    const lost = promote(crash(posted(slow()), 0))!
    expect(lost.event).toMatchObject({ lost: 1 })
    expect(replicationMissions[2].done(lost.event)).toBe(true)
    for (const waitFor of ['one', 'all'] as const) {
      const c = posted(posted({ ...slow(), waitFor }))
      const saved = promote(crash(c, 0))!
      expect(saved.event).toMatchObject({ lost: 0 })
      expect(replicationMissions[3].done(saved.event)).toBe(true)
      expect(saved.cluster.confirmed).toBe(5)
    }
    // Promoting without having written anything proves nothing.
    expect(replicationMissions[3].done(promote(crash(slow(), 0))!.event)).toBe(false)
  })
  it('refuses writes without a leader or enough followers', () => {
    expect(write(crash(createCluster(), 0)).event).toMatchObject({ ok: false })
    expect(write(crash({ ...createCluster(), waitFor: 'all' }, 2)).event).toMatchObject({ ok: false })
    expect(write(crash({ ...createCluster(), waitFor: 'one' }, 2)).event).toMatchObject({ ok: true })
    expect(promote(createCluster())).toBeNull()
  })
  it('brings the old leader back as a follower without its lost posts', () => {
    const after = promote(crash(posted(slow()), 0))!.cluster
    expect(repair(after, 0).copies.map((x) => x.posts)).toEqual([3, 3, 3])
    expect(repair(after, 0).leader).toBe(1)
  })
})

describe('sharding', () => {
  const max = (key: ShardKey, n = 4) => Math.max(...loads(key, n).map((l) => l.requests))
  it('accounts for every user and request', () => {
    for (const key of ['date', 'country', 'hash'] as const) for (const n of [4, 5]) {
      const l = loads(key, n)
      expect(l.reduce((s, x) => s + x.users, 0)).toBe(users.length)
      expect(l.reduce((s, x) => s + x.requests, 0)).toBeCloseTo(TRAFFIC, 5)
      expect(l.every((x) => x.users > 0)).toBe(true)
    }
  })
  it('overloads one date shard, and stays below the limit with a hash', () => {
    expect(max('date')).toBeGreaterThan(CAPACITY)
    expect(max('date', 5)).toBeGreaterThan(CAPACITY)
    expect(max('hash')).toBeLessThan(CAPACITY * 0.7)
    expect(Math.abs(loads('date', 4)[0].users - 2500)).toBeLessThan(5)
  })
  it('asks one shard only when the shard key is known', () => {
    expect(ask('user', 'hash', 4)).toHaveLength(1)
    expect(ask('country', 'hash', 4)).toHaveLength(4)
    expect(ask('country', 'country', 4)).toEqual([2])
    expect(ask('today', 'date', 4)).toEqual([3])
    expect(ask('user', 'date', 5)).toHaveLength(5)
  })
  it('moves most rows with a remainder, and few with ranges', () => {
    expect(moved('hash', 4, 5)).toBeCloseTo(0.8, 1)
    expect(moved('date', 4, 5)).toBeLessThan(0.2)
    expect(moved('country', 4, 5)).toBeLessThan(0.15)
    expect(shardingMissions[3].done({ type: 'grow', key: 'hash', moved: moved('hash', 4, 5) })).toBe(true)
  })
  it('overloads the shard of a large country, so only the hash solves the second mission', () => {
    for (const n of [4, 5]) expect(max('country', n)).toBeGreaterThan(CAPACITY)
  })
})

describe('CAP', () => {
  const buy = (s: ReturnType<typeof createTickets>, side: 'europe' | 'america') => request(s, 'buy', side)
  it('agrees while connected and never oversells', () => {
    let s = buy(createTickets(), 'europe').state
    const seen = request(s, 'check', 'america').event
    expect(seen).toMatchObject({ left: 2, stale: false })
    expect(capMissions[0].done(seen)).toBe(true)
    for (let i = 0; i < 5; i++) s = buy(s, i % 2 ? 'europe' : 'america').state
    expect(totalSold(s)).toBe(TICKETS)
  })
  it('consistent: the minority refuses and the majority carries on', () => {
    const s = cut(createTickets())
    expect(capMissions[1].done(buy(s, 'america').event)).toBe(true)
    expect(buy(s, 'america').state).toEqual(s)
    let e = buy(s, 'europe').state
    for (let i = 0; i < 5; i++) e = buy(e, 'europe').state
    expect(reconnect(e).event.oversold).toBe(0)
    expect(leftAt(reconnect(e).state, 'america')).toBe(0)
  })
  it('available: answers may be outdated and tickets oversold', () => {
    let s = buy(cut({ ...createTickets(), policy: 'available' }), 'europe').state
    const seen = request(s, 'check', 'america').event
    expect(seen).toMatchObject({ left: 3, stale: true })
    expect(capMissions[2].done(seen)).toBe(true)
    for (let i = 0; i < 3; i++) s = buy(s, 'america').state
    expect(buy(s, 'america').event.soldOut).toBe(true)
    const end = reconnect(s)
    expect(end.event.oversold).toBe(1)
    expect(capMissions[3].done(end.event)).toBe(true)
  })
})
