import type { Mission } from './mission'

export const distances = [
  { label: 'Same city', rtt: 5 },
  { label: 'Same continent', rtt: 40 },
  { label: 'Across an ocean', rtt: 100 },
  { label: 'Other side of the world', rtt: 250 },
]
export const sizes = [
  { label: '10 KB (text)', kb: 10 },
  { label: '100 KB (small image)', kb: 100 },
  { label: '5 MB (large photo)', kb: 5000 },
]
export const bandwidths = [10, 50, 200, 1000] // Mbps
export type Measure = 'median' | 'average' | 'p99'

export interface LatencyConfig {
  rtt: number
  processing: number // ms
  kb: number
  mbps: number
  workers: number
  slowRequests: boolean
  measure: Measure
}

export const defaultLatency: LatencyConfig = {
  rtt: 250, processing: 50, kb: 100, mbps: 50, workers: 2, slowRequests: false, measure: 'median',
}

const SLOW_EXTRA = 2000

export function measureLatency(c: LatencyConfig) {
  const transfer = (c.kb * 8) / c.mbps
  // 100 requests. Processing varies by up to 20% either way in a fixed pattern.
  const work = Array.from({ length: 100 }, (_, i) => {
    const wobble = 0.8 + ((i * 37) % 100) / 247.5
    return c.processing * wobble + (c.slowRequests && i % 20 === 7 ? SLOW_EXTRA : 0)
  })
  const times = work.map((w) => c.rtt + w + transfer).sort((a, b) => a - b)
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length
  return {
    transfer,
    times,
    median: (times[49] + times[50]) / 2,
    average: mean(times),
    p99: times[98],
    // Each worker handles one request at a time.
    throughput: (c.workers * 1000) / mean(work),
  }
}

export const latencyMissions: Mission<LatencyConfig>[] = [
  {
    title: 'Get under 100 ms',
    task: 'Find the largest part of the response time, then bring the median below 100 ms.',
    learned: 'Distance costs time on every trip, and faster code cannot remove it.',
    done: (c) => measureLatency(c).median < 100,
  },
  {
    title: 'Handle 100 requests a second',
    task: 'Keep processing at 50 ms and raise throughput to at least 100 a second.',
    learned: 'More workers raised throughput, but each request still takes just as long.',
    done: (c) => c.processing === 50 && Math.round(measureLatency(c).throughput) >= 100,
  },
  {
    title: 'Send a large photo',
    task: 'Set the response size to 5 MB and get the median below 500 ms.',
    learned: 'For large responses the download dominates. Send less data, or use a faster connection.',
    done: (c) => c.kb === 5000 && measureLatency(c).median < 500,
  },
  {
    title: 'Find the unlucky users',
    task: 'Make 1 in 20 requests slow. Compare the median with the 99th percentile (p99).',
    learned: 'The median hides slow requests. That is why teams also watch p95 and p99.',
    done: (c) => c.slowRequests && c.measure === 'p99',
  },
]
