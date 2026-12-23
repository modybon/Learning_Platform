import { useEffect, useRef, useState, type ReactNode } from 'react'
import { defaultConfig, MAX_SERVERS, metricsOf, type Algorithm, type Config } from '../sim/loadBalancer'
import { missions } from '../sim/missions'
import { saveProgress, useProgress } from '../progress'
import { FlowDiagram } from '../components/FlowDiagram'
import { useSimulation } from '../components/useSimulation'
import { LabFrame, MissionPanel } from './shared'

const HOLD_TICKS = 10 // a mission must stay solved for a second

function Toggle({ checked, onChange, disabled, children }: { checked: boolean; onChange: (on: boolean) => void; disabled?: boolean; children: ReactNode }) {
  return (
    <label className={`flex min-h-11 items-center gap-3 ${disabled ? 'text-muted' : 'cursor-pointer'}`}>
      <input type="checkbox" className="size-5 accent-accent" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  )
}

function Metric({ label, value, bad }: { label: string; value: string; bad?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`font-display text-2xl font-semibold tabular-nums sm:text-3xl ${bad ? 'text-bad' : ''}`}>{value}</dd>
    </div>
  )
}

export function LoadBalancerLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<Config>(defaultConfig)
  const [running, setRunning] = useState(true)
  const { state, toggle, reset } = useSimulation(config, running)
  const { missions: finished } = useProgress(lessonId)
  const held = useRef(0)
  const metrics = metricsOf(state)
  const mission = missions[finished]
  const set = (change: Partial<Config>) => setConfig((c) => ({ ...c, ...change }))

  useEffect(() => {
    if (!running || !mission) return
    held.current = mission.done(config, state) ? held.current + 1 : 0
    if (held.current >= HOLD_TICKS) {
      held.current = 0
      saveProgress(lessonId, { missions: finished + 1 })
    }
    // Only a new simulation tick counts towards holding the goal.
  }, [state])

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={missions} />
          <div className="border-t border-line pt-3">
            <label htmlFor="traffic" className="flex justify-between font-semibold"><span>Traffic</span><span className="tabular-nums">{config.traffic} requests/s</span></label>
            <input id="traffic" type="range" min={0} max={1000} step={20} value={config.traffic} onChange={(e) => set({ traffic: Number(e.target.value) })} className="h-11 w-full" />
            <div className="flex items-center justify-between">
              <span className="font-semibold" id="count-label">Servers</span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="count-label">
                <button type="button" aria-label="Remove a server" className="btn w-11 border border-ink px-0!  disabled:opacity-40" disabled={config.serverCount === 1} onClick={() => set({ serverCount: config.serverCount - 1 })}>−</button>
                <output className="w-6 text-center text-lg font-semibold tabular-nums">{config.serverCount}</output>
                <button type="button" aria-label="Add a server" className="btn w-11 border border-ink px-0! disabled:opacity-40" disabled={config.serverCount === MAX_SERVERS} onClick={() => set({ serverCount: config.serverCount + 1 })}>+</button>
              </div>
            </div>
            <Toggle checked={config.balancer} onChange={(balancer) => set({ balancer })}>Load balancer</Toggle>
            <Toggle checked={config.healthChecks} disabled={!config.balancer} onChange={(healthChecks) => set({ healthChecks })}>Health checks</Toggle>
            <Toggle checked={config.slowServer} disabled={config.serverCount < 2} onChange={(slowServer) => set({ slowServer })}>Slow down server 2</Toggle>
            <label className="mt-1 flex items-center justify-between gap-3">
              <span className="font-semibold">Algorithm</span>
              <select className="min-h-11 min-w-0 rounded-lg border border-ink bg-panel px-2 text-base disabled:opacity-50" disabled={!config.balancer} value={config.algorithm} onChange={(e) => set({ algorithm: e.target.value as Algorithm })}>
                <option value="round-robin">Round robin</option>
                <option value="least-connections">Least connections</option>
              </select>
            </label>
          </div>
          <div className="mt-auto flex gap-2">
            <button type="button" className="btn flex-1 border border-ink" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
            <button type="button" className="btn flex-1 border border-ink" onClick={() => { setConfig(defaultConfig); reset(); setRunning(true) }}>Reset</button>
          </div>
        </>
      }
    >
      <FlowDiagram config={config} state={state} running={running} onToggle={toggle} className="min-h-[380px] w-full flex-1 bg-soft sm:min-h-[450px]" />
      <dl className="grid grid-cols-3 gap-3 border-t border-line p-4 sm:px-6">
        <Metric label="Served" value={`${Math.round(metrics.throughput)}/s`} />
        <Metric label="Failed" value={`${(metrics.errorRate * 100).toFixed(metrics.errorRate > 0 && metrics.errorRate < 0.1 ? 1 : 0)}%`} bad={metrics.errorRate >= 0.01} />
        <Metric label="Response time" value={metrics.latency === null ? 'None' : `${Math.round(metrics.latency)} ms`} bad={(metrics.latency ?? 0) > 500} />
      </dl>
    </LabFrame>
  )
}
