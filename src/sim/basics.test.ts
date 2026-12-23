import { describe, expect, it } from 'vitest'
import { clientServerMissions, respond, type Outcome } from './clientServer'
import { createDns, currentIp, dnsMissions, lookup } from './dns'
import { createStore, handle, httpMissions, type ApiRequest, type Exchange, type Method } from './http'
import { defaultLatency, latencyMissions, measureLatency } from './latency'

describe('client and server', () => {
  it('separates an error reply from no reply', () => {
    expect(respond('/home', true).status).toBe(200)
    expect(respond('/missing', true).status).toBe(404)
    expect(respond('/missing', false).status).toBeNull()
  })
  it('has missions that each accept only their own outcome', () => {
    const outcome = (o: Partial<Outcome>): Outcome => ({ client: 'Laptop', resource: '/home', status: 200, text: '', together: 1, ...o })
    const solved = [outcome({}), outcome({ resource: '/missing', status: 404 }), outcome({ status: null }), outcome({ resource: '/photo', together: 3 })]
    solved.forEach((o, i) => expect(clientServerMissions.map((m) => m.done(o))).toEqual([0, 1, 2, 3].map((n) => n === i)))
  })
})

describe('DNS', () => {
  it('walks through every mission in order', () => {
    const first = lookup(createDns())
    expect(first.result).toMatchObject({ source: 'authority', stale: false, ip: '203.0.113.10' })
    expect(first.result.hops).toHaveLength(8)
    expect(dnsMissions[0].done(first.result)).toBe(true)

    const second = lookup(first.state)
    expect(second.result).toMatchObject({ source: 'browser', ms: 0, hops: [] })
    expect(dnsMissions[1].done(second.result)).toBe(true)

    const moved = { ...second.state, moves: 1 }
    const stale = lookup(moved)
    expect(stale.result).toMatchObject({ stale: true, ip: '203.0.113.10' })
    expect(dnsMissions[2].done(stale.result)).toBe(true)
    expect(dnsMissions[3].done(stale.result)).toBe(false)

    expect(lookup({ ...moved, time: 299 }).result.stale).toBe(true)
    const fresh = lookup({ ...moved, time: 300 })
    expect(fresh.result.ip).toBe(currentIp(moved))
    expect(dnsMissions[3].done(fresh.result)).toBe(true)
  })
  it('gives a cleared browser only the time the resolver has left', () => {
    const { state } = lookup(createDns())
    const again = lookup({ ...state, time: 200, browser: null })
    expect(again.result.source).toBe('resolver')
    expect(again.state.browser?.expires).toBe(300)
  })
})

describe('HTTP API', () => {
  const send = (method: Method, path: string, title = '', store = createStore()) => handle(store, { method, path, title })
  it('returns the right status codes', () => {
    const status = (method: Method, path: string, title = '') => send(method, path, title).response.status
    expect(status('GET', '/books')).toBe(200)
    expect(status('GET', '/books/2')).toBe(200)
    expect(status('GET', '/books/99')).toBe(404)
    expect(status('POST', '/books', 'Ulysses')).toBe(201)
    expect(status('POST', '/books', '   ')).toBe(400)
    expect(status('POST', '/books/1', 'x')).toBe(405)
    expect(status('PUT', '/books/1', 'x')).toBe(200)
    expect(status('PUT', '/books/1')).toBe(400)
    expect(status('DELETE', '/books/1')).toBe(204)
    expect(status('DELETE', '/books')).toBe(405)
  })
  it('repeats PUT and DELETE safely, but not POST', () => {
    const twice = (m: Method, p: string, t = '') => [send(m, p, t).store, send(m, p, t, send(m, p, t).store).store]
    for (const args of [['PUT', '/books/1', 'New'], ['DELETE', '/books/1']] as [Method, string, string?][]) {
      const [once, again] = twice(...args)
      expect(again).toEqual(once)
    }
    const [once, again] = twice('POST', '/books', 'New')
    expect(again.books.length).toBe(once.books.length + 1)
  })
  it('has missions that can be completed', () => {
    let store = createStore()
    let previous: Exchange | undefined
    const go = (request: ApiRequest) => {
      const r = handle(store, request)
      store = r.store
      return (previous = { request, response: r.response, previous })
    }
    expect(httpMissions[0].done(go({ method: 'GET', path: '/books', title: '' }))).toBe(true)
    expect(httpMissions[1].done(go({ method: 'POST', path: '/books', title: 'A' }))).toBe(true)
    expect(httpMissions[2].done(go({ method: 'POST', path: '/books', title: '' }))).toBe(true)
    const del: ApiRequest = { method: 'DELETE', path: '/books/4', title: '' }
    expect(httpMissions[3].done(go(del))).toBe(false)
    expect(httpMissions[3].done(go(del))).toBe(true)
  })
})

describe('latency and throughput', () => {
  it('adds up the parts of a response', () => {
    const m = measureLatency(defaultLatency)
    expect(m.transfer).toBe(16)
    expect(Math.abs(m.median - 316)).toBeLessThan(2)
    expect(m.throughput).toBeCloseTo(40, 0)
  })
  it('raises throughput with workers without changing latency', () => {
    const more = measureLatency({ ...defaultLatency, workers: 8 })
    expect(more.throughput).toBeCloseTo(160, 0)
    expect(more.median).toBe(measureLatency(defaultLatency).median)
  })
  it('shows slow requests in p99 but barely in the median', () => {
    const base = measureLatency(defaultLatency)
    const slow = measureLatency({ ...defaultLatency, slowRequests: true })
    expect(slow.median - base.median).toBeLessThan(5)
    expect(slow.p99).toBeGreaterThan(2000)
  })
  it('has missions that need the right change', () => {
    const [a, b, c, d] = latencyMissions
    for (const m of latencyMissions) expect(m.done(defaultLatency)).toBe(false)
    const near = { ...defaultLatency, rtt: 5 }
    expect(a.done(near)).toBe(true)
    expect(b.done(near)).toBe(false)
    expect(b.done({ ...near, workers: 5 })).toBe(true)
    const big = { ...near, kb: 5000 }
    expect(c.done(big)).toBe(false)
    expect(c.done({ ...big, mbps: 200 })).toBe(true)
    expect(d.done({ ...near, slowRequests: true })).toBe(false)
    expect(d.done({ ...near, slowRequests: true, measure: 'p99' })).toBe(true)
  })
})
