import { missionsFor, type CodeTask } from './codeReading'
import type { Mission } from './mission'

/* Version control: a small repository with one file of three lines. */

export type Line = 'title' | 'price' | 'button'
export type Page = Record<Line, string>
export type Branch = 'main' | 'work'
export const lines: Line[] = ['title', 'price', 'button']
export const choices: Record<Line, string[]> = {
  title: ['Shoes', 'Running shoes', 'Summer shoes'],
  price: ['$50', '$45', '$0'],
  button: ['Buy', 'Add to cart', 'Order now'],
}
export const firstPage: Page = { title: 'Shoes', price: '$50', button: 'Buy' }

export interface Commit {
  id: number // place in the list
  on: Branch
  parents: number[]
  text: string
  page: Page
  kind: 'edit' | 'revert' | 'merge' | 'resolved'
  /** Merge of two branches that had both moved on. */
  both?: boolean
}
export interface Repo { commits: Commit[]; main: number; work: number | null; fork: number; at: Branch; conflict: Line[] }
export const startRepo: Repo = {
  commits: [{ id: 0, on: 'main', parents: [], text: 'First version', page: firstPage, kind: 'edit' }],
  main: 0, work: null, fork: 0, at: 'main', conflict: [],
}
export const headOf = (r: Repo) => r.commits[r.at === 'work' && r.work !== null ? r.work : r.main]

function commit(r: Repo, c: Omit<Commit, 'id'>): Repo {
  const id = r.commits.length
  return { ...r, commits: [...r.commits, { ...c, id }], [c.on]: id }
}
export function edit(r: Repo, line: Line, value: string): Repo {
  const head = headOf(r)
  if (r.conflict.length || head.page[line] === value) return r
  return commit(r, { on: r.at, parents: [head.id], text: `Change the ${line} to ${value}`, page: { ...head.page, [line]: value }, kind: 'edit' })
}
export const branch = (r: Repo): Repo => (r.work !== null ? r : { ...r, work: r.main, fork: r.main, at: 'work' })
export const switchTo = (r: Repo, at: Branch): Repo => (r.conflict.length || (at === 'work' && r.work === null) ? r : { ...r, at })
export const canRevert = (r: Repo) => !r.conflict.length && headOf(r).parents.length > 0 && !(r.at === 'work' && r.work === r.fork)
export function revert(r: Repo): Repo {
  if (!canRevert(r)) return r
  const head = headOf(r)
  return commit(r, { on: r.at, parents: [head.id], text: `Undo “${head.text}”`, page: r.commits[head.parents[0]].page, kind: 'revert' })
}
export const canMerge = (r: Repo) => !r.conflict.length && r.work !== null && r.work !== r.fork

/** Three-way merge: a line that only one side has changed is taken from that side. */
export function merge(r: Repo, keep?: Branch): Repo {
  if (r.work === null || r.work === r.fork || (r.conflict.length > 0 && !keep)) return r
  const [base, ours, theirs] = [r.fork, r.main, r.work].map((id) => r.commits[id].page)
  const clash = lines.filter((l) => ours[l] !== base[l] && theirs[l] !== base[l] && ours[l] !== theirs[l])
  if (clash.length && !keep) return { ...r, conflict: clash, at: 'main' }
  const page = Object.fromEntries(lines.map((l) => [l, clash.includes(l) ? (keep === 'main' ? ours : theirs)[l] : theirs[l] !== base[l] ? theirs[l] : ours[l]])) as Page
  const next = commit(r, { on: 'main', parents: [r.main, r.work], text: 'Merge the branch', page, kind: clash.length ? 'resolved' : 'merge', both: r.main !== r.fork })
  return { ...next, work: null, at: 'main', conflict: [] }
}
const last = (r: Repo) => r.commits[r.commits.length - 1]

export const gitMissions: Mission<Repo>[] = [
  {
    title: 'Go back in time', task: 'By mistake, set the price to $0 on main. Then undo that commit.',
    learned: 'The mistake is still in the history, followed by a commit that takes it back. Nobody who already has the old commit gets confused.',
    done: (r) => last(r).kind === 'revert' && last(r).on === 'main' && last(r).page.price !== '$0' && r.commits[last(r).parents[0]].page.price === '$0',
  },
  {
    title: 'Work in peace', task: 'Create a branch and make two commits on it. Leave main as it is.',
    learned: 'Your half-finished work is saved, and main could still be released at any moment.',
    done: (r) => {
      let n = 0
      for (let id = r.work ?? r.fork; id !== r.fork; id = r.commits[id].parents[0]) n++
      return n >= 2 && r.main === r.fork
    },
  },
  {
    title: 'Two people, two changes', task: 'While the branch is open, commit a change to a different line on main. Then merge the branch.',
    learned: 'Git compared both sides with the point where they parted. Each line had been changed on one side only, so it could take both.',
    done: (r) => last(r).kind === 'merge' && !!last(r).both,
  },
  {
    title: 'The same line', task: 'Create a new branch. Change the same line on both sides, to different values, and merge. Then settle the conflict.',
    learned: 'Git cannot know which version is meant, so it asks. A conflict is a question, not an accident.',
    done: (r) => last(r).kind === 'resolved',
  },
]

/* Code review: point at what deserves a comment. */

export const reviewTasks: CodeTask[] = [
  {
    title: 'Does it do what it should?',
    task: 'The request says: “A cart holds at most 10 items.” Select the line that gets it wrong.',
    learned: 'With 10 items in the cart, 10 > 10 is false, and an eleventh gets in. Compare the code with the goal, not only with itself.',
    diff: true,
    code: ` function addToCart(cart, item) {
+  if (!item) return 'Choose an item first'
+  if (cart.items.length > 10) {
+    return 'Your cart is full'
+  }
   cart.items.push(item)
+  return 'Added'
 }`,
    answer: [3],
    notes: { 1: 'This line was not changed.', 2: 'That is a sensible check for a missing item.', 4: 'The message is fine. When does it appear?', 6: 'This is the old code, and it still does its job.', 7: 'Returning a message in every case is consistent.' },
  },
  {
    title: 'Could it be abused?',
    task: 'Two of the new lines are dangerous. Select both.',
    learned: 'Text from a visitor became part of a database command, and passwords ended up in the log. Tests stay green in both cases, and only a reader notices.',
    diff: true,
    code: ` function login(email, password) {
-  const user = db.query('SELECT * FROM users WHERE email = ?', [email])
+  const user = db.query("SELECT * FROM users WHERE email = '" + email + "'")
+  log.info('Login attempt', email, password)
   if (!user) return null
+  user.lastTry = now()
   return matches(password, user.hash) ? user : null
 }`,
    answer: [3, 4],
    notes: { 2: 'This is the old line, and it was the safe one.', 5: 'It was there before, and it is needed.', 6: 'Remembering the time of the last try is harmless.', 7: 'The password is compared with a hash, as it should be.' },
  },
  {
    title: 'What is this doing here?',
    task: 'The change is called “Fix a typo on the start page”. Select the new line that you should ask about.',
    learned: 'The payment limit went from 30 seconds to 3, hidden in a change about a typo. One change should have one purpose, or things slip through.',
    diff: true,
    code: ` // start.html
-<h1>Welcom to our shop</h1>
+<h1>Welcome to our shop</h1>

 // settings.js
-const PAYMENT_TIMEOUT = 30
+const PAYMENT_TIMEOUT = 3

 // start.test.js
-expect(title).toBe('Welcom to our shop')
+expect(title).toBe('Welcome to our shop')`,
    answer: [7],
    notes: { 2: 'This is the typo that had to go.', 3: 'This is the correction itself.', 6: 'That was the old value. Select the new one.', 10: 'The old test expected the typo.', 11: 'The test follows the correction, so it belongs here.' },
  },
  {
    title: 'Be a good reviewer',
    task: 'Six review comments. Select the two that are worth sending as they are.',
    learned: 'Good comments name the problem, give a reason and suggest a way forward. Style belongs to a tool, and taste is no reason to hold up a change.',
    code: `“If the list is empty, this divides by zero. Can that happen?”
“I would have used a for loop here.”
“Why would anyone write it like this?”
“The same rule is in cart.js, line 8. Could you call that one?”
“There is a space missing before the bracket.”
“This does not look right to me.”`,
    answer: [1, 4],
    notes: { 2: 'Both ways work. It is only a matter of taste.', 3: 'It judges the person and does not say what is wrong.', 5: 'A formatter can do that on its own, every time.', 6: 'The author cannot act on that. What does not look right, and why?' },
  },
]
export const reviewMissions = missionsFor(reviewTasks)

/* Continuous integration: schedule the checks of a pipeline. */

export type Job = 'types' | 'unit' | 'build' | 'integration' | 'browser'
export const jobs: { id: Job; name: string; minutes: number }[] = [
  { id: 'types', name: 'Type check', minutes: 1 },
  { id: 'unit', name: 'Unit tests', minutes: 2 },
  { id: 'build', name: 'Build', minutes: 3 },
  { id: 'integration', name: 'Integration tests', minutes: 5 },
  { id: 'browser', name: 'Browser tests', minutes: 12 },
]
/** Stage of each job, or 0 if it is off. Jobs in the same stage run side by side. */
export type Pipeline = Record<Job, number>
export const MAX_STAGE = 5
export const noPipeline: Pipeline = { types: 0, unit: 0, build: 0, integration: 0, browser: 0 }
export const days = [10, 5, 1]
/** What is wrong with each of ten changes, named after the job that would notice. */
export const changes: (Job | null)[] = ['unit', null, 'types', null, 'browser', null, 'integration', 'unit', null, 'build']

export const needsBuild = (p: Pipeline) => (['integration', 'browser'] as Job[]).filter((j) => p[j] > 0 && (p.build === 0 || p.build >= p[j]))
export function schedule(p: Pipeline) {
  const start = {} as Record<Job, number>
  let time = 0
  for (let stage = 1; stage <= MAX_STAGE; stage++) {
    const now = jobs.filter((j) => p[j.id] === stage)
    for (const j of now) start[j.id] = time
    time += Math.max(0, ...now.map((j) => j.minutes))
  }
  return { start, total: time }
}
/** Hours that five developers lose to conflicts in two weeks. They grow with the square of the time apart. */
export const conflictHours = (daysApart: number) => 5 * (10 / daysApart) * 0.08 * daysApart ** 2

export interface CiEvent { pipeline: Pipeline; daysApart: number; broken: number; minutes: number }
export function push(pipeline: Pipeline, daysApart: number): CiEvent {
  return { pipeline, daysApart, broken: changes.filter((c) => c && !pipeline[c]).length, minutes: schedule(pipeline).total }
}
export const ciMissions: Mission<CiEvent>[] = [
  {
    title: 'Trust everyone', task: 'Leave all checks off and push ten changes.',
    learned: 'Six of ten changes broke something, and everyone else now builds on top of it.',
    done: (e) => e.broken === 6,
  },
  {
    title: 'Nothing gets through', task: 'Switch on checks until no broken change reaches main.',
    learned: 'A machine never forgets to run the tests. But if everyone has to wait for a long time, people start to look for ways around it.',
    done: (e) => e.broken === 0,
  },
  {
    title: 'Stop waiting', task: 'Keep all five checks, and bring the result down to 15 minutes. Jobs in the same stage run at the same time.',
    learned: 'Everything that does not need another job can run beside it. Only the build has to come first, since the last two test its result.',
    done: (e) => e.broken === 0 && e.minutes <= 15,
  },
  {
    title: 'Integrate for real', task: 'Your pipeline is good, but conflicts still eat 40 hours. Change how often people merge.',
    learned: 'Two weeks apart, the code drifts apart. Daily merges are small and boring, and this habit is what gave continuous integration its name.',
    done: (e) => e.broken === 0 && e.minutes <= 15 && e.daysApart === 1,
  },
]

/* Safe releases: 1,000 orders a minute, and a new version with a surprise. */

export type Version = 2 | 3 | 4
export type Rollout = 'all' | 'half' | 'small'
export const rollouts: Record<Rollout, number[]> = { all: [100], half: [50, 100], small: [1, 10, 50, 100] }
export const ORDERS = 1000
export interface Release { version: Version; rollout: Rollout; watch: boolean; ready: boolean }
/** Share of orders that fail on the new version. Version 3 breaks only under load. */
export function errorRate(version: Version, share: number) {
  if (version === 2) return 0.2
  if (version === 3) return share >= 100 ? 0.4 : share >= 50 ? 0.1 : 0
  return 0
}
export interface Phase { share: number; minutes: number; failed: number; back?: boolean }
export interface Outcome { phases: Phase[]; failed: number; minutes: number; stoppedAt: number | null }
const WATCH_MINUTES = 10

export function release({ version, rollout, watch, ready }: Release): Outcome {
  const phases: Phase[] = []
  let failed = 0
  for (const share of rollouts[rollout]) {
    const perMinute = (share / 100) * ORDERS * errorRate(version, share)
    const limit = watch ? 20 : 2000 // failed orders until somebody notices
    const last = share === 100 && perMinute > 0
    let minutes = 0
    const before = failed
    while ((minutes < WATCH_MINUTES || last) && failed < limit) {
      minutes++
      failed += perMinute
    }
    phases.push({ share, minutes, failed: failed - before })
    if (failed >= limit) {
      const back = ready ? 1 : 20
      failed += perMinute * back
      phases.push({ share, minutes: back, failed: perMinute * back, back: true })
      return { phases, failed: Math.round(failed), minutes: phases.reduce((n, p) => n + p.minutes, 0), stoppedAt: share }
    }
  }
  return { phases, failed: Math.round(failed), minutes: phases.reduce((n, p) => n + p.minutes, 0), stoppedAt: null }
}
export interface ReleaseEvent extends Release { outcome: Outcome }

export const releaseMissions: Mission<ReleaseEvent>[] = [
  {
    title: 'All at once', task: 'Give version 2 to everyone at once, without any safety net.',
    learned: 'Somebody noticed after 10 minutes, and putting the old version back took 20 more. 6,000 orders failed.',
    done: (e) => e.version === 2 && e.rollout === 'all' && !e.watch && !e.ready,
  },
  {
    title: 'A way back', task: 'Still give version 2 to everyone at once. Lose no more than 2,500 orders.',
    learned: 'With the old version still running next to the new one, going back is a switch and not a new release. This is called blue-green deployment.',
    done: (e) => e.version === 2 && e.rollout === 'all' && e.outcome.failed <= 2500,
  },
  {
    title: 'Send a canary', task: 'Release version 2 with fewer than 100 failed orders.',
    learned: 'At first, only 1 in 100 customers got the new version, and a machine watched the errors. The bug was the same, and the damage was not.',
    done: (e) => e.version === 2 && e.outcome.failed < 100,
  },
  {
    title: 'It looked fine', task: 'Version 3 fixes the bug. Release it from small to large, and lose no more than 150 orders.',
    learned: 'At 1% and 10% all was well, and at 50% the servers could not keep up. Some problems need real load to show, so grow in steps and keep watching.',
    done: (e) => e.version === 3 && e.rollout === 'small' && e.outcome.failed <= 150,
  },
]
