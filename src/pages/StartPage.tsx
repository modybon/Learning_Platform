import { useState } from 'react'
import { Link } from 'react-router'
import { QuestionCard } from '../components/QuestionCard'
import { RescueScene } from '../components/RescueScene'
import { TangleScene } from '../components/TangleScene'
import { Bar, TotalProgress } from '../components/TotalProgress'
import { course, trackPath, tracks, type Track } from '../content/course'
import { lessonPath } from '../content/lessons'
import { isAnswered, isCorrect, layoutOf, type Answer, type Question } from '../content/quiz'
import { totalOf } from '../content/total'
import { useAllProgress } from '../progress'
import { useTrackProgress } from './useTrackProgress'

/** Leads into a subject, or back to where the visitor stopped. */
function Enter({ track }: { track: Track }) {
  const { next, started, ready } = useTrackProgress(track)
  const link = 'inline-flex min-h-11 items-center text-lg font-semibold underline decoration-2 underline-offset-4'
  return started && next
    ? <Link to={lessonPath(next)} className={link}>Continue with {next.title}</Link>
    : <Link to={trackPath(track)} className={link}>Learn {track.title.toLowerCase()} in {ready} lessons</Link>
}

const question: Question = {
  kind: 'one',
  prompt: '520 people a second visit the website from above, and a server handles 200. One server may crash at any time. How many servers do you need?',
  options: ['Two', 'Three', 'Four', 'Five'],
  answer: 2,
  why: 'Three servers handle 600 people a second, which is enough until one of them crashes and only 400 are left. With a fourth, three always remain. Scroll up and try it.',
}

function TryQuestion() {
  const [layout] = useState(() => layoutOf(question))
  const [answer, setAnswer] = useState<Answer>()
  const [checked, setChecked] = useState(false)
  return (
    <section className="bg-band">
      <div className="wrap grid gap-x-12 gap-y-8 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-20">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3.25rem)]">Did you get it, or just get lucky?</h2>
          <p className="mt-4 max-w-[44ch] text-lg">Every lesson has a lab like the two above, a short explanation, and 8 questions that make you think. A test at the end of each module mixes its topics.</p>
        </div>
        <form className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (checked) { setAnswer(undefined); setChecked(false) } else if (isAnswered(question, answer)) setChecked(true) }}>
          <h3 className="mb-4 text-2xl leading-snug!">{question.prompt}</h3>
          <QuestionCard question={question} layout={layout} answer={answer} onChange={setAnswer} reveal={checked} />
          <div aria-live="polite">
            {checked && <p className="mt-5"><strong>{isCorrect(question, answer) ? 'Right.' : 'Not quite.'}</strong> {question.why}</p>}
          </div>
          <button type="submit" disabled={!isAnswered(question, answer)} className="btn mt-5 bg-accent text-[#10223a] disabled:opacity-50">{checked ? 'Answer again' : 'Check answer'}</button>
        </form>
      </div>
    </section>
  )
}

/** Shown once there is something to show, so that new visitors begin with the scene. */
function Progress() {
  const all = useAllProgress()
  const total = totalOf(course, all)
  if (total.percent === 0) return null
  return (
    <section className="wrap grid gap-x-12 gap-y-6 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
      <TotalProgress title="Your total progress" total={total} />
      <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {tracks.map((t) => {
          const { percent, lessons } = totalOf(t.modules, all)
          return (
            <li key={t.id}>
              <Link to={trackPath(t)} className="flex justify-between gap-3 font-semibold hover:underline"><span>{t.title}</span><span className="tabular-nums">{percent}%</span></Link>
              <Bar percent={percent} className="mt-2 h-3" />
              <p className="mt-2 text-sm">{lessons[0]} of {lessons[1]} lessons complete</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function StartPage() {
  const [design, engineering] = tracks
  return (
    <>
      <title>Engineering lab</title>
      <Progress />
      <RescueScene><Enter track={design} /></RescueScene>
      <TangleScene><Enter track={engineering} /></TangleScene>
      <TryQuestion />
    </>
  )
}
