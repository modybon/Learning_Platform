import type { Mission } from './mission'

export const TICK = 0.1
export const POOL = 100 // requests the shop can work on at the same time
export const CHECKOUTS = 40 // a second
export const BROWSING = 60 // a second
const FAULT = 0.3 // share of failed calls while payment is unreliable
const WINDOW = 15
const PAUSE = 5 // seconds the circuit breaker stays open

export type Health = 'healthy' | 'unreliable' | 'hanging'
export interface FailureConfig { payment: Health; timeout: number; retries: number; breaker: boolean }
export const defaultFailureConfig: FailureConfig = { payment: 'healthy', timeout: 30, retries: 0, breaker: false }

interface Work { until: number; count: number }
interface Sample { browseOk: number; browseAll: number; payOk: number; payAll: number; calls: number; failed: number }
export interface FailureState { time: number; work: Work[]; samples: Sample[]; openUntil: number }
export const createFailureSim = (): FailureState => ({ time: 0, work: [], samples: [], openUntil: 0 })

export const busy = (s: FailureState) => s.work.reduce((n, w) => n + w.count, 0)
export const breakerOpen = (s: FailureState, c: FailureConfig) => c.breaker && s.openUntil > s.time

/** Amounts are averages, so parts of a request are fine. */
export function stepFailure(s: FailureState, c: FailureConfig): FailureState {
  const time = s.time + TICK
  const attempts = 1 + c.retries
  let openUntil = c.breaker ? s.openUntil : 0
  const open = openUntil > time
  // Right after the pause a single call tests whether payment works again.
  const testing = c.breaker && !open && openUntil > 0
  const work = s.work.filter((w) => w.until > time)
  let free = POOL - work.reduce((n, w) => n + w.count, 0)

  const browseAll = BROWSING * TICK
  const payAll = CHECKOUTS * TICK
  // Both kinds of request compete for the same places.
  const share = Math.min(1, Math.max(0, free) / (browseAll + payAll))
  const browseOk = browseAll * share
  const taken = payAll * share
  free -= browseOk + taken

  let [payOk, calls, failed] = [0, 0, 0]
  if (!open) {
    const trying = testing ? Math.min(1, taken) : taken
    if (c.payment === 'hanging') {
      calls = trying * (testing ? 1 : attempts)
      failed = calls
      work.push({ until: time + c.timeout * (testing ? 1 : attempts), count: trying })
    } else {
      const fault = c.payment === 'unreliable' ? FAULT : 0
      payOk = trying * (1 - fault ** attempts)
      for (let i = 0; i < attempts; i++) calls += trying * fault ** i
      failed = calls * fault
      work.push({ until: time + 0.15, count: trying })
    }
    if (testing) openUntil = c.payment === 'hanging' ? time + PAUSE : 0
  }
  const samples = [...s.samples.slice(1 - WINDOW), { browseOk, browseAll, payOk, payAll, calls, failed }]
  if (c.breaker && openUntil === 0) {
    const recent = samples.slice(-10)
    const made = recent.reduce((n, x) => n + x.calls, 0)
    if (recent.length === 10 && made > 0 && recent.reduce((n, x) => n + x.failed, 0) / made > 0.5) openUntil = time + PAUSE
  }
  return { time, work, samples, openUntil }
}

export function failureMetrics(s: FailureState) {
  const sum = (key: keyof Sample) => s.samples.reduce((n, x) => n + x[key], 0)
  const share = (ok: keyof Sample, all: keyof Sample) => (s.samples.length ? sum(ok) / sum(all) : 1)
  return {
    browseOk: share('browseOk', 'browseAll'), payOk: share('payOk', 'payAll'),
    calls: sum('calls') / (Math.max(1, s.samples.length) * TICK), busy: busy(s), settled: s.samples.length >= WINDOW,
  }
}

type FailureEvent = { config: FailureConfig; state: FailureState; since: number }
export const failureMissions: Mission<FailureEvent>[] = [
  {
    title: 'Freeze the whole shop',
    task: 'Let the payment service hang while the shop waits up to 30 seconds for it. Watch the people who only browse.',
    learned: 'Waiting requests filled every place in the shop. A service that hangs can do more harm than one that is plainly down.',
    done: ({ config, state }) => config.payment === 'hanging' && failureMetrics(state).settled && failureMetrics(state).browseOk < 0.5,
  },
  {
    title: 'Stop waiting',
    task: 'Payment is still hanging. Get browsing back to normal by giving up sooner. Keep the circuit breaker off.',
    learned: 'Checkouts still fail, but they leave their places quickly. The rest of the shop works again.',
    done: ({ config, state, since }) => config.payment === 'hanging' && !config.breaker && since >= 3 && failureMetrics(state).browseOk > 0.99,
  },
  {
    title: 'Try again',
    task: 'Now payment is only unreliable: 30% of the calls fail at once. Get at least 95% of the checkouts through.',
    learned: 'Errors that pass quickly are worth a second or third try. The payment service pays for it with more calls.',
    done: ({ config, state, since }) => config.payment === 'unreliable' && since >= 2 && failureMetrics(state).payOk >= 0.95,
  },
  {
    title: 'Leave it alone',
    task: 'Let payment hang again, with retries still on. Turn on the circuit breaker and wait until it opens.',
    learned: 'After many failures the breaker stops calling for a while. The shop stays fast, and the payment service gets room to recover.',
    done: ({ config, state, since }) => config.payment === 'hanging' && config.retries > 0 && breakerOpen(state, config) && since >= 2 && failureMetrics(state).calls < 5 && failureMetrics(state).browseOk > 0.99,
  },
]
