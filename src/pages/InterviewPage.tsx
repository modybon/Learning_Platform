import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QuestionCard } from '../components/QuestionCard'
import { trackPath, tracks } from '../content/course'
import { findLesson, lessonPath } from '../content/lessons'
import { isCorrect } from '../content/quiz'
import { findInterview, interviewKey } from '../interview/interviews'
import { ClarifyStep, CodeStep, DesignStep, DiscussStep, EstimateStep, ExplainStep, ReviewStep, type Discussed } from '../interview/steps'
import { totalOf, verdictOf, type Interview, type Part } from '../interview/types'
import { saveProgress, useProgress } from '../progress'
import { emptyDesign, type Design } from '../sim/design'
import { NotFoundPage } from './NotFoundPage'

const plan = {
  design: [['Questions', 15], ['Estimates', 10], ['Design', 35], ['Change', 20], ['Discussion', 20], ['Summary', 0]],
  code: [['Questions', 15], ['Code', 35], ['Change', 20], ['Review', 10], ['Discussion', 20], ['Summary', 0]],
} as const satisfies Record<Interview['kind'], readonly (readonly [string, number])[]>

const about = {
  design: ['Ask the questions that decide the design', 'Estimate how big it has to be', 'Draw a design, which is then tested with real load', 'Adapt it when the interviewer changes the task', 'Defend your decisions', 'Sum it up in your own words'],
  code: ['Ask about the cases that are not clear', 'Write the code. Hidden tests check the special cases', 'Change it when a new wish comes up', 'Find the faults in a colleague’s code', 'Discuss your solution', 'Explain it in your own words'],
}

const track = (x: Interview) => tracks.find((t) => t.id === x.track)!
const clockOf = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function InterviewPage() {
  const interview = findInterview(useParams().id)
  return interview ? <Runner key={interview.id} interview={interview} /> : <NotFoundPage />
}

interface Ending { parts: Part[]; seconds: number; covered: number; discussed: Discussed }

function Runner({ interview }: { interview: Interview }) {
  const [attempt, setAttempt] = useState(0)
  const [ending, setEnding] = useState<Ending | null>(null)
  const start = () => { setEnding(null); setAttempt(attempt + 1); window.scrollTo(0, 0) }
  const end = (result: Ending) => {
    saveProgress(interviewKey(interview), { quizScore: totalOf(result.parts) })
    setEnding(result)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <title>{`${interview.title} interview | Engineering lab`}</title>
      {attempt === 0 ? <Intro interview={interview} onStart={start} />
        : ending ? <Report interview={interview} ending={ending} onRetry={start} />
        : <Steps key={attempt} interview={interview} onEnd={end} />}
    </>
  )
}

function Intro({ interview, onStart }: { interview: Interview; onStart: () => void }) {
  const { quizScore } = useProgress(interviewKey(interview))
  return (
    <section className="flex-1 bg-band">
      <div className="wrap grid gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="font-semibold">{track(interview).title} interview</p>
          <h1 className="mt-1 text-[clamp(2rem,4vw,2.75rem)]">{interview.title}</h1>
          <p className="mt-3 max-w-[52ch] text-lg">{interview.about} Plan about {interview.minutes} minutes, and nobody helps you on the way. At the end you see what went well, and what to learn next.</p>
          {quizScore > 0 && <p className="mt-3">Your best result is <strong>{quizScore} of 100 points</strong>.</p>}
          <button type="button" className="btn mt-6 bg-accent text-[#10223a]" onClick={onStart}>Start the interview</button>
        </div>
        <div>
          <h2 className="text-xl">What happens</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">{about[interview.kind].map((a) => <li key={a}>{a}</li>)}</ol>
          <p className="mt-5">You cannot go back to an earlier step. The clock does not stop you, but it shows whether you are in time. Leaving or reloading the page ends the interview.</p>
        </div>
      </div>
    </section>
  )
}

function Clock({ startedAt, minutes }: { startedAt: number; minutes: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  const left = minutes * 60 - Math.max(0, Math.floor((now - startedAt) / 1000))
  return (
    <p className="shrink-0 text-right text-sm">
      {left >= 0 ? 'Time left' : 'Over time'}
      <span role="timer" className={`block font-display text-3xl leading-none font-semibold tabular-nums ${left < 0 ? 'rounded-lg bg-panel px-2 py-1 text-bad' : ''}`}>{clockOf(Math.abs(left))}</span>
    </p>
  )
}

function Steps({ interview, onEnd }: { interview: Interview; onEnd: (ending: Ending) => void }) {
  const [startedAt] = useState(Date.now)
  const [parts, setParts] = useState<Part[]>([])
  const [discussed, setDiscussed] = useState<Discussed>({ answers: [], layouts: [] })
  const [design, setDesign] = useState<Design>(() => (interview.kind === 'design' ? emptyDesign(interview.study) : { parts: {}, links: [], choice: '' }))
  const [code, setCode] = useState(interview.kind === 'code' ? interview.starter : '')
  const heading = useRef<HTMLHeadingElement>(null)
  const names = plan[interview.kind]
  const step = parts.length

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [step])
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const done = (part: Omit<Part, 'name' | 'weight'>) => setParts([...parts, { ...part, name: names[step][0], weight: names[step][1] }])
  const content = () => {
    const name = names[step][0]
    if (name === 'Questions') return <ClarifyStep interview={interview} onDone={done} />
    if (name === 'Discussion') return <DiscussStep interview={interview} onDone={(part, d) => { setDiscussed(d); done(part) }} />
    if (name === 'Summary') return <ExplainStep interview={interview} onDone={(covered) => onEnd({ parts, covered, discussed, seconds: Math.floor((Date.now() - startedAt) / 1000) })} />
    if (interview.kind === 'design') {
      return name === 'Estimates'
        ? <EstimateStep interview={interview} onDone={done} />
        : <DesignStep key={name} interview={interview} stage={name === 'Design' ? 0 : 1} design={design} onDesign={setDesign} onDone={done} />
    }
    return name === 'Review'
      ? <ReviewStep interview={interview} onDone={done} />
      : <CodeStep key={name} interview={interview} changed={name === 'Change'} code={code} onCode={setCode} onDone={done} />
  }

  return (
    <section className="flex-1 bg-band">
      <div className="wrap py-6 lg:py-8">
        <div className="mb-6 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h1 ref={heading} tabIndex={-1} className="text-2xl outline-none">{interview.title}</h1>
            <p className="mt-1 sm:hidden">Step {step + 1} of {names.length}: <strong>{names[step][0]}</strong></p>
            <ol aria-label="Steps" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 max-sm:hidden">
              {names.map(([name], i) => <li key={name} aria-current={i === step ? 'step' : undefined} className={`border-b-4 pb-1 ${i === step ? 'border-ink font-semibold' : i < step ? 'border-ink/40' : 'border-transparent'}`}>{i + 1}. {name}</li>)}
            </ol>
          </div>
          <Clock startedAt={startedAt} minutes={interview.minutes} />
        </div>
        {content()}
      </div>
    </section>
  )
}

function Report({ interview, ending, onRetry }: { interview: Interview; ending: Ending; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  const { parts, seconds, covered, discussed } = ending
  const total = totalOf(parts)
  const minutes = Math.max(1, Math.round(seconds / 60))
  const wrong = interview.discuss.flatMap((q, i) => (isCorrect(q, discussed.answers[i]) ? [] : [i]))
  const weakMain = parts.some((p) => ['Design', 'Code', 'Change'].includes(p.name) && p.score < 0.7)
  const repeat = [...new Set([...(weakMain ? interview.lessons : []), ...wrong.flatMap((i) => interview.discuss[i].topics)])].flatMap((id) => findLesson(id) ?? [])
  const pre = 'mt-3 overflow-x-auto rounded-xl bg-[#10223a] p-4 font-mono text-sm leading-relaxed text-[#eaf3fa] dark:border dark:border-line'

  return (
    <>
      <section className="bg-band">
        <div className="wrap grid gap-10 py-10 lg:grid-cols-2 lg:py-14">
          <div>
            <p className="font-semibold">Would they hire you?</p>
            <h1 ref={heading} tabIndex={-1} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)] outline-none">{verdictOf(total)}</h1>
            <p className="mt-3 text-lg">{total} of 100 points in {minutes} {minutes === 1 ? 'minute' : 'minutes'}.{seconds > interview.minutes * 60 && ` In a real interview, you would have had about ${interview.minutes}.`}</p>
            {repeat.length > 0 && (
              <>
                <h2 className="mt-5 text-xl">Go over these again</h2>
                <ul className="mt-1">{repeat.map((l) => <li key={l.id}><Link to={lessonPath(l)} className="inline-flex min-h-11 items-center font-semibold underline">{l.title}</Link></li>)}</ul>
              </>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn bg-accent text-[#10223a]" onClick={onRetry}>Try again</button>
              <Link to={`${trackPath(track(interview))}#interviews`} className="btn border border-ink">All interviews</Link>
            </div>
          </div>
          <div>
            <h2 className="text-xl">Your result by step</h2>
            <dl className="mt-3 grid gap-4">
              {parts.map((p) => (
                <div key={p.name}>
                  <div className="flex justify-between gap-3"><dt className="font-semibold">{p.name}</dt><dd className="tabular-nums">{Math.round(p.score * p.weight)} of {p.weight}</dd></div>
                  <div className="mt-1 h-3 overflow-hidden rounded bg-panel" aria-hidden="true"><div className="h-full rounded bg-accent" style={{ width: `${p.score * 100}%` }} /></div>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm">In your summary, you covered {covered} of {interview.explain.points.length} points by your own count. This is not part of the score.</p>
          </div>
        </div>
      </section>
      <section className="wrap py-10">
        <h2 className="text-3xl">What happened</h2>
        <div className="mt-6 grid gap-x-12 gap-y-7 lg:grid-cols-2">
          {parts.filter((p) => p.name !== 'Discussion').map((p) => (
            <section key={p.name} className="min-w-0"><h3 className="text-xl">{p.name}</h3><ul className="mt-2 list-disc space-y-2 pl-5 break-words">{p.notes.map((n) => <li key={n}>{n}</li>)}</ul></section>
          ))}
        </div>
        {wrong.length > 0 && (
          <>
            <h2 className="mt-12 text-3xl">Answers to go over</h2>
            <ol className="mt-6 grid grid-cols-1 gap-6">
              {wrong.map((i) => (
                <li key={i} className="min-w-0 rounded-2xl bg-soft p-4 dark:border dark:border-line sm:p-6">
                  <h3 className="mb-4 text-xl leading-snug!">{interview.discuss[i].prompt}</h3>
                  <QuestionCard question={interview.discuss[i]} layout={discussed.layouts[i]} answer={discussed.answers[i]} onChange={() => {}} reveal />
                  <p className="mt-4">{interview.discuss[i].why}</p>
                </li>
              ))}
            </ol>
          </>
        )}
        <h2 className="mt-12 text-3xl">One way to solve it</h2>
        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-2">
          {(['The task', 'After the change'] as const).map((title, i) => (
            <section key={title} className="min-w-0">
              <h3 className="text-xl">{title}</h3>
              {interview.kind === 'design' ? <p className="mt-2">{interview.solution[i]}</p> : <pre className={pre}>{i === 0 ? interview.solution : interview.change.solution}</pre>}
            </section>
          ))}
        </div>
      </section>
    </>
  )
}
