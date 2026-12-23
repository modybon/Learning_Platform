import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { saveProgress, useProgress } from '../progress'
import type { Mission } from '../sim/mission'

/** Diagram on the left, missions and controls on the right. */
export function LabFrame({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-2xl bg-panel text-ink lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col">{children}</div>
      <div className="flex min-w-0 flex-col gap-4 border-line p-4 max-lg:border-t sm:p-6 lg:border-l">{side}</div>
    </div>
  )
}

export function MissionPanel({ lessonId, missions }: { lessonId: string; missions: Pick<Mission<never>, 'title' | 'task' | 'learned'>[] }) {
  const { missions: finished } = useProgress(lessonId)
  const mission = missions[finished]
  const last = missions[finished - 1]
  return (
    <section aria-live="polite" aria-label="Mission">
      {last && <p className="mb-3 text-sm text-muted"><strong className="text-good">Done: {last.title}{last.title.endsWith('?') ? '' : '.'}</strong> {last.learned}</p>}
      {mission ? (
        <>
          <h2 className="text-xl">{mission.title}</h2>
          <p className="mt-1">{mission.task}</p>
          <p className="mt-1 text-sm text-muted">Mission {finished + 1} of {missions.length}</p>
        </>
      ) : (
        <>
          <h2 className="text-xl">All {missions.length} missions done</h2>
          <p className="mt-1">Keep experimenting, or read on and take the quiz.</p>
        </>
      )}
    </section>
  )
}

/** Returns a function that checks something that happened against the current mission. */
export function useMissionCheck<Event>(lessonId: string, missions: Mission<Event>[]) {
  const { missions: finished } = useProgress(lessonId)
  return (event: Event) => {
    if (missions[finished]?.done(event)) saveProgress(lessonId, { missions: finished + 1 })
  }
}

/** setTimeout that is cancelled when the lab closes. */
export function useTimers() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const active = timers.current
    return () => {
      active.forEach(clearTimeout)
      active.clear()
    }
  }, [])
  return useCallback((ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      run()
    }, ms)
    timers.current.add(timer)
  }, [])
}

export function Choice<T extends string | number>({ label, value, options, onChange, disabled }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; disabled?: boolean
}) {
  return (
    <label className="flex flex-wrap items-center justify-between gap-x-3">
      <span className="font-semibold">{label}</span>
      <select
        className="min-h-11 min-w-0 max-w-full rounded-lg border border-ink bg-panel px-2 text-base disabled:opacity-50"
        value={value} disabled={disabled}
        onChange={(e) => onChange(options[e.target.selectedIndex].value)}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}

export function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`flex min-h-11 items-center gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

export const primaryButton = 'btn bg-accent text-[#10223a] disabled:opacity-50'
export const plainButton = 'btn border border-ink disabled:opacity-40'

export interface Stat { label: string; value: string; bad?: boolean }
/** The main numbers of a lab, side by side. */
export const Stats = ({ items }: { items: Stat[] }) => (
  <dl className="grid grid-cols-3 gap-3 p-4 sm:p-6">
    {items.map((x) => (
      <div key={x.label} className="flex min-w-0 flex-col justify-between">
        <dt className="text-sm leading-tight text-muted">{x.label}</dt>
        <dd className={`font-display text-2xl font-semibold tabular-nums sm:text-4xl ${x.bad ? 'text-bad' : ''}`}>{x.value}</dd>
      </div>
    ))}
  </dl>
)

export function Slider({ id, label, value, text, min, max, step, onChange }: { id: string; label: string; value: number; text: string; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-3 font-semibold"><span>{label}</span><span className="tabular-nums">{text}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full" />
    </div>
  )
}
