import type { Mission } from './mission'

export const TICK = 0.1
export const PER_WORKER = 10 // orders a second
const REPAIR = 3 // seconds until a crashed worker is back
const WINDOW = 10 // ticks used for the displayed rates

export interface QueueConfig { queue: boolean; orders: number; workers: number; skipFinished: boolean }
export const defaultQueueConfig: QueueConfig = { queue: false, orders: 5, workers: 1, skipFinished: false }

export interface QueueState {
  time: number
  waiting: number
  /** Longest the queue has been since it was last empty for the learner. */
  peak: number
  done: number
  lost: number
  chargedTwice: number
  skipped: number
  /** Times at which crashed workers return. */
  repairs: number[]
  /** Parts of an order carried over to the next tick. */
  arriving: number
  working: number
  recent: { done: number; lost: number }[]
}

export const createQueueSim = (): QueueState => ({ time: 0, waiting: 0, peak: 0, done: 0, lost: 0, chargedTwice: 0, skipped: 0, repairs: [], arriving: 0, working: 0, recent: [] })
export const activeWorkers = (s: QueueState, c: QueueConfig) => Math.max(0, c.workers - s.repairs.length)

export function stepQueue(s: QueueState, c: QueueConfig): QueueState {
  const time = s.time + TICK
  const repairs = s.repairs.filter((t) => t > time)
  const arriving = s.arriving + c.orders * TICK
  const arrived = Math.floor(arriving + 1e-9)
  const working = s.working + activeWorkers({ ...s, repairs }, c) * PER_WORKER * TICK
  const capacity = Math.floor(working + 1e-9)
  const open = s.waiting + arrived
  const done = Math.min(open, capacity)
  // Without a queue, whatever cannot be handled at once is turned away. Orders queued earlier stay.
  const waiting = c.queue ? open - done : Math.min(s.waiting, open - done)
  const lost = open - done - waiting
  return {
    ...s, time, repairs, waiting, arriving: arriving - arrived,
    // Workers cannot save up time while there is nothing to do.
    working: open > done ? working - capacity : Math.min(working - done, 0.999),
    peak: Math.max(s.peak, waiting), done: s.done + done, lost: s.lost + lost,
    recent: [...s.recent.slice(1 - WINDOW), { done, lost }],
  }
}

/** A worker fails after finishing an order, but before it could confirm it. The queue hands the order out again. */
export function crashWorker(s: QueueState, c: QueueConfig): QueueState {
  if (activeWorkers(s, c) === 0) return s
  const repairs = [...s.repairs, s.time + REPAIR]
  if (!c.queue) return { ...s, repairs }
  return c.skipFinished ? { ...s, repairs, skipped: s.skipped + 1 } : { ...s, repairs, chargedTwice: s.chargedTwice + 1 }
}

export function queueMetrics(s: QueueState, c: QueueConfig) {
  const seconds = Math.max(1, s.recent.length) * TICK
  const sum = (key: 'done' | 'lost') => s.recent.reduce((n, r) => n + r[key], 0) / seconds
  const capacity = activeWorkers(s, c) * PER_WORKER
  return { doneRate: sum('done'), lostRate: sum('lost'), capacity, wait: s.waiting === 0 ? 0 : capacity === 0 ? Infinity : s.waiting / capacity }
}

export const queueMissions: Mission<{ config: QueueConfig; state: QueueState }>[] = [
  {
    title: 'Turn customers away',
    task: 'Without a queue, send more orders than the worker can handle. Lose at least 20.',
    learned: 'When the shop calls the worker directly, both must keep the same pace. Anything above it is lost.',
    done: ({ config, state }) => !config.queue && state.lost >= 20,
  },
  {
    title: 'Let them wait',
    task: 'Turn on the queue and keep the rush going until 50 orders are waiting.',
    learned: 'No order is lost any more. They wait instead, and the wait grows for as long as orders arrive faster than they are handled.',
    done: ({ config, state }) => config.queue && state.waiting >= 50,
  },
  {
    title: 'Catch up',
    task: 'Empty the queue while at least 30 orders a second keep arriving.',
    learned: 'Workers take orders from the same queue, so you can add more of them without changing the shop.',
    done: ({ config, state }) => config.queue && config.orders >= 30 && state.peak >= 50 && state.waiting === 0,
  },
  {
    title: 'Charge only once',
    task: 'Crash a worker and see who pays twice. Then find the setting that prevents it, and crash one again.',
    learned: 'The queue cannot know that the order was finished, so it delivers it again. The worker has to recognise orders it has already done.',
    done: ({ config, state }) => config.queue && state.chargedTwice > 0 && state.skipped > 0,
  },
]
