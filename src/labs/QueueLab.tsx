import { useEffect, useRef, useState } from 'react'
import { useTicks } from '../components/useTicks'
import { activeWorkers, crashWorker, createQueueSim, defaultQueueConfig, PER_WORKER, queueMetrics, queueMissions, stepQueue, TICK, type QueueConfig } from '../sim/queue'
import { LabFrame, MissionPanel, plainButton, primaryButton, Slider, Stats, Toggle, useMissionCheck } from './shared'

const SHOWN = 120 // orders drawn in the queue

export function QueueLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<QueueConfig>(defaultQueueConfig)
  const [running, setRunning] = useState(true)
  const [state, setState] = useTicks(createQueueSim, stepQueue, config, TICK, running)
  const check = useMissionCheck(lessonId, queueMissions)
  const latest = useRef(check)
  latest.current = check
  useEffect(() => latest.current({ config, state }), [state, config])

  const set = (change: Partial<QueueConfig>) => setConfig((c) => ({ ...c, ...change }))
  const m = queueMetrics(state, config)
  const active = activeWorkers(state, config)
  const wait = m.wait === Infinity ? 'Stopped' : m.wait === 0 ? '0 s' : m.wait < 1 ? 'under 1 s' : `${Math.round(m.wait)} s`

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={queueMissions} />
          <div className="border-t border-line pt-3">
            <Toggle label="Put a queue in between" checked={config.queue} onChange={(queue) => set({ queue })} />
            <Slider id="orders" label="New orders" text={`${config.orders} per second`} min={0} max={60} step={5} value={config.orders} onChange={(orders) => set({ orders })} />
            <Slider id="workers" label="Workers" text={String(config.workers)} min={1} max={6} step={1} value={config.workers} onChange={(workers) => set({ workers })} />
            <Toggle label="Workers skip finished orders" checked={config.skipFinished} onChange={(skipFinished) => set({ skipFinished })} />
          </div>
          <div className="grid gap-2">
            <button type="button" className={primaryButton} disabled={active === 0} onClick={() => setState((s) => crashWorker(s, config))}>Crash a worker</button>
            <div className="flex gap-2">
              <button type="button" className={`${plainButton} flex-1`} onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
              <button type="button" className={`${plainButton} flex-1`} onClick={() => { setConfig(defaultQueueConfig); setState(createQueueSim()); setRunning(true) }}>Reset</button>
            </div>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Orders waiting', value: state.waiting.toLocaleString('en-US') },
        { label: 'Wait for a new order', value: wait, bad: m.wait > 10 },
        { label: 'Orders lost', value: state.lost.toLocaleString('en-US'), bad: state.lost > 0 },
      ]} />
      <div className="grid flex-1 content-start gap-6 bg-soft p-4 sm:p-6">
        <section>
          <h3 className="text-lg">Shop</h3>
          <p>{config.orders} orders arrive each second.{m.lostRate > 0 && <strong className="text-bad"> {Math.round(m.lostRate)} of them are turned away.</strong>}</p>
        </section>
        <section>
          <h3 className="text-lg">Queue</h3>
          <div className={`mt-2 flex h-24 flex-wrap content-start gap-1 overflow-hidden rounded-xl border-2 p-2 ${config.queue ? 'border-ink bg-panel' : 'border-dashed border-line'}`} aria-hidden="true">
            {Array.from({ length: Math.min(SHOWN, state.waiting) }, (_, i) => <span key={i} className="size-3 rounded-[3px] bg-accent" />)}
          </div>
          <p className="mt-1 min-h-6 text-sm text-muted">{state.waiting > SHOWN ? `${SHOWN} of ${state.waiting.toLocaleString('en-US')} waiting orders are shown.` : config.queue ? 'Each square is an order that waits.' : 'There is no queue. The shop calls the workers directly.'}</p>
        </section>
        <section>
          <h3 className="text-lg">Workers</h3>
          <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {Array.from({ length: config.workers }, (_, i) => {
              const up = i < active
              const load = up && active > 0 ? Math.min(1, m.doneRate / (active * PER_WORKER)) : 0
              return (
                <li key={i} className={`rounded-xl border-2 p-2 text-center leading-tight ${up ? 'border-line bg-panel' : 'border-dashed border-bad text-bad'}`}>
                  <span className="font-display font-semibold">{i + 1}</span>
                  <div className="my-1.5 h-2 rounded bg-line" aria-hidden="true"><div className="h-full rounded bg-good" style={{ width: `${load * 100}%` }} /></div>
                  <span className="text-[13px]">{up ? (load > 0.02 ? 'Working' : 'Idle') : 'Crashed'}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-2">They finish {Math.round(m.doneRate)} orders a second and could do {m.capacity}.</p>
        </section>
      </div>
      <p className="border-t border-line p-4 sm:px-6">
        Customers charged twice: <strong className={`tabular-nums ${state.chargedTwice > 0 ? 'text-bad' : ''}`}>{state.chargedTwice}</strong>. Repeated orders skipped: <strong className="tabular-nums">{state.skipped}</strong>.
      </p>
    </LabFrame>
  )
}
