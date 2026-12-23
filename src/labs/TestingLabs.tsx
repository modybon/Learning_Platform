import { useState } from 'react'
import {
  allReal, canTdd, catches, caught, doublesMissions, duration, faults, findings, groups, helpers, integrationMissions, journeys, links, mutants,
  parts, price, romanCode, romanTests, runTen, secondsOf, startTdd, tdd, tddMissions, unitMissions,
  type Broken, type Double, type Part, type Setup, type Suite, type Tdd, type TddAction, type TestRun,
} from '../sim/testing'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Stats, Toggle, useMissionCheck } from './shared'

const show = (p: ReturnType<typeof price>) => (p === 'error' ? 'an error' : p === 0 ? 'free' : `$${p}`)

/* Unit tests */

/** Position in the drawing. Every price group gets the same width, however many years it covers. */
const bounds = [[-10, 0], [0, 12], [6, 34], [18, 56], [65, 78], [110, 100]]
function place(age: number) {
  const i = Math.min(bounds.findLastIndex(([from]) => age >= from), bounds.length - 2)
  const [[a, x], [b, y]] = [bounds[i], bounds[i + 1]]
  return x + ((age - a) / (b - a)) * (y - x)
}

export function UnitTestLab({ lessonId }: { lessonId: string }) {
  const [ages, setAges] = useState<number[]>([])
  const [text, setText] = useState('30')
  const [ran, setRan] = useState(false)
  const check = useMissionCheck(lessonId, unitMissions)
  const age = /^-?\d{1,3}$/.test(text.trim()) ? Number(text) : NaN
  const valid = age >= -10 && age <= 110 && !ages.includes(age)
  const change = (next: number[]) => { setAges([...next].sort((a, b) => a - b)); setRan(false) }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={unitMissions} />
          <form className="border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); if (valid) change([...ages, age]) }}>
            <label htmlFor="age" className="font-semibold">Age to test</label>
            <div className="mt-1 flex gap-3">
              <input id="age" type="text" inputMode="text" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} className="min-h-11 w-24 rounded-lg border border-ink bg-panel px-3 text-lg tabular-nums" />
              <button type="submit" disabled={!valid} className={plainButton}>Add test</button>
            </div>
            <p className="mt-1 text-sm text-muted">{ages.includes(age) ? 'You already test this age.' : valid ? `The rules say: ${show(price(age))}` : 'A whole number from -10 to 110'}</p>
          </form>
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className={primaryButton} disabled={!ages.length || ran} onClick={() => { setRan(true); check(ages) }}>Run the tests</button>
            <button type="button" className={plainButton} disabled={!ages.length} onClick={() => change([])}>Remove all tests</button>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Tests', value: String(ages.length) },
        { label: 'Correct program', value: ran ? 'Passes' : '–' },
        { label: 'Broken versions caught', value: ran ? `${caught(ages)} of ${mutants.length}` : '–', bad: ran && caught(ages) < mutants.length },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Ticket prices by age</h3>
        <div className="relative mt-3 h-24" role="img" aria-label={groups.map((g) => `${g.name}: ${g.price}`).join(', ')}>
          {groups.map((g, i) => {
            const end = groups[i + 1]?.from ?? 110
            return (
              <div key={g.name} className="absolute top-0 h-14 overflow-hidden border-l-2 border-ink bg-panel px-1.5 py-1 leading-tight" style={{ left: `${place(g.from)}%`, width: `${place(end) - place(g.from)}%` }}>
                <strong className="text-sm sm:text-base">{g.price}</strong>
                <span className="block text-xs text-muted tabular-nums">{i < 3 ? `${g.from}–${end - 1}` : `${g.from}+`}</span>
              </div>
            )
          })}
          {ages.map((a) => <span key={a} className="absolute top-12 size-4 -translate-x-1/2 rounded-full border-2 border-[#10223a] bg-accent" style={{ left: `${place(a)}%` }} />)}
        </div>
        <ul aria-label="Your tests" className="flex min-h-11 flex-wrap gap-2">
          {ages.length === 0 && <li className="text-muted">No tests yet. Add an age to begin.</li>}
          {ages.map((a) => (
            <li key={a}><button type="button" aria-label={`Remove the test for age ${a}`} onClick={() => change(ages.filter((b) => b !== a))} className="flex min-h-11 items-center gap-2 rounded-lg border border-ink bg-panel px-3 text-sm font-semibold">{a}: {show(price(a))}<span aria-hidden>×</span></button></li>
          ))}
        </ul>
        <h3 className="mt-6 text-lg">Six broken versions of the program</h3>
        <ul aria-live="polite" className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {mutants.map((m, i) => {
            const hit = ran && catches(ages, m)
            const by = ages.find((a) => m.price(a) !== price(a))
            return (
              <li key={m.slip} className={`min-h-24 rounded-xl border-2 bg-panel p-3 ${hit ? 'border-good' : ran ? 'border-bad' : 'border-line'}`}>
                <div className="flex justify-between gap-2"><strong>Version {'ABCDEF'[i]}</strong><span className={`text-sm font-semibold ${hit ? 'text-good' : ran ? 'text-bad' : 'text-muted'}`}>{hit ? 'Caught' : ran ? 'Not noticed' : ''}</span></div>
                <p className="mt-1 text-sm">{hit ? <>{m.slip}<span className="block text-muted">Age {by} gave {show(m.price(by!))}.</span></> : <span className="text-muted">Something is wrong here.</span>}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </LabFrame>
  )
}

/* Integration tests */

const spots: Record<Part, { x: number; y: number }> = { page: { x: 16, y: 50 }, orders: { x: 50, y: 50 }, payment: { x: 84, y: 20 }, database: { x: 84, y: 80 } }
const clock = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min`)

export function IntegrationLab({ lessonId }: { lessonId: string }) {
  const [on, setOn] = useState<Suite[]>([])
  const [ran, setRan] = useState(false)
  const check = useMissionCheck(lessonId, integrationMissions)
  const found = findings(on)
  const set = (id: Suite, yes: boolean) => { setOn(yes ? [...on, id] : on.filter((s) => s !== id)); setRan(false) }
  const group = (title: string, items: { id: Suite; name: string }[]) => (
    <fieldset>
      <legend className="font-semibold">{title} <span className="font-normal text-muted">({clock(secondsOf(items[0].id))} each)</span></legend>
      {items.map((i) => <Toggle key={i.id} label={i.name} checked={on.includes(i.id)} onChange={(yes) => set(i.id, yes)} />)}
    </fieldset>
  )

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={integrationMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            {group('Unit tests', parts)}
            {group('Integration tests', links)}
            {group('Tests in the browser', journeys)}
          </div>
          <button type="button" className={`${primaryButton} mt-auto`} disabled={!on.length || ran} onClick={() => { setRan(true); check(on) }}>Run the tests</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Time for one run', value: clock(duration(on)), bad: duration(on) >= 480 },
        { label: 'Faults found', value: ran ? `${found.filter((f) => f !== 'missed').length} of 8` : '–', bad: ran && found.includes('missed') },
        { label: 'Exact place known', value: ran ? `${found.filter((f) => f === 'exact').length} of 8` : '–', bad: ran && found.some((f) => f !== 'exact') },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <div className="relative mx-auto h-56 max-w-xl" role="img" aria-label="The web page calls orders. Orders call payment and the database.">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {links.map(({ id, ends: [a, b] }) => (
              <line key={id} x1={spots[a].x} y1={spots[a].y} x2={spots[b].x} y2={spots[b].y} vectorEffect="non-scaling-stroke" stroke={on.includes(id) ? 'var(--accent)' : 'var(--muted)'} strokeWidth={on.includes(id) ? 6 : 2} />
            ))}
          </svg>
          {parts.map(({ id, name }) => (
            <div key={id} className={`absolute flex h-14 w-[29%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border-2 text-center text-sm font-semibold leading-tight sm:text-base ${on.includes(id) ? 'border-[#10223a] bg-accent text-[#10223a]' : 'border-ink bg-panel'}`} style={{ left: `${spots[id].x}%`, top: `${spots[id].y}%` }}>{name}</div>
          ))}
          {on.some((s) => s === 'buy' || s === 'return') && <div className="absolute inset-0 rounded-2xl border-4 border-dashed border-accent" />}
        </div>
        <p className="mt-2 text-center text-sm text-muted">Orange shows what your tests touch. A dashed frame means a test through the whole shop.</p>
        <h3 className="mt-6 text-lg">Eight faults are hidden in this shop</h3>
        <ul aria-live="polite" className="mt-3 grid gap-2">
          {faults.map((f, i) => {
            const state = ran ? found[i] : null
            const passed = on.includes('buy') ? 'Buying failed somewhere' : 'Returning failed somewhere'
            return (
              <li key={f.text} className={`flex min-h-12 flex-wrap items-center justify-between gap-x-4 rounded-lg border-l-4 bg-panel px-3 py-2 ${state === 'exact' ? 'border-good' : state === 'somewhere' ? 'border-accent' : state ? 'border-bad' : 'border-line'}`}>
                <span className={state === 'exact' ? 'font-semibold' : 'text-muted'}>{state === 'exact' ? f.text : state === 'somewhere' ? passed : `Fault ${i + 1}`}</span>
                <span className={`text-sm font-semibold ${state === 'exact' ? 'text-good' : state === 'missed' ? 'text-bad' : 'text-muted'}`}>{state === 'exact' ? 'Found' : state === 'somewhere' ? 'Place unknown' : state ? 'Not noticed' : 'Hidden'}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </LabFrame>
  )
}

/* Test doubles */

const doubleNames: Record<Double, string> = { real: 'the real one', stub: 'a stub', mock: 'a mock' }

export function DoublesLab({ lessonId }: { lessonId: string }) {
  const [setup, setSetup] = useState<Setup>(allReal)
  const [broken, setBroken] = useState<Broken>('nothing')
  const [run, setRun] = useState<TestRun | null>(null)
  const check = useMissionCheck(lessonId, doublesMissions)
  const good = run?.passed.filter(Boolean).length ?? 0
  const verdict = !run ? 'The test buys a pair of shoes for $20 and expects a price of $18, because it is a weekday.'
    : broken === 'nothing' ? (good === 10 ? 'All ten runs passed. The code is correct, and the test says so.' : `The code is correct, but ${10 - good} of 10 runs failed. Can you trust this test?`)
    : good === 0 ? 'The code is broken, and the test noticed it every time.' : good === 10 ? 'The code is broken, and the test did not notice.' : 'Some runs failed. Is it the broken code, or something else?'

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={doublesMissions} />
          <div className="border-t border-line pt-4">
            <Choice label="Break the code" value={broken} options={[{ value: 'nothing', label: 'No, it is correct' }, { value: 'mail', label: 'Forget the email' }, { value: 'price', label: 'Wrong price' }]} onChange={(b) => { setBroken(b); setRun(null) }} />
          </div>
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className={primaryButton} onClick={() => { const r = runTen(setup, broken); setRun(r); check({ setup, broken, run: r }) }}>Run the test 10 times</button>
            <button type="button" className={plainButton} onClick={() => { setSetup(allReal); setBroken('nothing'); setRun(null) }}>Reset</button>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Money really charged', value: run ? `$${run.charged}` : '–', bad: !!run?.charged },
        { label: 'Emails really sent', value: run ? String(run.mails) : '–', bad: !!run?.mails },
        { label: 'Time for ten runs', value: run ? `${run.seconds} s` : '–', bad: !!run && run.seconds > 1 },
      ]} />
      <div aria-live="polite" className="border-t border-line p-4 sm:px-6">
        <p className="min-h-14 font-semibold">{verdict}</p>
        <ol aria-label="Ten runs" className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {Array.from({ length: 10 }, (_, i) => {
            const day = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue'][Math.floor(i / 2)]
            const ok = run?.passed[i]
            return <li key={i} className={`rounded-lg border-2 py-1 text-center text-sm ${!run ? 'border-line text-muted' : ok ? 'border-good font-semibold text-good' : 'border-bad font-semibold text-bad'}`}>{day}<span className="block">{!run ? '–' : ok ? 'Pass' : 'Fail'}</span></li>
          })}
        </ol>
      </div>
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">What the checkout works with in the test</h3>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {helpers.map((h) => (
            <li key={h.id} className={`rounded-xl border-2 bg-panel p-4 ${setup[h.id] === 'real' ? 'border-line' : 'border-dashed border-accent'}`}>
              <Choice label={h.name} value={setup[h.id]} options={h.options.map((o) => ({ value: o, label: doubleNames[o] }))} onChange={(d) => { setSetup({ ...setup, [h.id]: d }); setRun(null) }} />
              <p className="mt-2 text-sm text-muted">{h.about}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">A stub gives a fixed answer. A mock does too, and the test then checks that it was called correctly.</p>
      </div>
    </LabFrame>
  )
}

/* Test-driven development */

function advice(w: Tdd): { text: string; tone: string } {
  const red = w.tests - w.passing
  if (w.mess) return { text: 'You changed the structure while a test was failing. Is it red because of the missing feature or because of your change? You cannot tell. Take it back.', tone: 'text-bad' }
  if (w.note === 'no-need') return { text: 'All tests pass, so nothing asks for more code. Write the next test first.', tone: '' }
  if (w.note === 'too-early') return { text: 'The code is still so short that there is nothing to clean up.', tone: '' }
  if (red > 1) return { text: `Red: ${red} tests fail at once. Which one do you work on?`, tone: 'text-bad' }
  if (red === 1) return { text: 'Red: the new test fails. Write just enough code to make it pass.', tone: 'text-bad' }
  if (w.tests === 0) return { text: 'The function should turn numbers into Roman numerals. Nothing exists yet.', tone: '' }
  if (w.passing >= 4 && !w.clean) return { text: 'Green, but look at the ifs. Every special case adds another one.', tone: 'text-good' }
  return { text: w.passing === romanTests.length ? 'Green. All tests pass, and the bug is gone.' : w.clean ? 'Green, and the code is tidy.' : 'Green: all tests pass. What should it be able to do next?', tone: 'text-good' }
}

export function TddLab({ lessonId }: { lessonId: string }) {
  const [w, setW] = useState<Tdd>(startTdd)
  const check = useMissionCheck(lessonId, tddMissions)
  const act = (a: TddAction) => { const next = tdd(w, a); setW(next); check(next) }
  const { text, tone } = advice(w)
  const button = (a: TddAction, label: string, style = primaryButton) => <button type="button" className={style} disabled={!canTdd(w, a)} onClick={() => act(a)}>{label}</button>
  const phase = w.mess || w.tests > w.passing ? 0 : w.passing >= 4 && !w.clean ? 2 : w.passing ? 1 : -1

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={tddMissions} />
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            {button('test', 'Write the next test')}
            {button('code', 'Write just enough code')}
            {button('clean', 'Clean up the code')}
            {w.mess && button('undo', 'Take the change back', plainButton)}
            <button type="button" className={plainButton} onClick={() => setW(startTdd)}>Start again</button>
          </div>
        </>
      }
    >
      <ol aria-label="Rhythm" className="grid grid-cols-3 gap-2 p-4 sm:px-6">
        {['Red', 'Green', 'Refactor'].map((name, i) => (
          <li key={name} aria-current={phase === i ? 'step' : undefined} className={`rounded-lg border-2 py-2 text-center font-display text-lg font-semibold ${phase !== i ? 'border-line text-muted' : i === 0 ? 'border-bad text-bad' : i === 1 ? 'border-good text-good' : 'border-[#10223a] bg-accent text-[#10223a]'}`}>{name}</li>
        ))}
      </ol>
      <p aria-live="polite" className={`min-h-20 border-t border-line p-4 font-semibold sm:px-6 ${tone}`}>{text}</p>
      <div className="grid flex-1 content-start gap-5 bg-soft p-4 sm:p-6">
        <div>
          <h3 className="text-lg">Tests</h3>
          <ul className="mt-2 grid gap-2">
            {w.tests === 0 && <li className="text-muted">No tests yet.</li>}
            {romanTests.slice(0, w.tests).map(([n, t], i) => {
              const ok = i < w.passing && !w.mess
              return (
                <li key={n} className={`flex min-h-11 items-center justify-between gap-3 rounded-lg border-l-4 bg-panel px-3 ${ok ? 'border-good' : 'border-bad'}`}>
                  <code className="font-mono text-sm sm:text-base">roman({n}) → {t}</code><span className={`text-sm font-semibold ${ok ? 'text-good' : 'text-bad'}`}>{ok ? 'Passes' : 'Fails'}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div>
          <h3 className="text-lg">Code</h3>
          <pre className="mt-2 min-h-52 overflow-x-auto rounded-xl bg-[#10223a] p-4 font-mono text-sm leading-relaxed text-[#eaf3fa]">{`function roman(n) {\n${romanCode(w).split('\n').map((l) => `  ${l}`).join('\n')}\n}`}</pre>
        </div>
      </div>
    </LabFrame>
  )
}
