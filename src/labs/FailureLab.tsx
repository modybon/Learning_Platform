import { useEffect, useRef, useState } from 'react'
import { useTicks } from '../components/useTicks'
import { breakerOpen, createFailureSim, defaultFailureConfig, failureMetrics, failureMissions, POOL, stepFailure, TICK, type FailureConfig, type Health } from '../sim/failure'
import { Choice, LabFrame, MissionPanel, plainButton, Stats, Toggle, useMissionCheck } from './shared'

const percent = (n: number) => `${Math.round(n * 100)}%`
const healthText: Record<Health, string> = { healthy: 'Healthy', unreliable: '30% of calls fail', hanging: 'Does not answer' }

export function FailureLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<FailureConfig>(defaultFailureConfig)
  const [state, setState] = useTicks(createFailureSim, stepFailure, config, TICK)
  const [changed, setChanged] = useState(0) // simulated time of the last change
  const check = useMissionCheck(lessonId, failureMissions)
  const latest = useRef(check)
  latest.current = check
  useEffect(() => latest.current({ config, state, since: state.time - changed }), [state, config, changed])

  const set = (change: Partial<FailureConfig>) => {
    setConfig((c) => ({ ...c, ...change }))
    setChanged(state.time)
    // A shorter timeout also ends calls that are already waiting.
    const limit = state.time + (change.timeout ?? Infinity)
    setState((s) => ({ ...s, work: s.work.map((w) => ({ ...w, until: Math.min(w.until, limit) })) }))
  }
  const m = failureMetrics(state)
  const open = breakerOpen(state, config)
  const places = Math.round(m.busy)

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={failureMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice<Health> label="Payment service" value={config.payment} onChange={(payment) => set({ payment })} options={[{ value: 'healthy', label: 'Healthy' }, { value: 'unreliable', label: 'Unreliable' }, { value: 'hanging', label: 'Hanging' }]} />
          </div>
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <h3 className="text-lg">How the shop calls it</h3>
            <Choice label="Give up after" value={config.timeout} onChange={(timeout) => set({ timeout })} options={[{ value: 30, label: '30 seconds' }, { value: 5, label: '5 seconds' }, { value: 1, label: '1 second' }]} />
            <Choice label="Retries" value={config.retries} onChange={(retries) => set({ retries })} options={[0, 1, 2, 3].map((n) => ({ value: n, label: String(n) }))} />
            <Toggle label="Circuit breaker" checked={config.breaker} onChange={(breaker) => set({ breaker })} />
          </div>
          <button type="button" className={plainButton} onClick={() => { setConfig(defaultFailureConfig); setState(createFailureSim()); setChanged(0) }}>Reset</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Browsing works', value: percent(m.browseOk), bad: m.browseOk < 0.99 },
        { label: 'Checkouts work', value: percent(m.payOk), bad: m.payOk < 0.95 },
        { label: 'Calls to payment', value: `${Math.round(m.calls)}/s`, bad: m.calls > 45 },
      ]} />
      <section className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Inside the shop: {places} of {POOL} places taken</h3>
        <p className="text-sm text-muted">Every request takes a place until it is answered. When all are taken, new visitors get an error.</p>
        <div className="mt-3 grid max-w-xl grid-cols-[repeat(20,minmax(0,1fr))] gap-1 sm:gap-1.5" aria-hidden="true">
          {Array.from({ length: POOL }, (_, i) => <span key={i} className={`aspect-square rounded-[3px] ${i < places ? (places >= POOL ? 'bg-bad' : 'bg-accent') : 'bg-line'}`} />)}
        </div>
      </section>
      <dl className="grid gap-3 border-t border-line p-4 sm:grid-cols-2 sm:px-6">
        <div><dt className="text-sm text-muted">Circuit breaker</dt><dd className={`font-semibold ${open ? 'text-bad' : ''}`}>{!config.breaker ? 'Not installed' : open ? `Open: no calls for ${Math.max(1, Math.ceil(state.openUntil - state.time))} s` : 'Closed: calls go through'}</dd></div>
        <div><dt className="text-sm text-muted">Payment service</dt><dd className={`font-semibold ${config.payment === 'healthy' ? '' : 'text-bad'}`}>{healthText[config.payment]}</dd></div>
      </dl>
      <p className="px-4 pb-4 text-sm text-muted sm:px-6">Each second, 60 visitors browse and 40 check out. Only the checkout calls the payment service.</p>
    </LabFrame>
  )
}
