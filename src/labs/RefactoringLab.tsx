import { useState } from 'react'
import { canDo, refactoringMissions, startWork, steps, work, type Action, type Work } from '../sim/refactoring'
import { LabFrame, MissionPanel, plainButton, primaryButton, Stats, useMissionCheck } from './shared'

function message(w: Work): { text: string; tone: string } {
  if (w.released === 'broken') return { text: `Released. Customers report wrong prices: ${w.bugs.map((b) => steps[b].slip).join(' ')}`, tone: 'text-bad' }
  if (w.released === 'fine') return { text: 'Released, and everything still works as before.', tone: 'text-good' }
  if (w.tests === 'red') return { text: `The tests fail. ${w.suspects === 1 ? 'Only the last step can be the cause.' : `One or more of the last ${w.suspects} steps is the cause.`}`, tone: 'text-bad' }
  if (w.tests === 'green') return { text: 'All tests pass. This is a safe point to come back to.', tone: 'text-good' }
  if (w.feature) return { text: `Express delivery was added in ${w.feature === 1 ? 'one place' : `${w.feature} places`}.`, tone: w.feature === 1 ? 'text-good' : 'text-bad' }
  if (w.done > w.safe) return { text: `${w.done - w.safe === 1 ? 'One step' : `${w.done - w.safe} steps`} since the last safe point. Does it still work?`, tone: '' }
  return { text: 'The program works, but the code is hard to read. Clean it up step by step.', tone: '' }
}

export function RefactoringLab({ lessonId }: { lessonId: string }) {
  const [w, setW] = useState<Work>(startWork)
  const check = useMissionCheck(lessonId, refactoringMissions)
  const act = (action: Action) => {
    const next = work(w, action)
    setW(next)
    check(next)
  }
  const { text, tone } = message(w)
  const button = (action: Action, label: string, style = plainButton) => <button type="button" className={style} disabled={!canDo(w, action)} onClick={() => act(action)}>{label}</button>

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={refactoringMissions} />
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            {button('step', 'Take the next step', primaryButton)}
            {button('test', 'Run the tests', primaryButton)}
            {button('undo', 'Go back to the last safe point')}
            {button('feature', 'Add express delivery')}
            {button('release', 'Release')}
            <button type="button" className={plainButton} onClick={() => setW(startWork)}>Start again</button>
          </div>
        </>
      }
    >
      <Stats items={[
        { label: 'Steps taken', value: `${w.done} of ${steps.length}` },
        { label: 'Steps not tested', value: String(w.done - w.safe), bad: w.done - w.safe > 2 },
        { label: 'Most steps without a test', value: String(w.longest), bad: w.longest > 2 },
      ]} />
      <p aria-live="polite" className={`min-h-20 border-t border-line p-4 font-semibold sm:px-6 ${tone}`}>{text}</p>
      <ol className="flex-1 bg-soft p-4 sm:p-6">
        {steps.map((s, i) => {
          const taken = i < w.done
          const safe = i < w.safe
          const guilty = w.released === 'broken' && w.bugs.includes(i)
          const suspect = w.tests === 'red' && taken && !safe
          const status = guilty ? 'Broke something' : suspect ? 'Suspect' : safe ? 'Tested' : taken ? 'Not tested' : 'To do'
          return (
            <li key={s.name} className={`mb-2 flex min-h-12 items-center gap-3 rounded-lg border-l-4 bg-panel px-3 py-2 ${guilty || suspect ? 'border-bad' : safe ? 'border-good' : taken ? 'border-accent' : 'border-line'}`}>
              <span className="w-5 shrink-0 text-right tabular-nums text-muted">{i + 1}</span>
              <span className={`min-w-0 flex-1 ${taken ? 'font-semibold' : 'text-muted'}`}>{s.name}</span>
              <span className={`shrink-0 text-sm ${guilty || suspect ? 'font-semibold text-bad' : safe ? 'text-good' : 'text-muted'}`}>{status}</span>
            </li>
          )
        })}
      </ol>
    </LabFrame>
  )
}
