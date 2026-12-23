import { useId, type ReactNode } from 'react'
import { isCorrect, type Answer, type Question } from '../content/quiz'

interface Props {
  question: Question
  layout: number[]
  answer: Answer | undefined
  onChange: (answer: Answer) => void
  /** Lock the inputs and mark what was right and wrong. */
  reveal?: boolean
}

const row = 'flex min-h-12 items-center gap-3 rounded-xl border-2 bg-panel px-4 py-2 text-ink'
const Good = ({ children }: { children: ReactNode }) => <strong className="shrink-0 text-sm text-good">{children}</strong>
const Bad = ({ children }: { children: ReactNode }) => <strong className="shrink-0 text-sm text-bad">{children}</strong>

const hints: Record<Question['kind'], string> = {
  one: 'Choose one.',
  many: 'Choose all that apply.',
  order: 'Use the arrows to put these in order, first at the top.',
  sort: 'Choose a group for each one.',
  number: 'Type a number.',
}

/** The inputs for one question. The prompt itself is shown by the page. */
export function QuestionCard({ question, layout, answer, onChange, reveal = false }: Props) {
  const name = useId()
  const chosen = Array.isArray(answer) ? answer : []

  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-[15px]">{hints[question.kind]}</legend>
      {question.detail && <pre className="mb-4 overflow-x-auto rounded-xl bg-[#10223a] p-4 font-mono text-[14px] leading-relaxed text-white dark:border dark:border-line">{question.detail}</pre>}
      {fields()}
    </fieldset>
  )

  function fields(): ReactNode {
    switch (question.kind) {
      case 'one':
      case 'many': {
        const right = question.kind === 'one' ? [question.answer] : question.answers
        return (
          <div className="grid gap-3">
            {layout.map((i) => {
              const picked = chosen.includes(i)
              const good = reveal && right.includes(i)
              const bad = reveal && picked && !good
              return (
                <label key={i} className={`${row} ${good ? 'border-good' : bad ? 'border-bad' : picked ? 'border-ink' : 'border-transparent'} ${reveal ? '' : 'cursor-pointer hover:border-ink'}`}>
                  <input
                    type={question.kind === 'one' ? 'radio' : 'checkbox'} name={name} className="size-5 shrink-0 accent-accent" checked={picked} disabled={reveal}
                    onChange={() => onChange(question.kind === 'one' ? [i] : picked ? chosen.filter((c) => c !== i) : [...chosen, i])}
                  />
                  <span className="min-w-0 flex-1">{question.options[i]}</span>
                  {good && <Good>{picked ? 'Correct' : question.kind === 'one' ? 'Right answer' : 'You missed this'}</Good>}
                  {bad && <Bad>{question.kind === 'one' ? 'Your answer' : 'Does not apply'}</Bad>}
                </label>
              )
            })}
          </div>
        )
      }
      case 'order': {
        const order = chosen.length ? chosen : layout
        const move = (place: number, by: number) => {
          const next = [...order]
          ;[next[place], next[place + by]] = [next[place + by], next[place]]
          onChange(next)
        }
        const arrow = 'btn size-11 shrink-0 border border-ink p-0! disabled:opacity-30'
        return (
          <ol className="grid gap-2">
            {order.map((step, place) => (
              <li key={step} className={`${row} ${reveal ? (step === place ? 'border-good' : 'border-bad') : 'border-transparent'}`}>
                <span className="w-5 shrink-0 font-semibold tabular-nums">{place + 1}</span>
                <span className="min-w-0 flex-1">{question.steps[step]}</span>
                {reveal ? (step === place ? <Good>Correct</Good> : <Bad>Should be {step + 1}</Bad>) : (
                  <>
                    <button type="button" className={arrow} disabled={place === 0} aria-label={`Move up: ${question.steps[step]}`} onClick={() => move(place, -1)}>↑</button>
                    <button type="button" className={arrow} disabled={place === order.length - 1} aria-label={`Move down: ${question.steps[step]}`} onClick={() => move(place, 1)}>↓</button>
                  </>
                )}
              </li>
            ))}
          </ol>
        )
      }
      case 'sort': {
        const placed = chosen.length ? chosen : question.items.map(() => -1)
        return (
          <ul className="grid gap-2">
            {layout.map((i) => {
              const [text, group] = question.items[i]
              const good = placed[i] === group
              return (
                <li key={i} className={`${row} flex-wrap justify-between ${reveal ? (good ? 'border-good' : 'border-bad') : 'border-transparent'}`}>
                  <span className="min-w-0 flex-[1_1_220px]" id={`${name}-${i}`}>{text}</span>
                  {reveal ? (
                    <span className="text-[15px]">
                      {!good && placed[i] >= 0 && <s className="mr-2 text-muted">{question.groups[placed[i]]}</s>}
                      {good ? <Good>{question.groups[group]}</Good> : <Bad>{question.groups[group]}</Bad>}
                    </span>
                  ) : (
                    <select aria-labelledby={`${name}-${i}`} className="min-h-11 min-w-0 max-w-full rounded-lg border border-ink bg-panel px-2 text-base" value={placed[i]} onChange={(e) => onChange(placed.map((g, k) => (k === i ? Number(e.target.value) : g)))}>
                      <option value={-1}>Choose…</option>
                      {question.groups.map((g, k) => <option key={g} value={k}>{g}</option>)}
                    </select>
                  )}
                </li>
              )
            })}
          </ul>
        )
      }
      case 'number':
        return (
          <div className={`${row} flex-wrap ${reveal ? (isCorrect(question, answer) ? 'border-good' : 'border-bad') : 'border-transparent'}`}>
            <input
              type="text" inputMode="decimal" autoComplete="off" aria-label={`Answer in ${question.unit}`} disabled={reveal}
              value={typeof answer === 'string' ? answer : ''} onChange={(e) => onChange(e.target.value)}
              className="min-h-11 w-32 rounded-lg border border-ink bg-panel px-3 text-lg tabular-nums disabled:opacity-70"
            />
            <span className="flex-1">{question.unit}</span>
            {reveal && (isCorrect(question, answer) ? <Good>Correct</Good> : <Bad>The answer is {question.answer.toLocaleString('en-US')}</Bad>)}
          </div>
        )
    }
  }
}
