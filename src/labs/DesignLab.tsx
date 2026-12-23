import { useMemo, useState } from 'react'
import { DesignBoard } from '../components/DesignBoard'
import { useProgress } from '../progress'
import {
  costOf, emptyDesign, judge, kinds, linked, MAX_COUNT, MAX_FOLLOWERS, MAX_SHARDS, missionsOf, parts,
  type Design, type Kind, type Place, type Report, type Study,
} from '../sim/design'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, useMissionCheck, useTimers } from './shared'

const keyOf = (id: string) => `system-design-lab:design:${id}`

function loadDesign<Load>(study: Study<Load>): Design {
  const design = emptyDesign(study)
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(study.id)) ?? 'null') as Partial<Design> | null
    if (!saved) return design
    for (const kind of study.palette) {
      const p = saved.parts?.[kind]
      if (p) design.parts[kind] = { ...p, count: Math.min(MAX_COUNT, Math.max(1, Number(p.count) || 1)), followers: Math.min(MAX_FOLLOWERS, Math.max(0, Number(p.followers) || 0)) }
    }
    const known = (p: Place) => p === 'users' || !!design.parts[p]
    design.links = (saved.links ?? []).filter(([a, b]) => known(a) && known(b))
    if (study.choice.options.some((o) => o.value === saved.choice)) design.choice = saved.choice!
  } catch {
    // Blocked or damaged storage: start with an empty board.
  }
  return design
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  const button = 'size-11 rounded-lg border border-ink text-xl font-semibold disabled:opacity-40'
  return (
    <div className="flex items-center gap-3">
      <span className="font-semibold">{label}</span>
      <button type="button" className={button} disabled={value <= min} aria-label={`Fewer: ${label}`} onClick={() => onChange(value - 1)}>−</button>
      <output className="min-w-6 text-center text-lg font-semibold tabular-nums">{value}</output>
      <button type="button" className={button} disabled={value >= max} aria-label={`More: ${label}`} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}

function Inspector({ design, selected, onChange, onLink, onRemove }: {
  design: Design; selected: Place; onChange: (kind: Kind, change: { count?: number; followers?: number }) => void; onLink: (a: Place, b: Place) => void; onRemove: (kind: Kind) => void
}) {
  const placed = selected === 'users' ? undefined : design.parts[selected]
  const others = (['users', ...kinds] as Place[]).filter((p) => p !== selected && (p === 'users' || design.parts[p]))
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 flex-1 basis-64">
          <h3 className="text-lg">{selected === 'users' ? 'Users' : parts[selected].name}</h3>
          <p className="mt-1 text-sm text-muted">{selected === 'users' ? 'The people who use your service.' : `${parts[selected].about} $${parts[selected].price} a month${selected === 'db' ? ' for each copy of each shard' : parts[selected].many ? ' each' : ''}.`}</p>
        </div>
        {selected !== 'users' && <button type="button" className={plainButton} onClick={() => onRemove(selected)}>Remove</button>}
      </div>
      {placed && selected !== 'users' && parts[selected].many && (
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-3">
          <Stepper label={selected === 'db' ? 'Shards' : 'Number'} value={placed.count} min={1} max={selected === 'db' ? MAX_SHARDS : MAX_COUNT} onChange={(count) => onChange(selected, { count })} />
          {selected === 'db' && <Stepper label="Followers per shard" value={placed.followers} min={0} max={MAX_FOLLOWERS} onChange={(followers) => onChange(selected, { followers })} />}
        </div>
      )}
      {others.length > 0 && (
        <fieldset className="mt-4">
          <legend className="font-semibold">Connected to</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {others.map((other) => (
              <label key={other} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-panel px-3">
                <input type="checkbox" className="size-5 accent-accent" checked={linked(design, selected, other)} onChange={() => onLink(selected, other)} />
                {other === 'users' ? 'Users' : parts[other].name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  )
}

export function DesignLab<Load>({ lessonId, study }: { lessonId: string; study: Study<Load> }) {
  const missions = useMemo(() => missionsOf(study), [study])
  const check = useMissionCheck(lessonId, missions)
  const { missions: finished } = useProgress(lessonId)
  const after = useTimers()
  const [design, setDesign] = useState(() => loadDesign(study))
  const [selected, setSelected] = useState<Place | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ report: Report; stage: number; design: Design } | null>(null)

  const last = study.stages.length - 1
  const current = Math.min(finished, last)
  const stage = picked ?? current
  const { facts, budget, title, task } = study.stages[stage]
  const cost = costOf(design)
  const fresh = result?.design === design ? result : null
  const money = (n: number) => `$${n.toLocaleString('en-US')}`

  const change = (next: Design) => {
    setDesign(next)
    try {
      localStorage.setItem(keyOf(study.id), JSON.stringify(next))
    } catch {
      // The design still works until the page is closed.
    }
  }
  const add = (kind: Kind) => {
    change({ ...design, parts: { ...design.parts, [kind]: { count: 1, followers: 0 } } })
    setSelected(kind)
  }
  const remove = (kind: Kind) => {
    const { [kind]: _, ...rest } = design.parts
    change({ ...design, parts: rest, links: design.links.filter((l) => !l.includes(kind)) })
    setSelected(null)
  }
  const connect = (a: Place, b: Place) => { if (!linked(design, a, b)) change({ ...design, links: [...design.links, [a, b]] }) }
  const toggleLink = (a: Place, b: Place) => {
    if (linked(design, a, b)) change({ ...design, links: design.links.filter((l) => !(l.includes(a) && l.includes(b))) })
    else connect(a, b)
  }
  const send = () => {
    setSending(true)
    setSelected(null)
    after(1400, () => {
      const report = judge(study, stage, design)
      setSending(false)
      setResult({ report, stage, design })
      check({ stage, passed: report.passed })
    })
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={missions} />
          {finished > 0 && (
            <div className="border-t border-line pt-4">
              <Choice label="Stage" value={stage} disabled={sending} options={study.stages.slice(0, current + 1).map((s, i) => ({ value: i, label: `${i + 1}. ${s.title}` }))} onChange={(i) => { setPicked(i === current ? null : i); setResult(null) }} />
              {stage !== current && <p className="mt-2 text-sm text-muted">{title}: {task}</p>}
            </div>
          )}
          <section className="border-t border-line pt-4">
            <h3 className="text-lg">Add a part</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {study.palette.map((k) => (
                <button key={k} type="button" disabled={!!design.parts[k] || sending} onClick={() => add(k)} className="min-h-11 rounded-lg border border-ink px-3 text-[15px] font-semibold hover:bg-soft disabled:border-line disabled:font-normal disabled:text-muted">
                  {parts[k].name}
                </button>
              ))}
            </div>
          </section>
          <fieldset className="border-t border-line pt-4" disabled={sending}>
            <Choice label={study.choice.label} value={design.choice} options={study.choice.options} onChange={(choice) => change({ ...design, choice })} />
          </fieldset>
          <p className="flex justify-between gap-3 border-t border-line pt-4 font-semibold">
            <span>Monthly cost</span>
            <span className={`tabular-nums ${cost > budget ? 'text-bad' : ''}`}>{money(cost)} of {money(budget)}</span>
          </p>
          <button type="button" className={primaryButton} disabled={sending} onClick={send}>{sending ? 'Sending traffic' : 'Send traffic'}</button>
          <button type="button" className={plainButton} disabled={sending} onClick={() => { change(emptyDesign(study)); setSelected(null); setResult(null) }}>Clear the board</button>
        </>
      }
    >
      <section className="p-4 sm:px-6">
        <h3 className="text-lg">What the system must handle</h3>
        <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
          {facts.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>
      <div className="relative bg-[#e6f4fc] dark:bg-[#0e1d30]">
        <DesignBoard design={design} selected={selected} busy={fresh?.report.busy ?? null} running={sending} onSelect={(p) => !sending && setSelected(p)} onConnect={(a, b) => !sending && connect(a, b)} onMove={(kind, x, y) => { const p = design.parts[kind]; if (p) { const next = { ...design, parts: { ...design.parts, [kind]: { ...p, x, y } } }; change(next); if (fresh) setResult({ ...fresh, design: next }) } }} />
      </div>
      <div className="grow border-t border-line p-4 sm:px-6">
        {result && !selected && (
          <section aria-live="polite">
            <h3 className={`text-xl ${result.report.passed ? 'text-good' : 'text-bad'}`}>
              {result.report.passed ? `Your design passed: ${study.stages[result.stage].title}` : fresh ? 'Not there yet' : 'The last test, before your changes'}
            </h3>
            <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {result.report.checks.map((c) => (
                <li key={c.text} className={`border-l-4 pl-3 ${c.ok ? 'border-good' : 'border-bad'}`}>
                  <strong>{c.text}</strong> <span className={`text-sm font-semibold ${c.ok ? 'text-good' : 'text-bad'}`}>{c.ok ? 'Passed' : 'Failed'}</span>
                  <p className="text-sm text-muted">{c.detail}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        {selected
          ? <Inspector design={design} selected={selected} onLink={toggleLink} onRemove={remove} onChange={(kind, c) => change({ ...design, parts: { ...design.parts, [kind]: { ...design.parts[kind]!, ...c } } })} />
          : !result && <p className="text-muted">Add parts, then connect them: drag from an orange dot to another part, or select a part and tick its connections. Send traffic to test your design.</p>}
        {selected && result && <button type="button" className={`${plainButton} mt-4`} onClick={() => setSelected(null)}>Show the test results</button>}
      </div>
    </LabFrame>
  )
}
