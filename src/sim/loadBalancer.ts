export type Algorithm = 'round-robin' | 'least-connections'

export interface Config {
  traffic: number // requests per second
  serverCount: number
  balancer: boolean
  algorithm: Algorithm
  healthChecks: boolean
  slowServer: boolean // server 2 runs at reduced capacity
}

export interface Server {
  id: number
  up: boolean
  inRotation: boolean
  /** Seconds the health checker has disagreed with `inRotation`. */
  mismatch: number
  queue: number
  received: number // requests per second, smoothed
  handled: number // requests per second, smoothed
}

interface Sample {
  sent: number
  failed: number
  handled: number
  latencySum: number
}

export interface SimState {
  servers: Server[]
  carry: number
  cursor: number
  samples: Sample[]
}

export interface Metrics {
  throughput: number
  errorRate: number // 0 to 1
  latency: number | null // ms
}

export const TICK = 0.1
export const CAPACITY = 200
export const SLOW_CAPACITY = 60
export const MAX_SERVERS = 4
const BASE_LATENCY = 40
const QUEUE_SECONDS = 2
const DETECT_SECONDS = 2
const WINDOW = 30
const SMOOTHING = 0.25

export const defaultConfig: Config = {
  traffic: 120,
  serverCount: 1,
  balancer: false,
  algorithm: 'round-robin',
  healthChecks: true,
  slowServer: false,
}

const newServer = (id: number): Server => ({
  id, up: true, inRotation: true, mismatch: 0, queue: 0, received: 0, handled: 0,
})

export const createSim = (): SimState => ({
  servers: [newServer(1)], carry: 0, cursor: 0, samples: [],
})

export const capacityOf = (id: number, config: Config) =>
  config.slowServer && id === 2 ? SLOW_CAPACITY : CAPACITY

export function toggleServer(state: SimState, id: number): SimState {
  // The server may have been added since the last tick, or while paused.
  const servers = Array.from({ length: Math.max(id, state.servers.length) }, (_, i) => state.servers[i] ?? newServer(i + 1))
  return {
    ...state,
    servers: servers.map((s) => (s.id === id ? { ...s, up: !s.up, mismatch: 0 } : s)),
  }
}

/** Advance the simulation by one tick. Pure: the input state is not modified. */
export function step(state: SimState, config: Config): SimState {
  const servers = Array.from({ length: config.serverCount }, (_, i) => ({
    ...(state.servers[i] ?? newServer(i + 1)),
  }))
  const sample: Sample = { sent: 0, failed: 0, handled: 0, latencySum: 0 }

  for (const s of servers) {
    if (!s.up) {
      // A crash loses everything the server was working on.
      sample.failed += s.queue
      s.queue = 0
    }
    if (!config.healthChecks) {
      s.inRotation = true
      s.mismatch = 0
    } else if (s.inRotation !== s.up) {
      s.mismatch += TICK
      if (s.mismatch >= DETECT_SECONDS) {
        s.inRotation = s.up
        s.mismatch = 0
      }
    } else {
      s.mismatch = 0
    }
  }

  const pool = config.balancer ? servers.filter((s) => s.inRotation) : servers.slice(0, 1)
  const due = state.carry + config.traffic * TICK
  const arrivals = Math.floor(due + 1e-9)
  let cursor = state.cursor
  const received = new Map<number, number>()

  for (let i = 0; i < arrivals; i++) {
    sample.sent++
    if (pool.length === 0) {
      sample.failed++
      continue
    }
    let target = pool[cursor % pool.length]
    if (config.balancer && config.algorithm === 'least-connections') {
      // Start at the cursor so ties are shared out evenly.
      for (let k = 1; k < pool.length; k++) {
        const other = pool[(cursor + k) % pool.length]
        if (other.queue < target.queue) target = other
      }
    }
    cursor = (cursor + 1) % 12 // divisible by every possible pool size
    received.set(target.id, (received.get(target.id) ?? 0) + 1)
    if (!target.up || target.queue >= capacityOf(target.id, config) * QUEUE_SECONDS) sample.failed++
    else target.queue++
  }

  for (const s of servers) {
    const capacity = capacityOf(s.id, config)
    const handled = s.up ? Math.min(s.queue, capacity * TICK) : 0
    s.queue -= handled
    sample.handled += handled
    sample.latencySum += handled * (BASE_LATENCY + (s.queue / capacity) * 1000)
    s.handled += (handled / TICK - s.handled) * SMOOTHING
    s.received += ((received.get(s.id) ?? 0) / TICK - s.received) * SMOOTHING
  }

  return {
    servers,
    carry: due - arrivals,
    cursor,
    samples: [...state.samples, sample].slice(-WINDOW),
  }
}

export function metricsOf(state: SimState): Metrics {
  const sum = (key: keyof Sample) => state.samples.reduce((total, s) => total + s[key], 0)
  const handled = sum('handled')
  const failed = sum('failed')
  const seconds = state.samples.length * TICK
  return {
    throughput: seconds ? handled / seconds : 0,
    errorRate: handled + failed > 0 ? failed / (handled + failed) : 0,
    latency: handled > 0 ? sum('latencySum') / handled : null,
  }
}
