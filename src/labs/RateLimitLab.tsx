import { useEffect, useRef, useState } from 'react'
import { useTicks } from '../components/useTicks'
import { CAPACITY, createLimitSim, defaultLimitConfig, GALLERY, limitMetrics, limitMissions, openGallery, PER_USER, stepLimit, TICK, USERS, type LimitConfig, type Scope } from '../sim/rateLimit'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Slider, Stats, useMissionCheck } from './shared'

const percent = (n: number) => `${Math.round(n * 100)}%`

export function RateLimitLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<LimitConfig>(defaultLimitConfig)
  const [state, setState] = useTicks(createLimitSim, stepLimit, config, TICK)
  const check = useMissionCheck(lessonId, limitMissions)
  const latest = useRef(check)
  latest.current = check
  useEffect(() => latest.current({ config, state }), [state, config])

  // Old measurements say nothing about new settings.
  const set = (change: Partial<LimitConfig>) => { setConfig((c) => ({ ...c, ...change })); setState((s) => ({ ...s, samples: [], gallery: null })) }
  const m = limitMetrics(state)
  const perClient = config.scope === 'client'
  const rows = [
    { name: `${USERS} normal users`, sent: USERS * PER_USER, ok: m.userRate },
    { name: 'Bot', sent: config.bot, ok: m.botRate },
  ]

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={limitMissions} />
          <div className="border-t border-line pt-3">
            <Slider id="bot" label="Bot sends" text={`${config.bot} per second`} min={0} max={300} step={20} value={config.bot} onChange={(bot) => set({ bot })} />
            <Choice<Scope> label="Limit" value={config.scope} onChange={(scope) => set({ scope })} options={[{ value: 'none', label: 'No limit' }, { value: 'shared', label: 'One for everybody' }, { value: 'client', label: 'One per client' }]} />
          </div>
          <fieldset className={`border-t border-line pt-3 ${perClient ? '' : 'opacity-50'}`} disabled={!perClient}>
            <legend className="float-left mb-2 w-full font-semibold">Bucket of each client</legend>
            <div className="clear-both">
              <Slider id="refill" label="Refill" text={`${config.refill} per second`} min={1} max={20} step={1} value={config.refill} onChange={(refill) => set({ refill })} />
              <Slider id="bucket" label="Size" text={`${config.bucket} tokens`} min={1} max={30} step={1} value={config.bucket} onChange={(bucket) => set({ bucket })} />
            </div>
          </fieldset>
          <button type="button" className={primaryButton} onClick={() => setState((s) => openGallery(s, config))}>Open Ana’s gallery</button>
          <button type="button" className={plainButton} onClick={() => { setConfig(defaultLimitConfig); setState(createLimitSim()) }}>Reset</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Failures for users', value: percent(m.userFail), bad: m.userFail >= 0.01 },
        { label: 'Bot requests answered', value: `${Math.round(m.botRate)}/s` },
        { label: 'Reaching the server', value: `${Math.round(m.server)}/s`, bad: m.server > CAPACITY + 1 },
      ]} />
      <section className="bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Requests sent and answered</h3>
        <dl className="mt-3 grid gap-4">
          {rows.map((r) => (
            <div key={r.name}>
              <div className="flex justify-between gap-3"><dt className="font-semibold">{r.name}</dt><dd className="tabular-nums">{Math.round(r.ok)} of {r.sent} per second</dd></div>
              <div className="mt-1 h-6" aria-hidden="true">
                <div className="h-full overflow-hidden rounded bg-bad/40" style={{ width: `${(r.sent / 300) * 100}%` }}><div className="h-full bg-good" style={{ width: r.sent ? `${(r.ok / r.sent) * 100}%` : 0 }} /></div>
              </div>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">The blue part was answered. The pale red part was refused. The server can answer {CAPACITY} a second.</p>
      </section>
      <section className="flex-1 border-t border-line p-4 sm:px-6">
        <h3 className="text-lg">Ana’s bucket</h3>
        {perClient ? (
          <>
            <div className="mt-2 flex max-w-xl flex-wrap gap-1.5" aria-hidden="true">
              {Array.from({ length: config.bucket }, (_, i) => <span key={i} className={`size-5 rounded-full border-2 ${i < Math.floor(Math.min(config.bucket, state.anaTokens) + 1e-9) ? 'border-accent bg-accent' : 'border-line'}`} />)}
            </div>
            <p className="mt-2">Each request takes one token. {config.refill === 1 ? 'One token comes' : `${config.refill} tokens come`} back every second, until the bucket is full.</p>
          </>
        ) : <p className="mt-1 text-muted">Clients get their own buckets when the limit is set to one per client.</p>}
        <p aria-live="polite" className="mt-2 min-h-6">
          {state.gallery && <strong className={state.gallery.accepted < GALLERY ? 'text-bad' : 'text-good'}>{state.gallery.accepted} of {GALLERY} photos loaded{state.gallery.accepted < GALLERY ? '. The others were refused.' : '.'}</strong>}
        </p>
      </section>
    </LabFrame>
  )
}
