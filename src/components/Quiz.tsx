import { useEffect, useRef, useState } from 'react'
import { isAnswered, isCorrect, layoutOf, type Answer, type Question } from '../content/quiz'
import { saveProgress, useProgress } from '../progress'
import { QuestionCard } from './QuestionCard'

export function Quiz({ lessonId, questions, passMark }: { lessonId: string; questions: Question[]; passMark: number }) {
  const [layouts, setLayouts] = useState(() => questions.map(layoutOf))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(Answer | undefined)[]>([])
  const [checked, setChecked] = useState(false)
  const { quizScore } = useProgress(lessonId)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const question = questions[index]
  const correct = questions.map((q, i) => isCorrect(q, answers[i]))
  const score = correct.filter(Boolean).length

  // Take keyboard and screen reader users to each new question.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
  }, [index])

  const go = (next: number) => {
    moved.current = true
    setChecked(false)
    setIndex(next)
  }

  if (!question) {
    return (
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-4xl outline-none">{score} of {questions.length} correct</h2>
        <p className="mt-3">{score >= passMark ? 'You passed the quiz.' : `You need ${passMark} to pass.`} Your best score is {Math.max(quizScore, score)}.</p>
        {score < questions.length && (
          <>
            <h3 className="mt-6 text-xl">Worth another look</h3>
            <ul className="mt-2 list-disc space-y-3 pl-5">
              {questions.map((q, i) => !correct[i] && <li key={q.prompt}><strong>{q.prompt}</strong> {q.why}</li>)}
            </ul>
          </>
        )}
        <button type="button" className="btn mt-6 bg-accent text-[#10223a]" onClick={() => { setLayouts(questions.map(layoutOf)); setAnswers([]); go(0) }}>Try again</button>
      </div>
    )
  }

  const answer = answers[index]
  const ready = question.kind === 'order' || isAnswered(question, answer)
  const check = () => {
    if (!checked && ready) setChecked(true)
  }
  const next = () => {
    if (index === questions.length - 1) saveProgress(lessonId, { quizScore: score })
    go(index + 1)
  }

  return (
    <form className="min-w-0" onSubmit={(e) => { e.preventDefault(); if (checked) next(); else check() }}>
      <p className="text-sm">Question {index + 1} of {questions.length}</p>
      <h2 ref={heading} tabIndex={-1} className="mb-4 mt-2 text-2xl leading-snug! outline-none">{question.prompt}</h2>
      <QuestionCard
        key={index} question={question} layout={layouts[index]} answer={answer} reveal={checked}
        onChange={(a) => setAnswers(questions.map((_, i) => (i === index ? a : answers[i])))}
      />
      <div aria-live="polite">
        {checked && <p className="mt-5"><strong>{correct[index] ? 'Right.' : 'Not quite.'}</strong> {question.why}</p>}
      </div>
      <button type="submit" disabled={!ready} className="btn mt-5 bg-accent text-[#10223a] disabled:opacity-50">
        {!checked ? 'Check answer' : index === questions.length - 1 ? 'See your score' : 'Next question'}
      </button>
    </form>
  )
}
