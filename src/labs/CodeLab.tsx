import { useState } from 'react'
import { useProgress } from '../progress'
import { reviewTasks } from '../sim/delivery'
import { checkLines, cleanTasks, missionsFor, solidTasks, type CodeTask } from '../sim/codeReading'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, useMissionCheck } from './shared'

function CodeLab({ lessonId, tasks, unit = 'Code' }: { lessonId: string; tasks: CodeTask[]; unit?: string }) {
  const { missions: finished } = useProgress(lessonId)
  const check = useMissionCheck(lessonId, missionsFor(tasks))
  const [shown, setShown] = useState(Math.min(finished, tasks.length - 1))
  const [picked, setPicked] = useState<number[]>([])
  const [result, setResult] = useState<ReturnType<typeof checkLines> | null>(null)
  const task = tasks[shown]
  const solved = !!result?.right

  const open = (n: number) => { setShown(n); setPicked([]); setResult(null) }
  const toggle = (line: number) => {
    setPicked(picked.includes(line) ? picked.filter((n) => n !== line) : [...picked, line].sort((a, b) => a - b))
    setResult(null)
  }
  const submit = () => {
    const r = checkLines(task, picked)
    setResult(r)
    check({ task: shown, right: r.right })
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={tasks} />
          <div className="border-t border-line pt-4">
            <Choice label={unit} value={shown} options={tasks.slice(0, finished + 1).map((t, i) => ({ value: i, label: `${i + 1}. ${t.title}` }))} onChange={open} />
          </div>
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            <p className="text-sm text-muted">{picked.length === 0 ? 'Click a line to select it.' : `Selected: line ${picked.join(', ')}`}</p>
            {solved && shown < tasks.length - 1
              ? <button type="button" className={primaryButton} onClick={() => open(shown + 1)}>Next {unit.toLowerCase()}</button>
              : <button type="button" className={primaryButton} disabled={solved} onClick={submit}>Check my selection</button>}
            <button type="button" className={plainButton} onClick={() => open(shown)}>Clear the selection</button>
          </div>
        </>
      }
    >
      <div aria-live="polite" className="flex min-h-28 flex-col justify-center border-b border-line p-4 sm:px-6">
        {result
          ? <p className={`font-semibold ${result.right ? 'text-good' : 'text-bad'}`}>{result.right ? `Right. ${task.learned}` : result.text}</p>
          : <p>{task.task}</p>}
      </div>
      <div className="flex-1 overflow-x-auto bg-soft py-4" role="group" aria-label="Code">
        <div className="min-w-max font-mono text-sm sm:text-[15px]">
          {task.code.split('\n').map((text, i) => {
            const line = i + 1
            const on = picked.includes(line)
            if (!text.trim()) return <div key={line} className="flex h-5 px-4 sm:px-6"><span className="sr-only">Empty line</span></div>
            return (
              <button
                key={line} type="button" aria-pressed={on} disabled={solved} onClick={() => toggle(line)}
                className={`flex min-h-8 w-full items-center gap-4 border-l-4 px-3 text-left whitespace-pre sm:px-5 disabled:cursor-default ${
                  on ? 'border-accent bg-panel font-semibold' : 'border-transparent hover:bg-panel'}`}
              >
                <span className="w-6 shrink-0 text-right text-muted tabular-nums">{line}</span><span className={task.diff && text[0] === '+' ? 'text-good' : task.diff && text[0] === '-' ? 'text-bad' : ''}>{text}</span>
              </button>
            )
          })}
        </div>
      </div>
    </LabFrame>
  )
}

export const CleanCodeLab = ({ lessonId }: { lessonId: string }) => <CodeLab lessonId={lessonId} tasks={cleanTasks} />
export const SolidLab = ({ lessonId }: { lessonId: string }) => <CodeLab lessonId={lessonId} tasks={solidTasks} />
export const ReviewLab = ({ lessonId }: { lessonId: string }) => <CodeLab lessonId={lessonId} tasks={reviewTasks} unit="Review" />
