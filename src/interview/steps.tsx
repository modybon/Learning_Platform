import { useState, type ReactNode } from 'react'
import { DesignBoard } from '../components/DesignBoard'
import { QuestionCard } from '../components/QuestionCard'
import { isAnswered, isCorrect, layoutOf, parseNumber, type Answer } from '../content/quiz'
import { Inspector } from '../labs/DesignLab'
import { Choice, LabFrame, plainButton, primaryButton, useTimers } from '../labs/shared'
import { checkLines } from '../sim/codeReading'
import { costOf, judge, parts, toggledLink, withLink, withoutPart, withPart, type Design, type Place, type Report } from '../sim/design'
import { CodeEditor } from './CodeEditor'
import type { CheckResult, CodeCheck } from './runCode'
import { runSafely } from './runner'
import { closeEnough, designScore, MAX_ASKS, type CodeInterview, type DesignInterview, type Interview, type Part } from './types'

const TRIES = 3
const card = 'rounded-2xl bg-panel p-4 text-ink sm:p-6'
const money = (n: number) => `$${n.toLocaleString('en-US')}`

export const Says = ({ children }: { children: ReactNode }) => (
  <div className="mb-6 max-w-[70ch]">
    <p className="text-sm font-semibold">The interviewer says:</p>
    <p className="mt-1 text-xl leading-snug">{children}</p>
  </div>
)

const Notes = ({ facts }: { facts: string[] }) => (
  <section className={card}>
    <h3 className="text-lg">Your notes</h3>
    {facts.length === 0 ? <p className="mt-1 text-muted">Nothing yet.</p> : <ul className="mt-2 list-disc space-y-1 pl-5">{facts.map((f) => <li key={f}>{f}</li>)}</ul>}
  </section>
)

export function ClarifyStep({ interview, onDone }: { interview: Interview; onDone: (part: Omit<Part, 'name' | 'weight'>) => void }) {
  const [asked, setAsked] = useState<number[]>([])
  // The order in the file puts the useful questions first.
  const [order] = useState(() => layoutOf({ kind: 'many', prompt: '', why: '', options: interview.asks.map((a) => a.question), answers: [] }))
  const [over, setOver] = useState(false)
  const useful = interview.asks.filter((a) => a.fact)
  const missed = useful.filter((a) => !asked.includes(interview.asks.indexOf(a)))
  const left = MAX_ASKS - asked.length
  return (
    <>
      <Says>{over && missed.length > 0 ? 'You did not ask about everything you need. Let me add that.' : over ? 'Good questions. You know what you need.' : `“${interview.opening}”`}</Says>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {over ? (
          <section className={card}>
            <h2 className="text-2xl">{missed.length > 0 ? 'What you did not ask' : 'You found out everything'}</h2>
            <ul className="mt-3 space-y-4">
              {missed.map((a) => <li key={a.question} className="border-l-4 border-bad pl-3"><p className="text-sm text-muted">{a.question}</p><p className="font-semibold">“{a.answer}”</p></li>)}
            </ul>
            <button type="button" className={`${primaryButton} mt-5`} onClick={() => onDone({ score: (useful.length - missed.length) / useful.length, notes: missed.length ? [`Not asked: ${missed.map((a) => `“${a.question}”`).join(' ')}`] : ['You asked for everything that matters.'] })}>Continue</button>
          </section>
        ) : (
          <section className={card}>
            <h2 className="text-2xl">Ask before you begin</h2>
            <p className="mt-1">Choose the {MAX_ASKS} questions that matter most for your solution. {left === 0 ? 'You have asked them all.' : `${left} left.`}</p>
            <ul className="mt-4 space-y-2">
              {order.map((i) => {
                const a = interview.asks[i]
                return (
                  <li key={a.question}>
                    {asked.includes(i) ? (
                      <div className="border-l-4 border-good py-1 pl-3"><p className="text-sm text-muted">{a.question}</p><p className="font-semibold">“{a.answer}”</p></div>
                    ) : (
                      <button type="button" disabled={left === 0} onClick={() => setAsked([...asked, i])} className="min-h-11 w-full rounded-xl border-2 border-line px-4 py-2 text-left hover:border-ink disabled:text-muted disabled:hover:border-line">{a.question}</button>
                    )}
                  </li>
                )
              })}
            </ul>
            <button type="button" className={`${left === 0 ? primaryButton : plainButton} mt-5`} onClick={() => { setOver(true); window.scrollTo(0, 0) }}>I have no more questions</button>
          </section>
        )}
        <Notes facts={(over ? useful : interview.asks.filter((a, i) => asked.includes(i) && a.fact)).map((a) => a.fact!)} />
      </div>
    </>
  )
}

export function EstimateStep({ interview, onDone }: { interview: DesignInterview; onDone: (part: Omit<Part, 'name' | 'weight'>) => void }) {
  const [texts, setTexts] = useState(() => interview.estimates.map(() => ''))
  const values = texts.map(parseNumber)
  const submit = () => {
    const right = interview.estimates.map((e, i) => closeEnough(values[i], e.answer))
    onDone({
      score: right.filter(Boolean).length / right.length,
      notes: interview.estimates.map((e, i) => `${right[i] ? 'About right' : `You said ${values[i].toLocaleString('en-US')}, but it is about ${e.answer.toLocaleString('en-US')} ${e.unit}`}: ${e.why}`),
    })
  }
  return (
    <>
      <Says>“Before you draw anything: how big is this?”</Says>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form className={card} onSubmit={(e) => { e.preventDefault(); submit() }}>
          <h2 className="text-2xl">Estimate the size</h2>
          <p className="mt-1">Round as you like. Within 20% is good enough.</p>
          {interview.estimates.map((e, i) => (
            <label key={e.prompt} className="mt-5 block">
              <span className="font-semibold">{e.prompt}</span>
              <span className="mt-2 flex items-center gap-3">
                <input inputMode="decimal" autoComplete="off" value={texts[i]} onChange={(x) => setTexts(texts.map((t, j) => (j === i ? x.target.value : t)))} className="h-12 w-40 rounded-xl border-2 border-line bg-panel px-4 text-lg tabular-nums" />
                {e.unit}
              </span>
            </label>
          ))}
          <button type="submit" disabled={values.some(Number.isNaN)} className={`${primaryButton} mt-6`}>That is my estimate</button>
        </form>
        <Notes facts={interview.asks.flatMap((a) => a.fact ?? [])} />
      </div>
    </>
  )
}

export function DesignStep({ interview, stage, design, onDesign, onDone }: {
  interview: DesignInterview; stage: number; design: Design; onDesign: (design: Design) => void; onDone: (part: Omit<Part, 'name' | 'weight'>) => void
}) {
  const { study } = interview
  const { title, facts, budget } = study.stages[stage]
  const after = useTimers()
  const [selected, setSelected] = useState<Place | null>(null)
  const [sending, setSending] = useState(false)
  const [tries, setTries] = useState(0)
  const [result, setResult] = useState<{ report: Report; design: Design } | null>(null)
  const cost = costOf(design)
  const locked = sending || !!result?.report.passed || tries >= TRIES
  const change = (next: Design) => { if (!locked) onDesign(next) }
  const present = () => {
    setSending(true)
    setSelected(null)
    after(1400, () => {
      setSending(false)
      setTries(tries + 1)
      setResult({ report: judge(study, stage, design), design })
    })
  }
  const finish = () => {
    const checks = result?.report.checks ?? []
    const failed = checks.filter((c) => !c.ok)
    onDone({
      score: result ? designScore(result.report.passed, tries, (checks.length - failed.length) / checks.length) : 0,
      notes: !result ? ['You did not present a design.'] : failed.length ? failed.map((c) => `${c.text}: ${c.detail}`) : [tries === 1 ? 'Your design worked at the first attempt.' : `Your design worked at attempt ${tries}.`],
    })
  }
  return (
    <>
      <Says>{stage === 0 ? '“Now show me what you would build. Tell me when I should test it.”' : `“Your service is a success. ${title}: what do you change?”`}</Says>
      <LabFrame
        side={
          <>
            <section>
              <h2 className="text-xl">{title}</h2>
              <p className="mt-1">{TRIES} attempts. A later one earns fewer points.</p>
            </section>
            <section className="border-t border-line pt-4">
              <h3 className="text-lg">Add a part</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {study.palette.map((k) => (
                  <button key={k} type="button" disabled={!!design.parts[k] || locked} onClick={() => { change(withPart(design, k)); setSelected(k) }} className="min-h-11 rounded-lg border border-ink px-3 text-[15px] font-semibold hover:bg-soft disabled:border-line disabled:font-normal disabled:text-muted">{parts[k].name}</button>
                ))}
              </div>
            </section>
            <div className="border-t border-line pt-4">
              <Choice label={study.choice.label} value={design.choice} disabled={locked} options={study.choice.options} onChange={(choice) => change({ ...design, choice })} />
            </div>
            <p className="flex justify-between gap-3 border-t border-line pt-4 font-semibold"><span>Monthly cost</span><span className={`tabular-nums ${cost > budget ? 'text-bad' : ''}`}>{money(cost)} of {money(budget)}</span></p>
            {result?.report.passed || tries >= TRIES
              ? <button type="button" className={primaryButton} onClick={finish}>Continue</button>
              : (
                <>
                  <button type="button" className={primaryButton} disabled={sending || result?.design === design} onClick={present}>{sending ? 'Testing your design' : `Present the design (${TRIES - tries} left)`}</button>
                  <button type="button" className={plainButton} disabled={sending} onClick={finish}>Move on without passing</button>
                </>
              )}
          </>
        }
      >
        <section className="p-4 sm:px-6">
          <h3 className="text-lg">What you know</h3>
          <ul className="mt-1 flex flex-wrap gap-x-6 gap-y-1">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
        <div className="relative bg-[#e6f4fc] dark:bg-[#0e1d30]">
          <DesignBoard design={design} selected={selected} busy={result && result.design === design ? result.report.busy : null} running={sending} onSelect={(p) => !locked && setSelected(p)} onConnect={(a, b) => change(withLink(design, a, b))} onMove={(kind, x, y) => change(withPart(design, kind, { x, y }))} />
        </div>
        <div className="grow border-t border-line p-4 sm:px-6">
          {result && !selected && (
            <section aria-live="polite">
              <h3 className={`text-xl ${result.report.passed ? 'text-good' : 'text-bad'}`}>{result.report.passed ? '“That works. Well done.”' : tries >= TRIES ? '“Let us leave it there.”' : '“I see some problems.”'}</h3>
              <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {result.report.checks.map((c) => (
                  <li key={c.text} className={`border-l-4 pl-3 ${c.ok ? 'border-good' : 'border-bad'}`}><strong>{c.text}</strong> <span className={`text-sm font-semibold ${c.ok ? 'text-good' : 'text-bad'}`}>{c.ok ? 'Passed' : 'Failed'}</span><p className="text-sm text-muted">{c.detail}</p></li>
                ))}
              </ul>
            </section>
          )}
          {selected
            ? <Inspector design={design} selected={selected} onLink={(a, b) => change(toggledLink(design, a, b))} onRemove={(k) => { change(withoutPart(design, k)); setSelected(null) }} onChange={(k, c) => change(withPart(design, k, c))} />
            : !result && <p className="text-muted">Add parts, then drag from an orange dot to another part, or select a part and tick its connections. As in a real interview, nobody tells you which parts you need.</p>}
          {selected && result && <button type="button" className={`${plainButton} mt-4`} onClick={() => setSelected(null)}>Show the feedback</button>}
        </div>
      </LabFrame>
    </>
  )
}

const Results = ({ results }: { results: CheckResult[] }) => (
  <ul className="mt-3 space-y-3">
    {results.map((r) => (
      <li key={r.name} className={`border-l-4 pl-3 ${r.ok ? 'border-good' : 'border-bad'}`}>
        <strong>{r.name}</strong> <span className={`text-sm font-semibold ${r.ok ? 'text-good' : 'text-bad'}`}>{r.ok ? 'Passed' : 'Failed'}</span>
        {!r.ok && <p className="font-mono text-sm break-words text-muted">Expected {r.expected}<br />Got {r.got}</p>}
      </li>
    ))}
  </ul>
)

export function CodeStep({ interview, changed, code, onCode, onDone }: {
  interview: CodeInterview; changed: boolean; code: string; onCode: (code: string) => void; onDone: (part: Omit<Part, 'name' | 'weight'>) => void
}) {
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<{ list: CheckResult[]; code: string; final: boolean } | null>(null)
  // After the change, everything that worked before has to work still.
  const checks: CodeCheck[] = changed ? [...interview.checks.map((c) => ({ ...c, hidden: true })), ...interview.change.checks] : interview.checks
  const visible = checks.filter((c) => !c.hidden)
  const final = !!results?.final
  const run = async (all: boolean) => {
    setRunning(true)
    const list = await runSafely(code, all ? checks : visible)
    setRunning(false)
    setResults({ list, code, final: all })
  }
  const right = results?.list.filter((r) => r.ok).length ?? 0
  const finish = () => {
    const failed = results!.list.filter((r) => !r.ok)
    onDone({ score: right / checks.length, notes: failed.length ? failed.map((r) => `${r.name}: expected ${r.expected}, got ${r.got}`) : [`All ${checks.length} tests passed.`] })
  }
  // On small screens the task stands above the editor, otherwise beside it.
  const task = (
    <section>
      <h2 className="text-xl">{changed ? 'Change the code' : 'Write the code'}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
        {changed ? <li>Everything that worked before has to keep working.</li> : interview.rules.map((r) => <li key={r}>{r}</li>)}
        {interview.asks.flatMap((a) => (a.fact ? <li key={a.fact}>{a.fact}.</li> : []))}
      </ul>
    </section>
  )
  return (
    <>
      <Says>{changed ? `“Thank you. Now something has changed. ${interview.change.task}”` : '“Let us write it. Think about the special cases, because I will test those as well.”'}</Says>
      <LabFrame
        side={
          <>
            <div className="max-lg:hidden">{task}</div>
            <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
              {final ? (
                <button type="button" className={primaryButton} onClick={finish}>Continue</button>
              ) : (
                <>
                  <button type="button" className={plainButton} disabled={running} onClick={() => void run(false)}>{running ? 'Running' : `Run the ${visible.length} example tests`}</button>
                  <button type="button" className={primaryButton} disabled={running} onClick={() => void run(true)}>Hand in the code</button>
                  <p className="text-sm text-muted">You can hand in once. Then {checks.length - visible.length} hidden tests run as well.</p>
                </>
              )}
              {changed && !final && <button type="button" className="min-h-11 text-left font-semibold underline" onClick={() => { onCode(interview.solution); setResults(null) }}>Start from a working solution instead</button>}
            </div>
          </>
        }
      >
        <div className="p-4 sm:px-6 lg:hidden">{task}</div>
        <CodeEditor value={code} onChange={onCode} label="Your code" disabled={running || final} />
        <div className="grow p-4 sm:px-6" aria-live="polite">
          {results ? (
            <>
              <h3 className={`text-xl ${right === results.list.length ? 'text-good' : 'text-bad'}`}>{right} of {results.list.length} {final ? 'tests' : 'example tests'} passed</h3>
              {!final && results.code !== code && <p className="mt-1 text-sm text-muted">From before your last change.</p>}
              <Results results={results.list} />
            </>
          ) : <p className="text-muted">Tab indents. To leave the editor with the keyboard, press Escape and then Tab.</p>}
        </div>
      </LabFrame>
    </>
  )
}

export function ReviewStep({ interview, onDone }: { interview: CodeInterview; onDone: (part: Omit<Part, 'name' | 'weight'>) => void }) {
  const { review } = interview
  const [picked, setPicked] = useState<number[]>([])
  const submit = () => {
    const hits = picked.filter((n) => review.answer.includes(n)).length
    const { right } = checkLines(review, picked)
    onDone({ score: hits / review.answer.length, notes: [right ? `You found both faults. ${review.learned}` : `The faults are in lines ${review.answer.join(' and ')}. You chose ${picked.join(' and ')}. ${review.learned}`] })
  }
  return (
    <>
      <Says>“{review.task}”</Says>
      <div className="overflow-hidden rounded-2xl bg-panel text-ink">
        <div className="overflow-x-auto bg-soft py-4" role="group" aria-label="Code">
          <div className="min-w-max font-mono text-sm sm:text-[15px]">
            {review.code.split('\n').map((text, i) => {
              const on = picked.includes(i + 1)
              return (
                <button key={i} type="button" aria-pressed={on} disabled={!on && picked.length >= review.answer.length} onClick={() => setPicked(on ? picked.filter((n) => n !== i + 1) : [...picked, i + 1].sort((a, b) => a - b))}
                  className={`flex min-h-8 w-full items-center gap-4 border-l-4 px-3 text-left whitespace-pre sm:px-5 ${on ? 'border-accent bg-panel font-semibold' : 'border-transparent hover:bg-panel'}`}>
                  <span className="w-6 shrink-0 text-right text-muted tabular-nums">{i + 1}</span>{text}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-line p-4 sm:px-6">
          <button type="button" className={primaryButton} disabled={picked.length < review.answer.length} onClick={submit}>These are the lines</button>
          <p className="text-muted">{picked.length ? `Selected: line ${picked.join(', ')}` : `Click ${review.answer.length} lines. To change your mind, click a line again.`}</p>
        </div>
      </div>
    </>
  )
}

export interface Discussed { answers: Answer[]; layouts: number[][] }
export function DiscussStep({ interview, onDone }: { interview: Interview; onDone: (part: Omit<Part, 'name' | 'weight'>, discussed: Discussed) => void }) {
  const [layouts] = useState(() => interview.discuss.map(layoutOf))
  const [answers, setAnswers] = useState<Answer[]>([])
  const [answer, setAnswer] = useState<Answer>()
  const index = answers.length
  const question = interview.discuss[index]
  const submit = () => {
    if (!isAnswered(question, answer)) return
    const all = [...answers, answer!]
    if (all.length < interview.discuss.length) {
      setAnswers(all)
      setAnswer(undefined)
      return
    }
    const right = interview.discuss.filter((q, i) => isCorrect(q, all[i])).length
    onDone({ score: right / all.length, notes: [`${right} of ${all.length} answers were right.`] }, { answers: all, layouts })
  }
  return (
    <>
      <Says>{question.prompt}</Says>
      <form onSubmit={(e) => { e.preventDefault(); submit() }}>
        <p className="mb-3 text-sm">Question {index + 1} of {interview.discuss.length}</p>
        <QuestionCard key={index} question={question} layout={layouts[index]} answer={answer} onChange={setAnswer} />
        <button type="submit" disabled={!isAnswered(question, answer)} className={`${primaryButton} mt-6`}>Answer</button>
      </form>
    </>
  )
}

export function ExplainStep({ interview, onDone }: { interview: Interview; onDone: (covered: number) => void }) {
  const { prompt, points, sample } = interview.explain
  const [text, setText] = useState('')
  const [compare, setCompare] = useState(false)
  const [covered, setCovered] = useState<number[]>([])
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  return (
    <>
      <Says>{prompt}</Says>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className={card}>
          <label className="block">
            <span className="font-display text-2xl font-semibold">Your answer</span>
            <span className="mt-1 block">Say it out loud first, then write it down in five or six sentences.</span>
            <textarea rows={11} value={text} readOnly={compare} onChange={(e) => setText(e.target.value)} className="mt-3 block w-full rounded-xl border-2 border-line bg-panel p-4" />
          </label>
          <p className="mt-2 text-sm text-muted">{words} {words === 1 ? 'word' : 'words'}. Your text is not saved or sent anywhere.</p>
          {!compare && <button type="button" className={`${primaryButton} mt-4`} disabled={words < 15} onClick={() => setCompare(true)}>Compare with a strong answer</button>}
          {!compare && <button type="button" className="ml-4 min-h-11 font-semibold underline" onClick={() => onDone(0)}>Skip</button>}
        </section>
        {compare && (
          <section className={card} aria-live="polite">
            <h2 className="text-2xl">A strong answer</h2>
            <p className="mt-2">{sample}</p>
            <h3 className="mt-5 text-lg">What did you cover?</h3>
            <p className="text-sm text-muted">Be honest with yourself. This does not change your score.</p>
            {points.map((p, i) => (
              <label key={p} className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
                <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={covered.includes(i)} onChange={() => setCovered(covered.includes(i) ? covered.filter((n) => n !== i) : [...covered, i])} />{p}
              </label>
            ))}
            <button type="button" className={`${primaryButton} mt-4`} onClick={() => onDone(covered.length)}>See the result</button>
          </section>
        )}
      </div>
    </>
  )
}
