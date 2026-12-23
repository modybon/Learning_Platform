import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QuestionCard } from '../components/QuestionCard'
import { trackOf, trackPath } from '../content/course'
import { findLesson, lessonPath } from '../content/lessons'
import { isAnswered, isCorrect, layoutOf, passMark, type Answer } from '../content/quiz'
import { findTest, testKey, type ModuleTest } from '../content/tests'
import { saveProgress, useProgress } from '../progress'
import { NotFoundPage } from './NotFoundPage'

interface Attempt { layouts: number[][]; endsAt: number }
interface Result { answers: (Answer | undefined)[]; timedOut: boolean }

const primary = 'btn bg-accent text-[#10223a]'
const secondary = 'btn border border-ink disabled:opacity-40'

export function TestPage() {
  const test = findTest(useParams().id)
  return test ? <TestRunner key={test.id} test={test} /> : <NotFoundPage />
}

function TestRunner({ test }: { test: ModuleTest }) {
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  const start = () => {
    setResult(null)
    setAttempt({ layouts: test.questions.map(layoutOf), endsAt: Date.now() + test.minutes * 60_000 })
    window.scrollTo(0, 0)
  }
  const finish = (answers: Result['answers'], timedOut: boolean) => {
    saveProgress(testKey(test), { quizScore: test.questions.filter((q, i) => isCorrect(q, answers[i])).length })
    setResult({ answers, timedOut })
    window.scrollTo(0, 0)
  }

  return (
    <>
      <title>{`${test.title} | Engineering lab`}</title>
      {!attempt ? <Intro test={test} onStart={start} />
        : result ? <Results test={test} attempt={attempt} result={result} onRetry={start} />
        : <Questions test={test} attempt={attempt} onFinish={finish} />}
    </>
  )
}

const topicsOf = (test: ModuleTest) => [...new Set(test.questions.flatMap((q) => q.topics))].map((id) => findLesson(id)!)

function Intro({ test, onStart }: { test: ModuleTest; onStart: () => void }) {
  const { quizScore } = useProgress(testKey(test))
  return (
    <section className="flex-1 bg-band">
      <div className="wrap grid gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <h1 className="text-[clamp(2rem,4vw,2.75rem)]">{test.title}</h1>
          <p className="mt-3 text-lg">{test.questions.length} questions in {test.minutes} minutes. Most of them combine topics, so you need to know how the ideas connect and how they differ.</p>
          {quizScore > 0 && <p className="mt-3">Your best score is <strong>{quizScore} of {test.questions.length}</strong>.</p>}
          <button type="button" className={`${primary} mt-6`} onClick={onStart}>Start the test</button>
        </div>
        <div>
          <h2 className="text-xl">Before you start</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>You need {passMark(test.questions)} of {test.questions.length} to pass. Every part of an answer has to be right.</li>
            <li>You see the answers only at the end, with your result for each topic.</li>
            <li>You can skip questions and come back to them.</li>
            <li>Leaving or reloading the page ends the attempt without a score.</li>
          </ul>
          <h2 className="mt-6 text-xl">Topics</h2>
          <ul className="mt-1">
            {topicsOf(test).map((l) => <li key={l.id}><Link to={lessonPath(l)} className="inline-flex min-h-11 items-center underline">{l.title}</Link></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Questions({ test, attempt, onFinish }: { test: ModuleTest; attempt: Attempt; onFinish: (answers: Result['answers'], timedOut: boolean) => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Result['answers']>(() => test.questions.map(() => undefined))
  const [left, setLeft] = useState(() => attempt.endsAt - Date.now())
  const [confirming, setConfirming] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const question = test.questions[index]
  const last = index === test.questions.length - 1
  const done = test.questions.map((q, i) => isAnswered(q, answers[i]))
  const open = done.filter((d) => !d).length

  const latest = useRef({ answers, onFinish })
  useEffect(() => {
    latest.current = { answers, onFinish }
  })
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = attempt.endsAt - Date.now()
      setLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timer)
        latest.current.onFinish(latest.current.answers, true)
      }
    }, 500)
    return () => clearInterval(timer)
  }, [attempt])

  // Warn before a reload or closing the tab throws the attempt away.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  useEffect(() => heading.current?.focus(), [index])

  const go = (to: number) => {
    setConfirming(false)
    setIndex(to)
  }
  const seconds = Math.max(0, Math.ceil(left / 1000))
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <section className="flex-1 bg-band">
      <div className="wrap grid gap-8 py-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-12">
        <div>
          <h1 className="text-2xl">{test.title}</h1>
          <p className="mt-3 text-sm">Time left</p>
          <p role="timer" className={`font-display text-4xl font-semibold tabular-nums ${seconds <= 120 ? 'w-fit rounded-lg bg-panel px-2 text-bad' : ''}`}>{clock}</p>
          <nav aria-label="Questions" className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2 lg:grid-cols-4">
            {test.questions.map((q, i) => (
              <button key={q.prompt} type="button" onClick={() => go(i)} aria-current={i === index ? 'step' : undefined} aria-label={`Question ${i + 1}, ${done[i] ? 'answered' : 'not answered'}`}
                className={`min-h-11 rounded-lg border-2 font-semibold tabular-nums ${done[i] ? 'bg-panel text-ink' : ''} ${i === index ? 'border-ink' : done[i] ? 'border-transparent' : 'border-ink/30'}`}>
                {i + 1}
              </button>
            ))}
          </nav>
          <p className="mt-2 text-sm">Filled boxes are answered.</p>
        </div>
        <form className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (!last) go(index + 1) }}>
          <p className="text-sm">Question {index + 1} of {test.questions.length}</p>
          <h2 ref={heading} tabIndex={-1} className="mb-4 mt-2 text-2xl leading-snug! outline-none">{question.prompt}</h2>
          <QuestionCard key={index} question={question} layout={attempt.layouts[index]} answer={answers[index]} onChange={(a) => { setConfirming(false); setAnswers(answers.map((old, i) => (i === index ? a : old))) }} />
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={secondary} disabled={index === 0} onClick={() => go(index - 1)}>Previous</button>
            {!last && <button type="submit" className={primary}>Next</button>}
            <button type="button" className={`${last ? primary : secondary} sm:ml-auto`} onClick={() => (open > 0 && !confirming ? setConfirming(true) : onFinish(answers, false))}>
              {confirming ? 'Finish anyway' : 'Finish test'}
            </button>
          </div>
          <p aria-live="polite" className="mt-3 min-h-6 font-semibold">{confirming && `${open} ${open === 1 ? 'question is' : 'questions are'} not answered yet.`}</p>
        </form>
      </div>
    </section>
  )
}

function Results({ test, attempt, result, onRetry }: { test: ModuleTest; attempt: Attempt; result: Result; onRetry: () => void }) {
  const [showAll, setShowAll] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const correct = test.questions.map((q, i) => isCorrect(q, result.answers[i]))
  const score = correct.filter(Boolean).length
  const needed = passMark(test.questions)
  const share = (pick: (topics: string[]) => boolean) => {
    const picked = test.questions.flatMap((q, i) => (pick(q.topics) ? [correct[i]] : []))
    return { right: picked.filter(Boolean).length, total: picked.length }
  }
  const topics = topicsOf(test).map((lesson) => ({ lesson, ...share((t) => t.includes(lesson.id)) }))
  const linked = share((t) => t.length > 1)
  const weak = topics.filter((t) => t.right / t.total < 0.75).sort((a, b) => a.right / a.total - b.right / b.total)

  return (
    <>
      <section className="bg-band">
        <div className="wrap grid gap-10 py-10 lg:grid-cols-2 lg:py-14">
          <div>
            <h1 ref={heading} tabIndex={-1} className="text-[clamp(2.25rem,5vw,3.25rem)] outline-none">{score} of {test.questions.length} correct</h1>
            <p className="mt-3 text-lg">{result.timedOut && 'Time ran out. '}{score >= needed ? `You passed the ${test.title}.` : `You need ${needed} to pass.`}</p>
            {weak.length > 0 ? (
              <>
                <h2 className="mt-5 text-xl">Go over these again</h2>
                <ul className="mt-1">{weak.map((t) => <li key={t.lesson.id}><Link to={lessonPath(t.lesson)} className="inline-flex min-h-11 items-center font-semibold underline">{t.lesson.title}</Link></li>)}</ul>
              </>
            ) : <p className="mt-3">You are strong in every topic.</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className={primary} onClick={onRetry}>Try again</button>
              <Link to={trackPath(trackOf(test.module)!)} className={secondary}>All modules</Link>
            </div>
          </div>
          <div>
            <h2 className="text-xl">Your result by topic</h2>
            <dl className="mt-3 grid gap-4">
              {[...topics.map((t) => ({ name: t.lesson.title, ...t })), { name: 'Connecting topics', ...linked }].map((t) => (
                <div key={t.name}>
                  <div className="flex justify-between gap-3"><dt className="font-semibold">{t.name}</dt><dd className="tabular-nums">{t.right} of {t.total}</dd></div>
                  <div className="mt-1 h-3 overflow-hidden rounded bg-panel" aria-hidden="true"><div className="h-full rounded bg-accent" style={{ width: `${(t.right / t.total) * 100}%` }} /></div>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm">A question that combines topics counts towards each of them.</p>
          </div>
        </div>
      </section>
      <section className="wrap py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl">Review your answers</h2>
          <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-accent" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />Include correct answers</label>
        </div>
        {!showAll && score === test.questions.length && <p className="mt-4">Nothing to correct.</p>}
        <ol className="mt-6 grid grid-cols-1 gap-6">
          {test.questions.map((q, i) => (showAll || !correct[i]) && (
            <li key={q.prompt} className="min-w-0 rounded-2xl bg-soft p-4 dark:border dark:border-line sm:p-6">
              <p className="text-sm">Question {i + 1}: <strong className={correct[i] ? 'text-good' : 'text-bad'}>{correct[i] ? 'correct' : isAnswered(q, result.answers[i]) ? 'not correct' : 'not answered'}</strong></p>
              <h3 className="mb-4 mt-1 text-xl leading-snug!">{q.prompt}</h3>
              <QuestionCard question={q} layout={attempt.layouts[i]} answer={result.answers[i]} onChange={() => {}} reveal />
              <p className="mt-4">{q.why}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
