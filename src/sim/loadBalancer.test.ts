import { describe, expect, it } from 'vitest'
import { createSim, defaultConfig, metricsOf, step, toggleServer, type Config, type SimState } from './loadBalancer'
import { missions } from './missions'

const run = (config: Config, seconds = 10, state: SimState = createSim()) => {
  for (let i = 0; i < seconds * 10; i++) state = step(state, config)
  return state
}
const cfg = (c: Partial<Config>): Config => ({ ...defaultConfig, ...c })
const cluster = cfg({ balancer: true, serverCount: 4, traffic: 500 })

describe('load balancer simulation', () => {
  it('serves everything quickly below capacity', () => {
    const m = metricsOf(run(cfg({ traffic: 150 })))
    expect(m.throughput).toBeCloseTo(150, 0)
    expect(m.errorRate).toBe(0)
    expect(m.latency).toBeLessThan(60)
  })

  it('gets slow before it starts failing when overloaded', () => {
    const early = metricsOf(run(cfg({ traffic: 300 }), 2))
    expect(early.errorRate).toBe(0)
    expect(early.latency).toBeGreaterThan(200)
    const late = metricsOf(run(cfg({ traffic: 300 }), 15))
    expect(late.throughput).toBeCloseTo(200, 0)
    expect(late.errorRate).toBeCloseTo(1 / 3, 1)
  })

  it('gains nothing from extra servers without a balancer', () => {
    const m = metricsOf(run(cfg({ traffic: 500, serverCount: 4 }), 15))
    expect(m.throughput).toBeCloseTo(200, 0)
  })

  it('spreads round robin traffic evenly for every cluster size', () => {
    for (const serverCount of [2, 3, 4]) {
      const s = run(cfg({ balancer: true, serverCount, traffic: 360 }))
      for (const server of s.servers) expect(Math.abs(server.received - 360 / serverCount)).toBeLessThan(8)
    }
  })

  it('removes a crashed server and lets it back in', () => {
    let s = toggleServer(run(cluster), 2)
    expect(metricsOf(run(cluster, 1, s)).errorRate).toBeGreaterThan(0.05)
    s = run(cluster, 8, s)
    expect(s.servers[1].inRotation).toBe(false)
    expect(metricsOf(s).errorRate).toBe(0)
    s = run(cluster, 8, toggleServer(s, 2))
    expect(s.servers[1].inRotation).toBe(true)
    expect(s.servers[1].handled).toBeGreaterThan(100)
  })

  it('keeps failing after a crash when health checks are off', () => {
    const c = { ...cluster, healthChecks: false }
    expect(metricsOf(run(c, 10, toggleServer(run(c), 2))).errorRate).toBeCloseTo(0.25, 1)
  })

  it('handles a slow server only with least connections', () => {
    const c = { ...cluster, slowServer: true }
    expect(metricsOf(run(c, 20)).errorRate).toBeGreaterThan(0.1)
    expect(metricsOf(run({ ...c, algorithm: 'least-connections' }, 20)).errorRate).toBe(0)
  })

  it('fails everything when every server is down', () => {
    expect(metricsOf(run(cfg({}), 10, toggleServer(createSim(), 1))).errorRate).toBe(1)
  })

  it('can crash a server that was added since the last tick', () => {
    const s = step(toggleServer(createSim(), 3), cluster)
    expect(s.servers.map((server) => server.up)).toEqual([true, true, false, true])
  })

  it('does not modify its input', () => {
    const s = run(cluster, 1)
    const before = structuredClone(s)
    step(s, cluster)
    expect(s).toEqual(before)
  })
})

describe('missions', () => {
  it('can each be completed, and not by the starting state', () => {
    const start = run(defaultConfig)
    for (const m of missions) expect(m.done(defaultConfig, start)).toBe(false)
    const over = cfg({ traffic: 400 })
    expect(missions[0].done(over, run(over))).toBe(true)
    expect(missions[1].done(cluster, run(cluster))).toBe(true)
    expect(missions[2].done(cluster, run(cluster))).toBe(false)
    expect(missions[2].done(cluster, run(cluster, 10, toggleServer(run(cluster), 3)))).toBe(true)
    const slow: Config = { ...cluster, slowServer: true }
    expect(missions[3].done(slow, run(slow, 20))).toBe(false)
    const least: Config = { ...slow, algorithm: 'least-connections' }
    expect(missions[3].done(least, run(least, 20))).toBe(true)
  })
})
