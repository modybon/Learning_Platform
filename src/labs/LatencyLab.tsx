import { useEffect, useRef, useState } from 'react'
import { bandwidths, defaultLatency, distances, latencyMissions, measureLatency, sizes, type LatencyConfig, type Measure } from '../sim/latency'
import { Choice, LabFrame, MissionPanel, useMissionCheck } from './shared'

const measures: { value: Measure; label: string }[] = [
  { value: 'median', label: 'Median' }, { value: 'average', label: 'Average' }, { value: 'p99', label: '99th percentile' },
]
const ms = (n: number) => (n < 1 ? 'under 1 ms' : `${Math.round(n).toLocaleString('en-US')} ms`)

export function LatencyLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<LatencyConfig>(defaultLatency)
  const check = useMissionCheck(lessonId, latencyMissions)
  const latest = useRef(check)
  latest.current = check
  const set = (change: Partial<LatencyConfig>) => setConfig((c) => ({ ...c, ...change }))
  const result = measureLatency(config)
  const slowest = Math.max(...result.times)

  // Wait a moment so that dragging past a goal does not count.
  useEffect(() => {
    const timer = setTimeout(() => latest.current(config), 700)
    return () => clearTimeout(timer)
  }, [config])

  const parts = [
    { name: 'Travel', time: config.rtt, color: 'bg-[#10223a] dark:bg-[#a9bacb]' },
    { name: 'Processing', time: config.processing, color: 'bg-accent' },
    { name: 'Download', time: result.transfer, color: 'bg-good' },
  ]
  const longest = Math.max(...parts.map((p) => p.time))

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={latencyMissions} />
          <div className="flex flex-col gap-2 border-t border-line pt-4">
            <Choice label="Server" value={config.rtt} onChange={(rtt) => set({ rtt })} options={distances.map((d) => ({ value: d.rtt, label: d.label }))} />
            <Choice label="Size" value={config.kb} onChange={(kb) => set({ kb })} options={sizes.map((s) => ({ value: s.kb, label: s.label }))} />
            <Choice label="Bandwidth" value={config.mbps} onChange={(mbps) => set({ mbps })} options={bandwidths.map((b) => ({ value: b, label: `${b} Mbps` }))} />
            <label htmlFor="processing" className="mt-1 flex justify-between font-semibold"><span>Processing</span><span className="tabular-nums">{config.processing} ms</span></label>
            <input id="processing" type="range" min={10} max={200} step={10} value={config.processing} onChange={(e) => set({ processing: Number(e.target.value) })} className="h-11 w-full" />
            <label htmlFor="workers" className="flex justify-between font-semibold"><span>Workers</span><span className="tabular-nums">{config.workers}</span></label>
            <input id="workers" type="range" min={1} max={10} value={config.workers} onChange={(e) => set({ workers: Number(e.target.value) })} className="h-11 w-full" />
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-5 accent-accent" checked={config.slowRequests} onChange={(e) => set({ slowRequests: e.target.checked })} />
              Make 1 in 20 requests slow
            </label>
            <button type="button" className="btn border border-ink" onClick={() => setConfig(defaultLatency)}>Reset</button>
          </div>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4 p-4 sm:p-6">
        <div>
          <p className="text-sm text-muted">Response time, {measures.find((m) => m.value === config.measure)!.label.toLowerCase()}</p>
          <p className="font-display text-3xl font-semibold tabular-nums sm:text-4xl">{ms(result[config.measure])}</p>
        </div>
        <div>
          <p className="text-sm text-muted">Throughput</p>
          <p className="font-display text-3xl font-semibold tabular-nums sm:text-4xl">{Math.round(result.throughput)}/s</p>
        </div>
      </div>
      <section className="bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Where a normal request spends its time</h3>
        <dl className="mt-3 grid gap-3">
          {parts.map((p) => (
            <div key={p.name} className="grid grid-cols-[88px_minmax(0,1fr)_84px] items-center gap-3">
              <dt>{p.name}</dt>
              <dd className="h-7"><div className={`h-full min-w-0.5 rounded ${p.color}`} style={{ width: `${(p.time / longest) * 100}%` }} /></dd>
              <dd className="text-right font-semibold tabular-nums">{ms(p.time)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-1 flex-col p-4 sm:p-6">
        <Choice label="100 requests, fastest to slowest" value={config.measure} onChange={(measure) => set({ measure })} options={measures} />
        <div className="mt-4 flex h-36 shrink-0 grow items-end gap-px" role="img" aria-label={`Response times of 100 requests. Median ${ms(result.median)}, average ${ms(result.average)}, 99th percentile ${ms(result.p99)}.`}>
          {result.times.map((t, i) => {
            const picked = config.measure === 'median' ? i === 49 || i === 50 : config.measure === 'p99' && i === 98
            return <div key={i} className={`min-w-0 flex-1 rounded-t-sm ${picked ? 'bg-accent' : 'bg-good opacity-60'}`} style={{ height: `${(t / slowest) * 100}%` }} />
          })}
        </div>
        <p className="mt-2 text-sm text-muted">
          {config.measure === 'median' && 'Half of the requests are faster than the orange bars and half are slower.'}
          {config.measure === 'average' && 'The average adds up every request and divides by 100, so a few slow ones pull it up.'}
          {config.measure === 'p99' && '99 of the 100 requests are as fast as the orange bar or faster.'}
        </p>
      </section>
    </LabFrame>
  )
}
