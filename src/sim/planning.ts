import type { Mission } from './mission'

/* Requirements: a hair salon wants online booking. */

export type Need = 'book' | 'phone' | 'length' | 'hours' | 'reminder' | 'gift' | 'logo'
export const needs: { id: Need; feature: string; cost: number; must: boolean; without: string }[] = [
  { id: 'book', feature: 'Customers choose a free time', cost: 3, must: true, without: 'Nobody can book anything.' },
  { id: 'phone', feature: 'Staff enter phone bookings in the same calendar', cost: 2, must: true, without: 'Two customers arrive at the same time, one booked by phone.' },
  { id: 'length', feature: 'Each service has its own length', cost: 3, must: true, without: 'A two-hour coloring was booked into half an hour.' },
  { id: 'hours', feature: 'Working hours for each person', cost: 2, must: true, without: 'Customers book Anna on her day off.' },
  { id: 'reminder', feature: 'Reminder on the day before', cost: 2, must: true, without: 'One in four customers still forgets to come.' },
  { id: 'gift', feature: 'Gift cards', cost: 4, must: false, without: '' },
  { id: 'logo', feature: 'Animated logo', cost: 3, must: false, without: '' },
]
export const BUDGET = 12
export const MAX_QUESTIONS = 5
export const questions: { text: string; answer: string; reveals?: Need }[] = [
  { text: 'You want a modern design, right?', answer: 'Oh yes! Maybe the logo could move?', reveals: 'logo' },
  { text: 'What happens today when somebody calls to book?', answer: 'We write it in the paper calendar. Half of our customers will keep calling.', reveals: 'phone' },
  { text: 'Does it have to be fast?', answer: 'Yes, of course.' },
  { text: 'Tell me about the last day when things went wrong.', answer: 'Last Friday! Three people just forgot to come. That happens all the time.', reveals: 'reminder' },
  { text: 'Would you like gift cards as well?', answer: 'Sure, why not?', reveals: 'gift' },
  { text: 'What did your last five customers have done?', answer: 'Three haircuts of 30 minutes, and two colorings. Those take two hours.', reveals: 'length' },
  { text: 'Should it be an app or a website?', answer: 'Whatever you think is best.' },
  { text: 'Who works here, and when?', answer: 'Me every day. Anna only on Tuesdays and Thursdays.', reveals: 'hours' },
]
export const known = (asked: number[]): Need[] => ['book', ...asked.flatMap((q) => questions[q].reveals ?? [])]
export const costOf = (built: Need[]) => needs.filter((n) => built.includes(n.id)).reduce((sum, n) => sum + n.cost, 0)
export const unmet = (built: Need[]) => needs.filter((n) => n.must && !built.includes(n.id))

export const wishes: { vague: string; options: string[]; answer: number; notes: string[] }[] = [
  {
    vague: '“It has to be fast.”',
    options: ['Everything reacts quickly at all times.', 'Free times appear within 2 seconds on a phone, in 95 of 100 cases.', 'It uses the fastest database on the market.'],
    answer: 1, notes: ['How quick is quick? Two people could measure the same and disagree.', '', 'That is a solution. The customer never sees the database.'],
  },
  {
    vague: '“It has to be easy.”',
    options: ['In a test, 9 of 10 customers book without help in under 2 minutes.', 'It has large buttons and little text.', 'Even my grandmother can use it.'],
    answer: 0, notes: ['', 'That may help, but it does not tell you whether people succeed.', 'Which grandmother, and doing what? Nobody could check this.'],
  },
  {
    vague: '“Bookings must never get lost.”',
    options: ['The software contains no bugs.', 'Bookings are handled with great care.', 'After a power cut, every booking that was confirmed is still there.'],
    answer: 2, notes: ['Nobody can promise or prove that.', 'Care cannot be tested. What should happen, and when?', ''],
  },
]
export type RequirementsEvent = { kind: 'ask'; asked: number[] } | { kind: 'word'; picks: number[] } | { kind: 'build'; asked: number[]; built: Need[] }

export const requirementsMissions: Mission<RequirementsEvent>[] = [
  {
    title: 'Build what they said', task: '“Customers should be able to book online.” Ask nothing, and build exactly that.',
    learned: 'You built what was said, and it does not work in this salon. The owner did not hide anything. They just did not think of telling you.',
    done: (e) => e.kind === 'build' && e.asked.length === 0,
  },
  {
    title: 'Ask better questions', task: 'Go to the interview. You have time for 5 questions. Find four problems that the software has to solve.',
    learned: 'Questions about real days brought out real problems. “Would you like…?” only brought a polite yes.',
    done: (e) => e.kind === 'ask' && e.asked.length <= MAX_QUESTIONS && needs.every((n) => !n.must || known(e.asked).includes(n.id)),
  },
  {
    title: 'Can you test it?', task: 'Three wishes are too vague. Choose a wording for each that everyone would check in the same way.',
    learned: 'A good requirement tells you when you are done. It says what should happen, how well and for whom, and leaves the how to the developers.',
    done: (e) => e.kind === 'word' && wishes.every((w, i) => e.picks[i] === w.answer),
  },
  {
    title: 'Not everything', task: `You have ${BUDGET} days. Build what the salon cannot do without.`,
    learned: 'Gift cards were a wish, and the reminder was a need. Leaving something out on purpose is part of the job.',
    done: (e) => e.kind === 'build' && costOf(e.built) <= BUDGET && unmet(e.built).length === 0,
  },
]

/* Estimation: 1,000 simulated projects. */

export interface Task { name: string; best: number; likely: number; worst: number; must?: boolean }
export const tasks: Task[] = [
  { name: 'Login', best: 2, likely: 3, worst: 6, must: true },
  { name: 'Search', best: 2, likely: 4, worst: 9 },
  { name: 'Payment', best: 3, likely: 5, worst: 20, must: true },
  { name: 'Emails', best: 1, likely: 2, worst: 4 },
  { name: 'Reports', best: 3, likely: 5, worst: 9 },
]
export const PAYMENT = 2
/** What payment looks like after one day of trying it out. */
export const explored: Task = { name: 'Payment', best: 4, likely: 5, worst: 7, must: true }
export const RUNS = 1000

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
/** A triangular distribution: the likely value is the peak. */
function draw({ best, likely, worst }: Task, u: number) {
  const peak = (likely - best) / (worst - best)
  return u < peak ? best + Math.sqrt(u * (worst - best) * (likely - best)) : worst - Math.sqrt((1 - u) * (worst - best) * (worst - likely))
}
export const planOf = (on: boolean[], spike: boolean) => tasks.map((t, i) => (i === PAYMENT && spike ? explored : t)).filter((_, i) => on[i])
/** Length in whole days of each simulated project, sorted. */
export function simulate(on: boolean[], spike: boolean): number[] {
  const next = random(7)
  const plan = planOf(on, spike)
  return Array.from({ length: RUNS }, () => Math.ceil(plan.reduce((sum, t) => sum + draw(t, next()), spike ? 1 : 0))).sort((a, b) => a - b)
}
export const likelySum = (on: boolean[], spike: boolean) => planOf(on, spike).reduce((sum, t) => sum + t.likely, spike ? 1 : 0)
export const kept = (runs: number[], promise: number) => runs.filter((d) => d <= promise).length / runs.length
export interface EstimateEvent { on: boolean[]; spike: boolean; promise: number; kept: number }
const everything = (e: EstimateEvent) => e.on.every(Boolean)

export const estimationMissions: Mission<EstimateEvent>[] = [
  {
    title: 'Add up the likely days', task: 'The most likely days of all five tasks add up to 19. Promise 19 days and simulate.',
    learned: 'You kept almost none of these promises. A task can finish a little early, but it can also finish very late. The delays do not cancel out.',
    done: (e) => everything(e) && !e.spike && e.promise === 19,
  },
  {
    title: 'A promise you can keep', task: 'Find a promise that you keep in 80 to 90 of 100 projects.',
    learned: 'An honest estimate is a date together with a probability. “Day 30, with 84% confidence” tells people more than “19 days”.',
    done: (e) => everything(e) && !e.spike && e.kept >= 0.8 && e.kept <= 0.9,
  },
  {
    title: 'Buy knowledge', task: 'Spend one day on trying out payment. Then promise 26 days or less, and keep it in at least 80% of projects.',
    learned: 'One day of trying took the worst surprises away. Such an experiment is often called a spike. Do it for what you know least about.',
    done: (e) => everything(e) && e.spike && e.promise <= 26 && e.kept >= 0.8,
  },
  {
    title: 'The date is fixed', task: 'The fair opens on day 21. Keep that date in at least 85% of projects.',
    learned: 'The work did not get faster because the date was fixed. If the date cannot move, what you deliver has to.',
    done: (e) => e.promise <= 21 && e.kept >= 0.85,
  },
]

/* Agile: four sprints, and values that you only learn from users. */

export interface Story { name: string; area: 'Find' | 'Buy' | 'Return'; size: number; guess: number; real: number }
export const stories: Story[] = [
  { name: 'Search by photo', area: 'Find', size: 8, guess: 9, real: 2 },
  { name: 'Points program', area: 'Return', size: 8, guess: 9, real: 4 },
  { name: 'Search filters', area: 'Find', size: 5, guess: 8, real: 3 },
  { name: 'Wish list', area: 'Buy', size: 5, guess: 8, real: 3 },
  { name: 'Profile pictures', area: 'Return', size: 3, guess: 6, real: 1 },
  { name: 'Pay by invoice', area: 'Buy', size: 5, guess: 6, real: 7 },
  { name: 'Quick search', area: 'Find', size: 3, guess: 5, real: 9 },
  { name: 'Buy as a guest', area: 'Buy', size: 3, guess: 4, real: 10 },
  { name: 'Order again', area: 'Return', size: 3, guess: 4, real: 8 },
]
/** Turns up after sprint 2 and is worth something only in sprint 3. */
export const urgent = { name: 'New privacy law', size: 5, value: 12 }
export const URGENT = stories.length
export const CAPACITY = 8
export const SPRINTS = 4
export const sizeOf = (id: number) => (id === URGENT ? urgent.size : stories[id].size)

export interface Product { sprints: { picked: number[]; finished: number[]; value: number; overloaded: boolean }[]; planned: boolean }
export const startProduct: Product = { sprints: [], planned: false }
export const finishedIn = (p: Product) => p.sprints.flatMap((s) => s.finished)
export const valueOf = (p: Product) => p.sprints.reduce((sum, s) => sum + s.value, 0)
/** Real values are known for areas where users have tried something. */
export const learnedAreas = (p: Product) => new Set(finishedIn(p).filter((id) => id !== URGENT).map((id) => stories[id].area))
export const open = (p: Product) => [
  ...(p.sprints.length === 2 ? [URGENT] : []),
  ...stories.map((_, i) => i).filter((i) => !finishedIn(p).includes(i)),
]
export function sprint(p: Product, picked: number[]): Product {
  if (p.sprints.length >= SPRINTS || !picked.length) return p
  const overloaded = picked.reduce((sum, id) => sum + sizeOf(id), 0) > CAPACITY
  // Jumping between too many things costs time.
  let left = overloaded ? CAPACITY - 3 : CAPACITY
  const finished: number[] = []
  for (const id of picked) {
    if (sizeOf(id) > left) break
    left -= sizeOf(id)
    finished.push(id)
  }
  const value = finished.reduce((sum, id) => sum + (id === URGENT ? urgent.value : stories[id].real), 0)
  return { ...p, sprints: [...p.sprints, { picked, finished, value, overloaded }] }
}
/** The year's plan, made on day one from guesses alone. */
export const bigPlan = [[0], [1], [2, 4], [3, 6]]
export const followPlan = (): Product => ({ ...bigPlan.reduce(sprint, startProduct), planned: true })
const over = (p: Product) => p.sprints.length === SPRINTS

export const agileMissions: Mission<Product>[] = [
  {
    title: 'Stick to the plan', task: 'Plan all four sprints on day one, from guesses alone, and follow the plan.',
    learned: 'Every sprint was finished as planned, and customers got only 22 points of value. The plan was carried out well. It was just built on wrong guesses.',
    done: (p) => p.planned && over(p),
  },
  {
    title: 'Too much at once', task: `Start again. Put more than ${CAPACITY} points into one sprint, and see what gets finished.`,
    learned: 'More work was started and less was finished. Something half done is worth nothing to a customer.',
    done: (p) => p.sprints.some((s) => s.overloaded),
  },
  {
    title: 'Listen to the users', task: 'Start again. After each sprint, users tell you what is really worth it in the areas they tried. Reach 34 points.',
    learned: 'Small pieces from different areas brought early answers, and the backlog changed because of them. This is what sprints are for.',
    done: (p) => over(p) && !p.planned && valueOf(p) >= 34,
  },
  {
    title: 'Something came up', task: 'After sprint 2, a new law turns up. Finish it in sprint 3, and still reach 40 points.',
    learned: 'The new item simply went to the top of the backlog. With only one sprint planned in detail, a surprise costs little.',
    done: (p) => over(p) && finishedIn(p).includes(URGENT) && valueOf(p) >= 40,
  },
]

/* Technical debt: twelve weeks of choices. */

export type Week = 'quick' | 'clean' | 'repay'
export const WEEKS = 12
export const speedAt = (debt: number) => Math.max(0.2, 1 - debt * 0.1)
export interface DebtPoint { debt: number; speed: number; features: number }
/** The state after each week. The first entry is the start. */
export function history(weeks: Week[]): DebtPoint[] {
  const points: DebtPoint[] = [{ debt: 0, speed: 1, features: 0 }]
  for (const week of weeks) {
    const { debt, speed, features } = points[points.length - 1]
    const nextDebt = week === 'quick' ? debt + 1 : week === 'repay' ? Math.max(0, debt - 2) : debt
    points.push({ debt: nextDebt, speed: speedAt(nextDebt), features: features + (week === 'quick' ? 6 : week === 'clean' ? 4 : 0) * speed })
  }
  return points
}
const at = (weeks: Week[], n: number) => history(weeks.slice(0, n))[Math.min(n, weeks.length)]

export const debtMissions: Mission<Week[]>[] = [
  {
    title: 'Always the quick way', task: 'Take the quick way in all 12 weeks.',
    learned: 'It began with 6 features a week and ended with about one. Every shortcut slowed down everything that came after it.',
    done: (w) => w.length === WEEKS && w.every((x) => x === 'quick'),
  },
  {
    title: 'Always the clean way', task: 'Start again, and work cleanly in all 12 weeks.',
    learned: '48 features instead of 36. The clean way was behind for seven weeks, and then it was ahead for good.',
    done: (w) => w.length === WEEKS && w.every((x) => x === 'clean'),
  },
  {
    title: 'The trade fair', task: 'Start again. Have 16 features ready after week 3.',
    learned: 'Only shortcuts could do that, and here they were worth it. Taking on debt can be a good decision, if you know that you are doing it.',
    done: (w) => w.length >= 3 && at(w, 3).features >= 16,
  },
  {
    title: 'Pay it back', task: 'Have 16 features after week 3 again. By week 12, reach 44 features with no debt left.',
    learned: 'You met the date and paid the debt back right after it, before the interest could grow. That is the difference between a loan and a habit.',
    done: (w) => w.length === WEEKS && at(w, 3).features >= 16 && at(w, WEEKS).features >= 44 && at(w, WEEKS).debt === 0,
  },
]
