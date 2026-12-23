import { useState } from 'react'
import { Link } from 'react-router'
import { FlowDiagram } from '../components/FlowDiagram'
import { Bar, TotalProgress } from '../components/TotalProgress'
import { useSimulation } from '../components/useSimulation'
import type { Track } from '../content/course'
import { lessonPath, lessons } from '../content/lessons'
import { passMark } from '../content/quiz'
import { testKey, tests } from '../content/tests'
import { interviewKey, interviews } from '../interview/interviews'
import { totalOf } from '../content/total'
import { useAllProgress } from '../progress'
import type { Config } from '../sim/loadBalancer'
import { useTrackProgress } from './useTrackProgress'

const demo: Config = { traffic: 460, serverCount: 3, balancer: true, algorithm: 'round-robin', healthChecks: true, slowServer: false }

function ServerDemo() {
  const { state } = useSimulation(demo)
  return <FlowDiagram config={demo} state={state} running className="h-[300px] w-full sm:h-[380px]" />
}

const messy = `function p(d, x) {
  let r = 0
  for (const i of d) r += i.a * i.b
  if (x) r = r * 0.9
  return r * 1.2
}`
const clean = `const orderPrice = (items, isMember) => {
  const sum = addUp(items)
  const discounted = isMember
    ? withDiscount(sum) : sum
  return withTax(discounted)
}`

function CodeDemo() {
  const [tidy, setTidy] = useState(false)
  return (
    <div className="min-w-0">
      <pre aria-live="polite" className="min-h-52 overflow-x-auto rounded-2xl bg-[#10223a] p-5 font-mono text-sm leading-relaxed text-[#eaf3fa] sm:p-7 sm:text-base">{tidy ? clean : messy}</pre>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="btn border border-ink" onClick={() => setTidy(!tidy)}>{tidy ? 'Show the messy code' : 'Clean it up'}</button>
        <p>{tidy ? 'Now it explains itself.' : 'What does this function do?'}</p>
      </div>
    </div>
  )
}

export function SubjectPage({ track }: { track: Track }) {
  const all = useAllProgress()
  const { next, started, statusOf } = useTrackProgress(track)
  return (
    <>
      <title>{`${track.title} | Engineering lab`}</title>
      <section className="bg-band">
        <div className="wrap grid items-center gap-8 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-16">
          <div>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.25rem)]">{track.headline}</h1>
            <p className="mt-4 max-w-[48ch] text-lg">{track.intro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              {next && <Link to={lessonPath(next)} className="btn bg-accent text-[#10223a]">{started ? 'Continue' : 'Start'} with {next.title}</Link>}
              <Link to="#interviews" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Practice an interview</Link>
            </div>
          </div>
          {track.id === 'system-design' ? <ServerDemo /> : <CodeDemo />}
        </div>
      </section>
      <section className="wrap py-12 lg:py-16">
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">Modules</h2>
            <p className="mt-2 text-muted">Start anywhere. Each module ends with a test that connects its topics.</p>
          </div>
          <TotalProgress title="Your progress" total={totalOf(track.modules, all)} />
        </div>
        <div className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {track.modules.map((module) => (
            <section key={module.title}>
              <div className="flex items-end justify-between gap-3 pb-2">
                <h3 className="text-xl">{module.title}</h3>
                <span className="text-sm font-semibold tabular-nums">{totalOf([module], all).percent}%<span className="sr-only"> complete</span></span>
              </div>
              <Bar percent={totalOf([module], all).percent} className="mb-2 h-2" />
              <ul>
                {module.lessons.map((title) => {
                  const lesson = lessons.find((l) => l.title === title)
                  return (
                    <li key={title} className="border-b border-line">
                      {lesson ? (
                        <Link to={lessonPath(lesson)} className="-mx-3 flex min-h-12 items-center justify-between gap-3 bg-band px-3 font-semibold hover:underline">
                          {title}<span className="text-sm">{statusOf(lesson)}</span>
                        </Link>
                      ) : (
                        <span className="flex min-h-12 items-center justify-between gap-3 text-muted">{title}<span className="text-sm">Planned</span></span>
                      )}
                    </li>
                  )
                })}
                {tests.filter((t) => t.module === module.title).map((test) => {
                  const best = all[testKey(test)]?.quizScore ?? 0
                  return (
                    <li key={test.id}>
                      <Link to={`/test/${test.id}`} className="-mx-3 flex min-h-12 items-center justify-between gap-3 bg-accent px-3 font-semibold text-[#10223a] hover:underline">
                        {test.title}
                        <span className="text-sm">{best >= passMark(test.questions) ? `Passed, ${best} of ${test.questions.length}` : best > 0 ? `Best ${best} of ${test.questions.length}` : `${test.minutes} minutes`}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
      <section id="interviews" className="bg-band">
        <div className="wrap grid gap-x-12 gap-y-8 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-16">
          <div>
            <h2 className="text-3xl">Interview practice</h2>
            <p className="mt-3 max-w-[48ch] text-lg">{track.id === 'system-design'
              ? 'You get a vague task, and you have to ask the right questions. Then you draw a system, and it is tested with real load.'
              : 'You get a vague task, and you have to ask the right questions. Then you write the code, and hidden tests check it.'}</p>
            <p className="mt-3 max-w-[48ch]">Each one takes about 35 minutes and ends with a verdict and what to learn next.</p>
          </div>
          <ul className="grid gap-3">
            {interviews.filter((x) => x.track === track.id).map((x) => {
              const best = all[interviewKey(x)]?.quizScore ?? 0
              return (
                <li key={x.id}>
                  <Link to={`/interview/${x.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-xl bg-panel px-5 py-3 text-ink hover:underline">
                    <span><strong className="block font-display text-lg leading-tight">{x.title}</strong><span className="text-muted">{x.about}</span></span>
                    <span className="text-sm font-semibold">{best > 0 ? `Best ${best} of 100` : `${x.minutes} minutes`}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
