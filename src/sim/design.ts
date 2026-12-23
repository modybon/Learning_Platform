import type { Mission } from './mission'

export type Kind = 'cdn' | 'balancer' | 'server' | 'socket' | 'cache' | 'db' | 'storage' | 'queue' | 'worker' | 'bus'
export type Place = Kind | 'users'

/** What a part costs each month, and how much one of it can do. Prices are made up. */
export const parts: Record<Kind, { name: string; price: number; about: string; many?: string }> = {
  cdn: { name: 'CDN', price: 200, about: 'Keeps copies of files close to users. What it does not have, it fetches from file storage or from the web servers.' },
  balancer: { name: 'Load balancer', price: 50, about: 'Spreads users over several servers and skips broken ones.' },
  server: { name: 'Web servers', price: 100, about: 'Run your code. One handles 1,000 requests a second.', many: 'server' },
  socket: { name: 'Chat servers', price: 100, about: 'Keep a connection open to each user. One holds 50,000 connections.', many: 'chat server' },
  cache: { name: 'Cache', price: 150, about: 'Very fast memory for things that are read often.' },
  db: { name: 'Database', price: 300, about: 'Each copy of a shard answers 3,000 reads a second. Each shard takes 1,000 writes a second.', many: 'shard' },
  storage: { name: 'File storage', price: 50, about: 'Holds images and videos. Delivers 5,000 files a second.' },
  queue: { name: 'Queue', price: 50, about: 'Holds work until a worker has time for it.' },
  worker: { name: 'Workers', price: 100, about: 'Do slow work in the background.', many: 'worker' },
  bus: { name: 'Message bus', price: 100, about: 'Passes each message on to all the chat servers that need it.' },
}
export const kinds = Object.keys(parts) as Kind[]
export const MAX_COUNT = 40
export const MAX_SHARDS = 8
export const MAX_FOLLOWERS = 2
const HIDDEN: Kind[] = ['cache', 'db', 'queue', 'worker', 'bus']

export interface Placed { count: number; followers: number; x?: number; y?: number }
export interface Design { parts: Partial<Record<Kind, Placed>>; links: [Place, Place][]; choice: string }
export const linked = (d: Design, a: Place, b: Place) => d.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
/** Changes to a design. Each returns a new one. */
export const withPart = (d: Design, kind: Kind, change: Partial<Placed> = {}): Design => ({ ...d, parts: { ...d.parts, [kind]: { count: 1, followers: 0, ...d.parts[kind], ...change } } })
export const withoutPart = (d: Design, kind: Kind): Design => {
  const { [kind]: _, ...rest } = d.parts
  return { ...d, parts: rest, links: d.links.filter((l) => !l.includes(kind)) }
}
export const withLink = (d: Design, a: Place, b: Place): Design => (linked(d, a, b) ? d : { ...d, links: [...d.links, [a, b]] })
export const toggledLink = (d: Design, a: Place, b: Place): Design => (linked(d, a, b) ? { ...d, links: d.links.filter((l) => !(l.includes(a) && l.includes(b))) } : withLink(d, a, b))
export const costOf = (d: Design) => kinds.reduce((sum, k) => {
  const p = d.parts[k]
  return p ? sum + parts[k].price * p.count * (k === 'db' ? 1 + p.followers : 1) : sum
}, 0)

const TRIP = 80 // ms from a user to the servers and back
const EDGE = 20 // ms from a user to a CDN location and back
const PER: Partial<Record<Kind, number>> = { server: 1000, socket: 50_000, storage: 5000 }
const MS: Record<Kind, number> = { cdn: 0, balancer: 1, server: 10, socket: 5, cache: 2, db: 10, storage: 40, queue: 3, worker: 0, bus: 5 }

export interface Flow { name: string; maxMs: number; background: boolean; ms: number; uses: { kind: Kind; ms: number }[]; broken?: string }
interface Need { text: string; ok: boolean; detail: string }

/** Follows the traffic through a design and adds up what every part has to do. */
export class Board {
  flows: Flow[] = []
  needs: Need[] = []
  private load: Partial<Record<Kind, number>> = {}
  private db = { reads: 0, writes: 0, hot: 0 }
  private direct = new Set<Kind>()

  constructor(readonly design: Design, private down: Kind[] = []) {}

  link = (a: Place, b: Place) => (a === 'users' || !!this.design.parts[a as Kind]) && (b === 'users' || !!this.design.parts[b as Kind]) && linked(this.design, a, b)

  flow(name: string, maxMs: number, background = false): Flow {
    const flow: Flow = { name, maxMs, background, ms: 0, uses: [] }
    this.flows.push(flow)
    return flow
  }
  need(text: string, ok: boolean, detail: string) { this.needs.push({ text, ok, detail }) }
  fail(flow: Flow, reason: string) { flow.broken ??= reason }

  use(flow: Flow, kind: Kind, amount: number, ms = MS[kind]) {
    this.load[kind] = (this.load[kind] ?? 0) + amount
    flow.uses.push({ kind, ms })
  }

  /** From the users to the web or chat servers. */
  enter(flow: Flow, kind: 'server' | 'socket', amount: number): boolean {
    if (this.link('users', 'balancer') && this.link('balancer', kind)) this.use(flow, 'balancer', amount)
    else if (this.link('users', kind)) this.direct.add(kind)
    else {
      this.fail(flow, `Users cannot reach the ${parts[kind].name.toLowerCase()}.`)
      return false
    }
    flow.ms += TRIP
    this.use(flow, kind, amount)
    return true
  }

  data(flow: Flow, from: Kind, { reads = 0, writes = 0, hot = 0, ms = MS.db }: { reads?: number; writes?: number; hot?: number; ms?: number }) {
    if (!this.link(from, 'db')) return this.fail(flow, `The ${parts[from].name.toLowerCase()} are not connected to a database.`)
    this.db.reads += reads
    this.db.writes += writes
    this.db.hot += hot
    flow.uses.push({ kind: 'db', ms })
  }

  /** Images and videos. `hit` is the share that a CDN can answer by itself. */
  files(flow: Flow, rate: number, hit: number) {
    if (!this.design.parts.storage) return this.fail(flow, 'There is no file storage. Images and videos are too large for a database.')
    if (this.link('users', 'cdn')) {
      const missed = rate * (1 - hit)
      flow.ms += EDGE
      this.use(flow, 'cdn', rate)
      const viaServer = !this.link('cdn', 'storage')
      if (viaServer && !((this.link('cdn', 'server') || (this.link('cdn', 'balancer') && this.link('balancer', 'server'))) && this.link('server', 'storage'))) {
        return this.fail(flow, 'The CDN has nowhere to fetch files from. Connect it to the file storage.')
      }
      if (viaServer) this.use(flow, 'server', missed, 0)
      flow.ms += (1 - hit) * TRIP
      return this.use(flow, 'storage', missed, (1 - hit) * MS.storage)
    }
    if (this.link('users', 'storage')) flow.ms += TRIP
    else if (!this.enter(flow, 'server', rate)) return
    else if (!this.link('server', 'storage')) return this.fail(flow, 'The web servers are not connected to the file storage.')
    this.use(flow, 'storage', rate)
  }

  /** Answers that are the same for many people. `hit` is the share that a CDN gives by itself. Returns how many requests reach the web servers. */
  cached(flow: Flow, rate: number, hit: number): number {
    if (!this.link('users', 'cdn')) return this.enter(flow, 'server', rate) ? rate : 0
    const spread = this.link('cdn', 'balancer') && this.link('balancer', 'server')
    if (!spread && !this.link('cdn', 'server')) {
      this.fail(flow, 'The CDN has nowhere to get the answers from. Connect it to the load balancer or the web servers.')
      return 0
    }
    if (!spread) this.direct.add('server')
    const missed = rate * (1 - hit)
    flow.ms += EDGE + (1 - hit) * TRIP
    this.use(flow, 'cdn', rate)
    if (spread) this.use(flow, 'balancer', missed)
    this.use(flow, 'server', missed, (1 - hit) * MS.server)
    return missed
  }

  /** Slow work. In a queue it runs in the background; otherwise the caller waits for it. */
  job(caller: Flow, from: Kind, work: { name: string; workers: number; waitMs: number; missing: string }): Flow | null {
    const job = this.flow(work.name, 0, true)
    if (this.link(from, 'queue') && this.link('queue', 'worker')) this.use(caller, 'queue', 1)
    else if (this.link(from, 'worker')) caller.ms += work.waitMs
    else {
      this.fail(job, work.missing)
      return null
    }
    this.use(job, 'worker', work.workers)
    return job
  }

  /** How busy a part is; above 1 it cannot keep up. */
  busy(kind: Kind): number {
    const placed = this.design.parts[kind]
    if (!placed) return 0
    const lost = this.down.includes(kind) ? 1 : 0
    if (kind === 'db') {
      const copies = 1 + placed.followers - lost
      if (copies <= 0) return Infinity
      // Followers repeat all writes, so those count for every copy.
      return Math.max(this.db.writes / placed.count, this.db.hot) / 1000 + this.db.reads / (placed.count * copies * 3000)
    }
    const load = this.load[kind] ?? 0
    const per = kind === 'worker' ? 1 : PER[kind]
    if (!per || load === 0) return 0
    // Without a load balancer, users only ever reach the first server.
    const count = (this.direct.has(kind) ? 1 : placed.count) - lost
    return count <= 0 ? Infinity : load / (count * per)
  }
  onlyFirst = (kind: Kind) => this.direct.has(kind) && (this.design.parts[kind]?.count ?? 0) > 1

  served = (flow: Flow) => (flow.broken ? 0 : [...new Set(flow.uses.map((u) => u.kind))].reduce((share, k) => share * Math.min(1, 1 / this.busy(k)), 1))
  /** Busy parts answer more slowly, because requests start to wait. */
  time = (flow: Flow) => flow.uses.reduce((sum, u) => sum + u.ms * (1 + 2 * Math.min(1, this.busy(u.kind)) ** 3), flow.ms)
}

export interface Stage<Load> {
  title: string
  task: string
  learned: string
  facts: string[]
  load: Load
  budget: number
  /** Parts of which one fails during the test. */
  drill?: Kind[]
}
export interface Study<Load> {
  id: string
  palette: Kind[]
  choice: { label: string; options: { value: string; label: string }[] }
  stages: Stage<Load>[]
  run: (board: Board, load: Load, choice: string) => void
}

export interface Check { text: string; ok: boolean; detail: string }
export interface Report { checks: Check[]; passed: boolean; cost: number; busy: Partial<Record<Kind, number>> }

const percent = (n: number) => `${n > 0.99 && n < 1 ? '99' : Math.round(n * 100)}%`
const drillNames: Partial<Record<Kind, string>> = { server: 'a web server', socket: 'a chat server', db: 'the leader of a database shard' }

function problem(board: Board, flow: Flow): string {
  if (flow.broken) return flow.broken
  const worst = [...flow.uses].sort((a, b) => board.busy(b.kind) - board.busy(a.kind))[0].kind
  const name = parts[worst].name
  if (board.busy(worst) === Infinity) return `${name}: the only one is down.`
  if (board.onlyFirst(worst)) return `${name}: users reach only the first one, because no load balancer spreads them.`
  return `${name}: the load is ${Math.max(1.1, board.busy(worst)).toFixed(1)} times the maximum.`
}

export function judge<Load>(study: Study<Load>, stage: number, design: Design): Report {
  const { load, budget, drill } = study.stages[stage]
  const board = new Board(design)
  study.run(board, load, design.choice)
  const checks: Check[] = board.flows.map((f) => {
    const served = board.served(f)
    const ms = Math.round(board.time(f))
    if (served < 0.99) return { text: f.name, ok: false, detail: `${f.background ? 'Falls behind' : `${percent(served)} answered`}. ${problem(board, f)}` }
    if (f.background) return { text: f.name, ok: true, detail: 'Keeps up in the background.' }
    return { text: f.name, ok: ms <= f.maxMs, detail: `${ms.toLocaleString('en-US')} ms. The goal is ${f.maxMs.toLocaleString('en-US')} ms or less.` }
  })
  checks.push(...board.needs)
  if (drill) {
    const test = new Board(design, drill)
    study.run(test, load, design.choice)
    const bad = test.flows.find((f) => !f.background && test.served(f) < 0.99)
    checks.push({ text: `Survives the loss of ${drill.map((k) => drillNames[k]).join(' and ')}`, ok: !bad, detail: bad ? `${bad.name} would fail. ${problem(test, bad)}` : 'Everything still works.' })
  }
  const open = HIDDEN.filter((k) => design.parts[k] && linked(design, 'users', k))
  if (open.length) checks.push({ text: 'Nothing private is open to users', ok: false, detail: `Disconnect the users from: ${open.map((k) => parts[k].name.toLowerCase()).join(', ')}.` })
  const cost = costOf(design)
  checks.push({ text: 'Within the budget', ok: cost <= budget, detail: `$${cost.toLocaleString('en-US')} of $${budget.toLocaleString('en-US')} a month.` })
  return { checks, passed: checks.every((c) => c.ok), cost, busy: Object.fromEntries(kinds.filter((k) => design.parts[k]).map((k) => [k, board.busy(k)])) }
}

export interface DesignEvent { stage: number; passed: boolean }
export const missionsOf = <Load>(study: Study<Load>): Mission<DesignEvent>[] =>
  study.stages.map(({ title, task, learned }, i) => ({ title, task, learned, done: (e) => e.stage === i && e.passed }))

export const emptyDesign = <Load>(study: Study<Load>): Design => ({ parts: {}, links: [], choice: study.choice.options[0].value })
