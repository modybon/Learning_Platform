import { useMemo, useState } from 'react'
import { useProgress } from '../progress'
import {
  agileMissions, BUDGET, CAPACITY, costOf, debtMissions, estimationMissions, explored, finishedIn, followPlan, history, kept, known, learnedAreas,
  likelySum, MAX_QUESTIONS, needs, open, PAYMENT, questions, requirementsMissions, RUNS, simulate, sizeOf, sprint, SPRINTS, startProduct, stories,
  tasks, unmet, urgent, URGENT, valueOf, WEEKS, wishes, type EstimateEvent, type Need, type Product, type RequirementsEvent, type Week,
} from '../sim/planning'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Slider, Stats, Toggle, useMissionCheck } from './shared'

/* Requirements */

type View = 'build' | 'ask' | 'word'
const views: { value: View; label: string }[] = [{ value: 'build', label: 'Build it' }, { value: 'ask', label: 'Interview' }, { value: 'word', label: 'Wording' }]
const viewFor: View[] = ['build', 'ask', 'word', 'build']

export function RequirementsLab({ lessonId }: { lessonId: string }) {
  const { missions: finished } = useProgress(lessonId)
  const check = useMissionCheck<RequirementsEvent>(lessonId, requirementsMissions)
  const [view, setView] = useState<View>(viewFor[finished] ?? 'build')
  const [asked, setAsked] = useState<number[]>(finished >= 2 ? [1, 3, 4, 5, 7] : [])
  const [picks, setPicks] = useState<number[]>(wishes.map(() => -1))
  const [worded, setWorded] = useState(false)
  const [plan, setPlan] = useState<Need[]>(['book'])
  const [built, setBuilt] = useState(false)
  const found = known(asked)
  const cost = costOf(plan)
  const missing = unmet(plan)
  const wanted = viewFor[finished]

  const ask = (q: number) => {
    const next = [...asked, q]
    setAsked(next)
    setBuilt(false)
    check({ kind: 'ask', asked: next })
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={requirementsMissions} />
          {wanted && wanted !== view && <button type="button" className={primaryButton} onClick={() => setView(wanted)}>Open “{views.find((v) => v.value === wanted)!.label}”</button>}
          <div className="border-t border-line pt-4"><Choice label="Show" value={view} options={views} onChange={setView} /></div>
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            {view === 'build' && <button type="button" className={primaryButton} disabled={!plan.length || cost > BUDGET || built} onClick={() => { setBuilt(true); check({ kind: 'build', asked, built: plan }) }}>Build it</button>}
            {view === 'word' && <button type="button" className={primaryButton} disabled={picks.includes(-1) || worded} onClick={() => { setWorded(true); check({ kind: 'word', picks }) }}>Check the wording</button>}
            {view === 'ask' && <button type="button" className={plainButton} disabled={!asked.length} onClick={() => { setAsked([]); setPlan(['book']); setBuilt(false) }}>Start the interview again</button>}
          </div>
        </>
      }
    >
      <div className="border-b border-line p-4 sm:px-6">
        <p className="text-sm text-muted">The owner of a hair salon says:</p>
        <p className="font-display text-2xl font-semibold">“Customers should be able to book online.”</p>
      </div>
      <div className="flex-1 bg-soft p-4 sm:p-6">
        {view === 'ask' && (
          <>
            <p className="font-semibold">Questions left: {MAX_QUESTIONS - asked.length}</p>
            <ul className="mt-3 grid gap-2" aria-live="polite">
              {questions.map((q, i) => asked.includes(i) ? (
                <li key={i} className={`rounded-lg border-l-4 bg-panel px-4 py-3 ${needs.some((n) => n.must && n.id === q.reveals) ? 'border-good' : 'border-line'}`}>
                  <p className="text-sm text-muted">{q.text}</p>
                  <p className="font-semibold">“{q.answer}”</p>
                  <p className="text-sm">{!q.reveals ? 'You learned nothing new.' : needs.find((n) => n.id === q.reveals)!.must ? 'A real problem to solve.' : 'A polite yes. Does the salon need it?'}</p>
                </li>
              ) : (
                <li key={i}><button type="button" disabled={asked.length >= MAX_QUESTIONS} onClick={() => ask(i)} className="min-h-12 w-full rounded-lg border border-ink bg-panel px-4 py-2 text-left font-semibold hover:border-accent disabled:opacity-40">{q.text}</button></li>
              ))}
            </ul>
          </>
        )}
        {view === 'word' && (
          <div className="grid gap-6">
            {wishes.map((w, i) => (
              <fieldset key={w.vague}>
                <legend className="mb-2 text-lg font-semibold">{w.vague}</legend>
                <div className="grid gap-2">
                  {w.options.map((o, k) => {
                    const on = picks[i] === k
                    return (
                      <label key={o} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-2 bg-panel px-3 py-2 ${on && worded ? (k === w.answer ? 'border-good' : 'border-bad') : on ? 'border-ink' : 'border-transparent'}`}>
                        <input type="radio" name={`wish-${i}`} checked={on} onChange={() => { setPicks(picks.map((p, j) => (j === i ? k : p))); setWorded(false) }} className="size-5 shrink-0 accent-accent" />
                        <span>{o}{on && worded && <span className={`block text-sm font-semibold ${k === w.answer ? 'text-good' : 'text-bad'}`}>{k === w.answer ? 'Everyone would check this in the same way.' : w.notes[k]}</span>}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        )}
        {view === 'build' && (
          <>
            <p className={`font-semibold ${cost > BUDGET ? 'text-bad' : ''}`}>{cost} of {BUDGET} days used</p>
            <ul className="mt-3 grid gap-2">
              {needs.filter((n) => found.includes(n.id)).map((n) => (
                <li key={n.id} className="flex items-center justify-between gap-3 rounded-lg bg-panel px-4 py-1">
                  <Toggle label={n.feature} checked={plan.includes(n.id)} onChange={(yes) => { setPlan(yes ? [...plan, n.id] : plan.filter((p) => p !== n.id)); setBuilt(false) }} />
                  <span className="shrink-0 text-sm text-muted">{n.cost} days</span>
                </li>
              ))}
            </ul>
            <div aria-live="polite" className="mt-5">
              {built ? (
                <>
                  <h3 className={`text-xl ${missing.length ? 'text-bad' : 'text-good'}`}>{missing.length ? `After a month, ${missing.length === 1 ? 'one thing goes' : `${missing.length} things go`} wrong` : 'After a month, the salon runs on it'}</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5">{missing.map((n) => <li key={n.id}>{n.without}</li>)}</ul>
                </>
              ) : <p className="text-muted">{found.length === 1 ? 'This is all you know so far.' : 'Choose what to build. You learned about these in the interview.'}</p>}
            </div>
          </>
        )}
      </div>
    </LabFrame>
  )
}

/* Estimation */

export function EstimationLab({ lessonId }: { lessonId: string }) {
  const [on, setOn] = useState(tasks.map(() => true))
  const [spike, setSpike] = useState(false)
  const [promise, setPromise] = useState(19)
  const [result, setResult] = useState<EstimateEvent | null>(null)
  const check = useMissionCheck(lessonId, estimationMissions)
  const runs = useMemo(() => simulate(on, spike), [on, spike])
  const count = (day: number) => runs.filter((d) => d === day).length
  const range = Array.from({ length: 36 }, (_, i) => i + 6)
  const top = Math.max(...range.map(count))
  const change = (run: () => void) => { run(); setResult(null) }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={estimationMissions} />
          <div className="border-t border-line pt-4">
            <Slider id="promise" label="Promise" value={promise} text={`Day ${promise}`} min={10} max={40} step={1} onChange={(p) => change(() => setPromise(p))} />
            <Toggle label="Try out payment for a day first" checked={spike} onChange={(s) => change(() => setSpike(s))} />
          </div>
          <button type="button" className={`${primaryButton} mt-auto`} disabled={!!result} onClick={() => { const e = { on, spike, promise, kept: kept(runs, promise) }; setResult(e); check(e) }}>Simulate 1,000 projects</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Likely days added up', value: String(likelySum(on, spike)) },
        { label: 'You promise day', value: String(promise) },
        { label: 'Promises kept', value: result ? `${Math.round(result.kept * 100)}%` : '–', bad: !!result && result.kept < 0.8 },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">When {RUNS.toLocaleString('en-US')} projects like this one are done</h3>
        <div className="mt-3 flex h-44 items-end gap-px" role="img" aria-label={result ? `${Math.round(result.kept * 100)}% are done by day ${promise}. The last one takes until day ${runs.at(-1)}.` : 'Not simulated yet'}>
          {range.map((d) => (
            <div key={d} className={`relative flex h-full flex-1 items-end ${d === promise ? 'border-r-2 border-ink' : ''}`}>
              {result && <div className={`w-full rounded-t-sm ${d <= promise ? 'bg-good' : 'bg-bad'}`} style={{ height: `${(count(d) / top) * 100}%` }} />}
            </div>
          ))}
        </div>
        <div className="flex justify-between border-t-2 border-ink pt-1 text-sm text-muted"><span>Day 6</span><span>Day 41</span></div>
        <p aria-live="polite" className="mt-2 min-h-12">{result ? <>Blue projects were done by day {promise}, and red ones were late. The slowest needed {runs.at(-1)} days.</> : <span className="text-muted">The line marks your promise. Simulate to see how the projects turn out.</span>}</p>
        <h3 className="mt-5 text-lg">Tasks</h3>
        <ul className="mt-3 grid gap-2">
          {tasks.map((t, i) => {
            const now = i === PAYMENT && spike ? explored : t
            return (
              <li key={t.name} className={`grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-x-4 rounded-lg bg-panel px-3 py-1 ${on[i] ? '' : 'opacity-60'}`}>
                {t.must ? <span className="flex min-h-11 flex-col justify-center leading-tight">{t.name}<span className="text-xs text-muted">Has to be there</span></span> : <Toggle label={t.name} checked={on[i]} onChange={(yes) => change(() => setOn(on.map((o, k) => (k === i ? yes : o))))} />}
                <span>
                  <span className="relative block h-3 rounded-full bg-soft">
                    <span className="absolute inset-y-0 rounded-full bg-accent transition-all duration-500" style={{ left: `${now.best * 5}%`, right: `${100 - now.worst * 5}%` }} />
                    <span className="absolute -inset-y-1 w-1 rounded bg-ink" style={{ left: `${now.likely * 5}%` }} />
                  </span>
                  <span className="mt-1 block text-xs text-muted sm:text-sm">{now.best} to {now.worst} days, likely {now.likely}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </LabFrame>
  )
}

/* Agile */

export function AgileLab({ lessonId }: { lessonId: string }) {
  const [p, setP] = useState<Product>(startProduct)
  const [picked, setPicked] = useState<number[]>([])
  const check = useMissionCheck(lessonId, agileMissions)
  const act = (next: Product) => { setP(next); setPicked([]); check(next) }
  const size = picked.reduce((sum, id) => sum + sizeOf(id), 0)
  const seen = learnedAreas(p)
  const over = p.sprints.length === SPRINTS
  const nameOf = (id: number) => (id === URGENT ? urgent.name : stories[id].name)
  const last = p.sprints.at(-1)
  const items = open(p)

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={agileMissions} />
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            {!over && <p className={`font-semibold tabular-nums ${size > CAPACITY ? 'text-bad' : ''}`}>Sprint {p.sprints.length + 1}: {size} of {CAPACITY} points{size > CAPACITY && ', more than the team can do'}</p>}
            <button type="button" className={primaryButton} disabled={over || !picked.length} onClick={() => act(sprint(p, picked))}>Start the sprint</button>
            <button type="button" className={plainButton} disabled={p.sprints.length > 0} onClick={() => act(followPlan())}>Plan all four sprints now</button>
            <button type="button" className={plainButton} disabled={!p.sprints.length} onClick={() => { setP(startProduct); setPicked([]) }}>Start again</button>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Sprints done', value: `${p.sprints.length} of ${SPRINTS}` },
        { label: 'Value for customers', value: String(valueOf(p)) },
        { label: 'Items finished', value: String(finishedIn(p).length) },
      ]} />
      <ol className="grid grid-cols-2 gap-2 border-t border-line p-4 sm:grid-cols-4 sm:px-6">
        {Array.from({ length: SPRINTS }, (_, i) => {
          const s = p.sprints[i]
          return (
            <li key={i} className={`min-h-28 rounded-xl border-2 p-3 text-sm ${s ? (s.overloaded ? 'border-bad' : 'border-good') : 'border-dashed border-line text-muted'}`}>
              <strong className="font-display text-base">Sprint {i + 1}</strong>
              {s && <span className="float-right font-semibold tabular-nums">+{s.value}</span>}
              {s?.picked.map((id) => <span key={id} className={`block leading-snug ${s.finished.includes(id) ? '' : 'text-bad line-through'}`}>{nameOf(id)}</span>)}
            </li>
          )
        })}
      </ol>
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <p aria-live="polite" className="min-h-12 font-semibold">
          {over ? `The four sprints are over. Customers got ${valueOf(p)} points of value.`
            : last?.overloaded ? 'The team jumped between too many things and finished less than usual.'
            : p.sprints.length === 2 ? 'Something came up: a new privacy law. It is worth 12 points, but only in the next sprint.'
            : last ? 'Users tried what you finished. Their answers show the real value of similar items.'
            : 'Nobody has used anything yet, so every value is a guess.'}
        </p>
        <h3 className="mt-3 text-lg">Backlog</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {items.map((id) => {
            const story = id === URGENT ? null : stories[id]
            const real = !story || seen.has(story.area) || over
            const on = picked.includes(id)
            return (
              <li key={id}>
                <button type="button" aria-pressed={on} disabled={over} onClick={() => setPicked(on ? picked.filter((x) => x !== id) : [...picked, id])} className={`flex min-h-16 w-full items-center justify-between gap-3 rounded-lg border-2 bg-panel px-3 py-2 text-left ${on ? 'border-accent' : id === URGENT ? 'border-bad' : 'border-transparent'}`}>
                  <span><strong className="block leading-tight">{nameOf(id)}</strong><span className="text-sm text-muted">{story ? story.area : 'Urgent'}, {sizeOf(id)} points of work</span></span>
                  <span className={`shrink-0 text-right text-sm ${real ? 'font-semibold text-good' : 'text-muted'}`}><span className="block font-display text-2xl leading-none tabular-nums">{!story ? urgent.value : real ? story.real : story.guess}</span>{real ? 'value' : 'guess'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </LabFrame>
  )
}

/* Technical debt */

const weekNames: Record<Week, string> = { quick: 'Quick', clean: 'Clean', repay: 'Repay' }

export function DebtLab({ lessonId }: { lessonId: string }) {
  const [weeks, setWeeks] = useState<Week[]>([])
  const check = useMissionCheck(lessonId, debtMissions)
  const points = history(weeks)
  const now = points[points.length - 1]
  const over = weeks.length === WEEKS
  const add = (w: Week) => { const next = [...weeks, w]; setWeeks(next); check(next) }
  const fmt = (n: number) => String(Math.round(n * 10) / 10)
  const x = (i: number) => (i / WEEKS) * 100
  const y = (f: number) => 100 - (f / 52) * 100
  const cleanLine = `0,100 100,${y(48)}`

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={debtMissions} />
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            <p className="font-semibold">{over ? 'The 12 weeks are over.' : `How do you work in week ${weeks.length + 1}?`}</p>
            <button type="button" className={primaryButton} disabled={over} onClick={() => add('quick')}>Quick: {fmt(6 * now.speed)} features, debt grows</button>
            <button type="button" className={primaryButton} disabled={over} onClick={() => add('clean')}>Clean: {fmt(4 * now.speed)} features</button>
            <button type="button" className={primaryButton} disabled={over || now.debt === 0} onClick={() => add('repay')}>Repay: no features, debt −2</button>
            <button type="button" className={plainButton} disabled={!weeks.length} onClick={() => setWeeks(weeks.slice(0, -1))}>Go back one week</button>
            <button type="button" className={plainButton} disabled={!weeks.length} onClick={() => setWeeks([])}>Start again</button>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Features', value: fmt(now.features) },
        { label: 'Debt', value: String(now.debt), bad: now.debt > 2 },
        { label: 'Speed', value: `${Math.round(now.speed * 100)}%`, bad: now.speed < 0.75 },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Features over time</h3>
        <div className="relative mt-3 h-52 border-b-2 border-l-2 border-ink">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" role="img" aria-label={`${fmt(now.features)} features after ${weeks.length} weeks`}>
            <polyline points={cleanLine} fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
            <polyline points={points.map((p, i) => `${x(i)},${y(p.features)}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#10223a] bg-accent" style={{ left: `${x(weeks.length)}%`, top: `${y(now.features)}%` }} />
          <span className="absolute left-2 top-1 text-sm text-muted">Dashed: always clean</span>
        </div>
        <ol aria-label="Your weeks" className="mt-4 grid grid-cols-6 gap-1.5 lg:grid-cols-12">
          {Array.from({ length: WEEKS }, (_, i) => {
            const w = weeks[i]
            return (
              <li key={i} className={`flex min-h-16 flex-col items-center justify-center rounded-lg border-2 text-xs ${w === 'quick' ? 'border-bad' : w === 'clean' ? 'border-good' : w ? 'border-accent' : 'border-dashed border-line text-muted'}`}>
                {i + 1}<strong className="text-[13px]">{w ? weekNames[w] : '–'}</strong>
              </li>
            )
          })}
        </ol>
        <p className="mt-4 text-sm text-muted">Each point of debt takes away 10% of your speed, down to 20%.</p>
      </div>
    </LabFrame>
  )
}
