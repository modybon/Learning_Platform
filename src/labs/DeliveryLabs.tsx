import { useEffect, useState } from 'react'
import {
  branch, canMerge, canRevert, changes, choices, ciMissions, conflictHours, days, edit, gitMissions, headOf, jobs, lines, MAX_STAGE, merge, needsBuild,
  noPipeline, push, release, releaseMissions, revert, rollouts, schedule, startRepo, switchTo,
  type Branch, type CiEvent, type Outcome, type Pipeline, type Release, type Repo,
} from '../sim/delivery'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Stats, Toggle, useMissionCheck } from './shared'

/* Version control */

const STEP = 64
const rowOf = { main: 40, work: 110 }

function Graph({ repo }: { repo: Repo }) {
  const head = headOf(repo)
  const x = (id: number) => 40 + id * STEP
  const width = Math.max(x(repo.commits.length - 1) + 60, 320)
  return (
    <div className="overflow-x-auto" ref={(el) => { if (el) el.scrollLeft = el.scrollWidth }}>
      <svg width={width} height="150" role="img" aria-label={`${repo.commits.length} commits. You are on ${repo.at === 'main' ? 'main' : 'the branch'}.`}>
        {repo.commits.flatMap((c) => c.parents.map((p) => (
          <line key={`${p}-${c.id}`} x1={x(p)} y1={rowOf[repo.commits[p].on]} x2={x(c.id)} y2={rowOf[c.on]} stroke={c.on === 'work' || repo.commits[p].on === 'work' ? 'var(--accent)' : 'var(--ink)'} strokeWidth="4" />
        )))}
        {repo.commits.map((c) => (
          <g key={c.id}>
            {c === head && <circle cx={x(c.id)} cy={rowOf[c.on]} r="20" fill="none" stroke="var(--good)" strokeWidth="3" />}
            <circle cx={x(c.id)} cy={rowOf[c.on]} r="13" fill={c.on === 'work' ? 'var(--accent)' : 'var(--panel)'} stroke="var(--ink)" strokeWidth="3" />
            <text x={x(c.id)} y={rowOf[c.on] + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={c.on === 'work' ? '#10223a' : 'var(--ink)'}>{c.id + 1}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function GitLab({ lessonId }: { lessonId: string }) {
  const [repo, setRepo] = useState<Repo>(startRepo)
  const check = useMissionCheck(lessonId, gitMissions)
  const act = (next: Repo) => { setRepo(next); check(next) }
  const { page } = headOf(repo)
  const busy = repo.conflict.length > 0
  const versions = busy && repo.work !== null ? { main: repo.commits[repo.main].page, work: repo.commits[repo.work].page } : null

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={gitMissions} />
          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
            {repo.work === null
              ? <button type="button" className={primaryButton} onClick={() => act(branch(repo))}>Create a branch</button>
              : <button type="button" className={primaryButton} disabled={busy} onClick={() => act(switchTo(repo, repo.at === 'main' ? 'work' : 'main'))}>Switch to {repo.at === 'main' ? 'the branch' : 'main'}</button>}
            <button type="button" className={primaryButton} disabled={!canMerge(repo)} onClick={() => act(merge(repo))}>Merge the branch into main</button>
            <button type="button" className={plainButton} disabled={!canRevert(repo)} onClick={() => act(revert(repo))}>Undo the last commit</button>
            <button type="button" className={plainButton} onClick={() => setRepo(startRepo)}>Start again</button>
          </div>
        </>
      }
    >
      <div className="p-4 sm:px-6">
        <h3 className="text-lg">History</h3>
        <p className="text-sm text-muted">Top row: main. Bottom row: the branch. The ring shows where you are.</p>
        <Graph repo={repo} />
        <p aria-live="polite" className="min-h-14"><strong>Commit {headOf(repo).id + 1}, on {repo.at === 'main' ? 'main' : 'the branch'}:</strong> {headOf(repo).text}</p>
      </div>
      <div className="flex-1 bg-soft p-4 sm:p-6">
        {versions ? (
          <section aria-live="polite">
            <h3 className="text-xl text-bad">Conflict: both sides changed the same line</h3>
            <p className="mt-1">Which version should main have?</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(['main', 'work'] as Branch[]).map((side) => (
                <div key={side} className="flex flex-col rounded-xl border-2 border-line bg-panel p-4">
                  <strong>{side === 'main' ? 'On main' : 'On the branch'}</strong>
                  {repo.conflict.map((l) => <p key={l} className="mt-1 font-mono text-sm">{l}: {versions[side][l]}</p>)}
                  <button type="button" className={`${primaryButton} mt-4`} onClick={() => act(merge(repo, side))}>Keep this one</button>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h3 className="text-lg">shop.txt on {repo.at === 'main' ? 'main' : 'the branch'}</h3>
            <p className="text-sm text-muted">Change a line, and the change is committed.</p>
            <div className="mt-3 grid max-w-md gap-2 rounded-xl bg-panel p-4">
              {lines.map((l) => <Choice key={l} label={l[0].toUpperCase() + l.slice(1)} value={page[l]} options={choices[l].map((v) => ({ value: v, label: v }))} onChange={(v) => act(edit(repo, l, v))} />)}
            </div>
          </section>
        )}
      </div>
    </LabFrame>
  )
}

/* Continuous integration */

export function CiLab({ lessonId }: { lessonId: string }) {
  const [pipeline, setPipeline] = useState<Pipeline>(noPipeline)
  const [daysApart, setDaysApart] = useState(10)
  const [result, setResult] = useState<CiEvent | null>(null)
  const check = useMissionCheck(lessonId, ciMissions)
  const { start, total } = schedule(pipeline)
  const wrong = needsBuild(pipeline)
  const scale = Math.max(total, 15)

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={ciMissions} />
          <fieldset className="flex flex-col gap-1 border-t border-line pt-4">
            <legend className="sr-only">Stage of each check</legend>
            {jobs.map((j) => (
              <Choice
                key={j.id} label={`${j.name}, ${j.minutes} min`} value={pipeline[j.id]}
                options={[{ value: 0, label: 'Off' }, ...Array.from({ length: MAX_STAGE }, (_, i) => ({ value: i + 1, label: `Stage ${i + 1}` }))]}
                onChange={(s) => { setPipeline({ ...pipeline, [j.id]: s }); setResult(null) }}
              />
            ))}
          </fieldset>
          <div className="border-t border-line pt-4">
            <Choice label="People merge" value={daysApart} options={days.map((d) => ({ value: d, label: d === 1 ? 'every day' : d === 5 ? 'once a week' : 'every 2 weeks' }))} onChange={(d) => { setDaysApart(d); setResult(null) }} />
          </div>
          <button type="button" className={`${primaryButton} mt-auto`} disabled={wrong.length > 0} onClick={() => { const r = push(pipeline, daysApart); setResult(r); check(r) }}>Push ten changes</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Broken changes in main', value: result ? String(result.broken) : '–', bad: !!result?.broken },
        { label: 'Minutes until the result', value: String(total), bad: total > 15 },
        { label: 'Hours lost in conflicts', value: String(Math.round(conflictHours(daysApart))), bad: conflictHours(daysApart) > 10 },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Pipeline</h3>
        <ul className="mt-3 grid gap-2">
          {jobs.map((j) => (
            <li key={j.id} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
              <span className={`text-sm font-semibold leading-tight ${pipeline[j.id] ? '' : 'text-muted'}`}>{j.name}</span>
              <span className="relative h-9 rounded-md bg-panel">
                {pipeline[j.id] > 0
                  ? <span className={`absolute inset-y-0 rounded-md border-2 transition-all duration-500 ${wrong.includes(j.id) ? 'border-bad bg-panel' : 'border-[#10223a] bg-accent'}`} style={{ left: `${(start[j.id] / scale) * 100}%`, width: `${(j.minutes / scale) * 100}%` }} />
                  : <span className="flex h-full items-center px-3 text-sm text-muted">Off</span>}
              </span>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className={`mt-3 min-h-12 ${wrong.length ? 'font-semibold text-bad' : 'text-muted'}`}>
          {wrong.length ? 'The red bars test the result of the build, so the build has to be in an earlier stage.' : total ? `The last check ends after ${total} minutes.` : 'No checks yet. Choose a stage for a check to switch it on.'}
        </p>
        <h3 className="mt-4 text-lg">Ten changes</h3>
        <ol aria-live="polite" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {changes.map((c, i) => {
            const stopped = c && result?.pipeline[c]
            const [label, tone] = !result ? ['Waiting', 'border-line text-muted'] : !c ? ['Merged', 'border-good text-good'] : stopped ? ['Stopped', 'border-accent text-ink'] : ['Broke main', 'border-bad text-bad']
            return (
              <li key={i} className={`min-h-20 rounded-lg border-2 bg-panel px-3 py-2 ${tone}`}>
                <span className="text-sm text-muted">Change {i + 1}</span>
                <strong className="block leading-tight">{label}</strong>
                {stopped && <span className="text-sm text-muted">after {start[c] + jobs.find((j) => j.id === c)!.minutes} min</span>}
              </li>
            )
          })}
        </ol>
      </div>
    </LabFrame>
  )
}

/* Safe releases */

const rolloutNames = { all: 'Everyone at once', half: '50%, then 100%', small: '1%, 10%, 50%, 100%' }
const firstRelease: Release = { version: 2, rollout: 'all', watch: false, ready: false }

export function ReleaseLab({ lessonId }: { lessonId: string }) {
  const [plan, setPlan] = useState<Release>(firstRelease)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [shown, setShown] = useState(0) // phases already played
  const check = useMissionCheck(lessonId, releaseMissions)
  const change = (part: Partial<Release>) => { setPlan({ ...plan, ...part }); setOutcome(null) }
  const playing = !!outcome && shown < outcome.phases.length

  useEffect(() => {
    if (!outcome || shown >= outcome.phases.length) return
    const timer = setTimeout(() => {
      setShown(shown + 1)
      if (shown + 1 === outcome.phases.length) check({ ...plan, outcome })
    }, 900)
    return () => clearTimeout(timer)
  })

  const run = () => {
    setOutcome(release(plan))
    setShown(1)
  }
  const played = outcome?.phases.slice(0, shown) ?? []
  const now = played.at(-1)
  const failed = Math.round(played.reduce((n, p) => n + p.failed, 0))
  const share = now ? (now.back && !playing ? 0 : now.share) : 0
  const hurt = !!now && now.failed > 0 && share > 0
  const status = !now ? 'Everybody uses version 1. 1,000 orders arrive every minute.'
    : playing ? (now.back ? 'Something is wrong. The old version is coming back.' : `${now.share}% of the customers have the new version.`)
    : outcome?.stoppedAt ? `Stopped at ${outcome.stoppedAt}%. Everybody has version 1 again.` : `Everybody has version ${plan.version}. No problems.`

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={releaseMissions} />
          <div className="flex flex-col gap-1 border-t border-line pt-4">
            <Choice label="Release" value={plan.version} disabled={playing} options={[{ value: 2 as const, label: 'Version 2' }, { value: 3 as const, label: 'Version 3' }, { value: 4 as const, label: 'Version 4' }]} onChange={(version) => change({ version })} />
            <Choice label="To" value={plan.rollout} disabled={playing} options={(Object.keys(rollouts) as Release['rollout'][]).map((r) => ({ value: r, label: rolloutNames[r] }))} onChange={(rollout) => change({ rollout })} />
            <Toggle label="Watch the error rate" checked={plan.watch} disabled={playing} onChange={(watch) => change({ watch })} />
            <Toggle label="Keep the old version running" checked={plan.ready} disabled={playing} onChange={(ready) => change({ ready })} />
          </div>
          <button type="button" className={`${primaryButton} mt-auto`} disabled={playing} onClick={run}>Release</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Failed orders', value: outcome ? failed.toLocaleString('en-US') : '–', bad: failed > 0 },
        { label: 'Minutes passed', value: outcome ? String(played.reduce((n, p) => n + p.minutes, 0)) : '–' },
        { label: 'On the new version', value: `${share}%` },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <p aria-live="polite" className={`min-h-12 font-semibold ${hurt ? 'text-bad' : ''}`}>{status}</p>
        <div className="mx-auto mt-2 grid max-w-md grid-cols-10 gap-1.5" role="img" aria-label={`${share} of 100 customers have the new version`}>
          {Array.from({ length: 100 }, (_, i) => {
            const fresh = i < share
            // Spread the unlucky customers evenly.
            const rate = now ? now.failed / now.minutes / ((now.share / 100) * 1000) : 0
            const unlucky = fresh && hurt && (Math.floor((i + 1) * rate) > Math.floor(i * rate) || share === 1)
            return <span key={i} className={`aspect-square rounded-full transition-colors duration-500 ${unlucky ? 'bg-bad' : fresh ? 'bg-accent' : 'border-2 border-line bg-panel'}`} />
          })}
        </div>
        <p className="mt-3 text-center text-sm text-muted">Each dot is 1% of the customers. Orange: new version. Red: orders fail.</p>
        <ol className="mt-5 grid gap-2">
          {played.map((p, i) => (
            <li key={i} className={`flex min-h-11 flex-wrap items-center justify-between gap-x-4 rounded-lg border-l-4 bg-panel px-3 py-1 ${p.failed ? 'border-bad' : 'border-good'}`}>
              <span className="font-semibold">{p.back ? 'Going back to version 1' : `${p.share}% on version ${plan.version}`}</span>
              <span className="text-sm text-muted tabular-nums">{p.minutes} min, {Math.round(p.failed).toLocaleString('en-US')} failed</span>
            </li>
          ))}
        </ol>
      </div>
    </LabFrame>
  )
}
