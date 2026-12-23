import type { Mission } from './mission'

/* Unit tests: choose ages that expose broken versions of a ticket price. */

export type Price = number | 'error'
export const price = (age: number): Price => (age < 0 ? 'error' : age < 6 ? 0 : age < 18 ? 5 : age < 65 ? 10 : 7)
export const groups = [
  { name: 'Under 6', from: 0, price: 'free' },
  { name: '6 to 17', from: 6, price: '$5' },
  { name: '18 to 64', from: 18, price: '$10' },
  { name: '65 and over', from: 65, price: '$7' },
]
export const groupOf = (age: number) => (age < 0 ? -1 : groups.findLastIndex((g) => age >= g.from))

export interface Mutant { slip: string; price: (age: number) => Price }
export const mutants: Mutant[] = [
  { slip: 'age <= 6 instead of age < 6', price: (a) => (a === 6 ? 0 : price(a)) },
  { slip: 'age < 17 instead of age < 18', price: (a) => (a === 17 ? 10 : price(a)) },
  { slip: 'age > 65 instead of age >= 65', price: (a) => (a === 65 ? 10 : price(a)) },
  { slip: 'Children pay $6', price: (a) => (groupOf(a) === 1 ? 6 : price(a)) },
  { slip: 'Seniors pay the full price', price: (a) => (groupOf(a) === 3 ? 10 : price(a)) },
  { slip: 'A negative age is accepted', price: (a) => (a < 0 ? 0 : price(a)) },
]
export const catches = (ages: number[], m: Mutant) => ages.some((a) => m.price(a) !== price(a))
export const caught = (ages: number[]) => mutants.filter((m) => catches(ages, m)).length

export const unitMissions: Mission<number[]>[] = [
  {
    title: 'The obvious case', task: 'Test the price for a 30-year-old, and nothing else. Run it.',
    learned: 'The test passes, and all six broken versions pass it too. A green test only speaks for the case it checks.',
    done: (ages) => ages.length === 1 && ages[0] === 30,
  },
  {
    title: 'One from each group', task: 'Add tests until each of the four price groups has at least one.',
    learned: 'Wrong prices show up this way. Mistakes at the border between two groups slip through, unless a test stands right on it.',
    done: (ages) => groups.every((_, g) => ages.some((a) => groupOf(a) === g)),
  },
  {
    title: 'Look at the edges', task: 'Catch all six broken versions. Think of the first and last age of a group, and of input that makes no sense.',
    learned: 'Most slips happen at the edges: < or <=, 17 or 18. That is where tests are worth most.',
    done: (ages) => caught(ages) === mutants.length,
  },
  {
    title: 'No waste', task: 'Catch all six with only 4 tests.',
    learned: 'Four well-chosen tests beat forty random ones. Each covers a case that no other test covers.',
    done: (ages) => caught(ages) === mutants.length && ages.length <= 4,
  },
]

/* Integration tests: which kind of test finds which fault in a shop. */

export type Part = 'page' | 'orders' | 'payment' | 'database'
export type Link = 'page-orders' | 'orders-payment' | 'orders-database'
export type Journey = 'buy' | 'return'
export type Suite = Part | Link | Journey
export const parts: { id: Part; name: string }[] = [
  { id: 'page', name: 'Web page' }, { id: 'orders', name: 'Orders' }, { id: 'payment', name: 'Payment' }, { id: 'database', name: 'Database' },
]
export const links: { id: Link; name: string; ends: [Part, Part] }[] = [
  { id: 'page-orders', name: 'Page and orders', ends: ['page', 'orders'] },
  { id: 'orders-payment', name: 'Orders and payment', ends: ['orders', 'payment'] },
  { id: 'orders-database', name: 'Orders and database', ends: ['orders', 'database'] },
]
export const journeys: { id: Journey; name: string }[] = [{ id: 'buy', name: 'Buy a pair of shoes' }, { id: 'return', name: 'Return a pair of shoes' }]
const isPart = (s: Suite) => parts.some((p) => p.id === s)
const isLink = (s: Suite) => links.some((l) => l.id === s)
export const secondsOf = (s: Suite) => (isPart(s) ? 5 : isLink(s) ? 40 : 300)

/** `at` is where the fault is. Unit tests try rare cases, journeys only the usual path. */
export const faults: { text: string; at: Part | Link | 'whole' }[] = [
  { text: 'A price of $1,000 is cut off', at: 'page' },
  { text: 'An empty cart can be ordered', at: 'orders' },
  { text: 'A card that expired today is refused', at: 'payment' },
  { text: 'The name O’Brien cannot be saved', at: 'database' },
  { text: 'The page sends 3 May, the orders read 5 March', at: 'page-orders' },
  { text: 'Orders send dollars, payment expects cents', at: 'orders-payment' },
  { text: 'A column was renamed in the database only', at: 'orders-database' },
  { text: 'The cookie notice covers the Buy button', at: 'whole' },
]
export type Finding = 'missed' | 'somewhere' | 'exact'
export function findings(on: Suite[]): Finding[] {
  return faults.map(({ at }) => {
    if (at !== 'whole' && on.includes(at)) return 'exact'
    if (at === 'whole') return on.includes('buy') ? 'exact' : 'missed'
    const passes = isLink(at) && (on.includes('buy') || (on.includes('return') && at !== 'page-orders'))
    return passes ? 'somewhere' : 'missed'
  })
}
export const duration = (on: Suite[]) => on.reduce((sum, s) => sum + secondsOf(s), 0)

export const integrationMissions: Mission<Suite[]>[] = [
  {
    title: 'Every part works', task: 'Switch on the unit tests of all four parts, and nothing else. Run them.',
    learned: 'Each part was tested alone, so everything that goes wrong between two parts stayed hidden.',
    done: (on) => on.length === 4 && on.every(isPart),
  },
  {
    title: 'Only the big ones', task: 'Now switch on both tests in the browser, and nothing else.',
    learned: 'Ten minutes for a message like “buying failed”. The reason could be anywhere, and rare cases were not even tried.',
    done: (on) => on.length === 2 && on.includes('buy') && on.includes('return'),
  },
  {
    title: 'Find all eight', task: 'Combine tests so that no fault is missed.',
    learned: 'No single kind of test finds everything. Each one looks at something that the others cannot see.',
    done: (on) => findings(on).every((f) => f !== 'missed'),
  },
  {
    title: 'Fast and exact', task: 'Find all eight, and the exact place of each, in less than 8 minutes.',
    learned: 'Many quick tests, some for the connections, and very few through the whole system. This shape is known as the test pyramid.',
    done: (on) => findings(on).every((f) => f === 'exact') && duration(on) < 480,
  },
]

/* Test doubles: replace what a test cannot control. */

export type Double = 'real' | 'stub' | 'mock'
export type Helper = 'clock' | 'bank' | 'mailer' | 'prices'
export type Setup = Record<Helper, Double>
export type Broken = 'nothing' | 'mail' | 'price'
export const helpers: { id: Helper; name: string; about: string; options: Double[] }[] = [
  { id: 'clock', name: 'Clock', about: 'Tells which day it is. Weekdays have 10% off.', options: ['real', 'stub'] },
  { id: 'bank', name: 'Bank', about: 'Takes the money over the internet.', options: ['real', 'stub', 'mock'] },
  { id: 'mailer', name: 'Mailer', about: 'Sends the thank-you email.', options: ['real', 'stub', 'mock'] },
  { id: 'prices', name: 'Price calculator', about: 'Your own code. Quick, and always gives the same result.', options: ['real', 'stub'] },
]
export const allReal: Setup = { clock: 'real', bank: 'real', mailer: 'real', prices: 'real' }
export interface TestRun { passed: boolean[]; charged: number; mails: number; seconds: number }

/** Runs the same test ten times: twice each on Friday to Tuesday. */
export function runTen(setup: Setup, broken: Broken): TestRun {
  const passed = Array.from({ length: 10 }, (_, i) => {
    const weekend = i >= 2 && i <= 5
    if (setup.clock === 'real' && weekend) return false
    if (setup.bank === 'real' && (i === 1 || i === 8)) return false // the network failed
    if (broken === 'price' && setup.prices === 'real') return false
    return !(broken === 'mail' && setup.mailer === 'mock')
  })
  return {
    passed,
    charged: setup.bank === 'real' ? 4 * 18 + 4 * (setup.clock === 'real' ? 20 : 18) : 0,
    mails: setup.mailer === 'real' && broken !== 'mail' ? 10 : 0,
    seconds: (setup.bank === 'real' ? 20 : 0) + (setup.mailer === 'real' ? 5 : 0) + 0.1,
  }
}
export interface DoublesEvent { setup: Setup; broken: Broken; run: TestRun }
const quiet = (s: Setup) => s.clock !== 'real' && s.bank !== 'real' && s.mailer !== 'real'

export const doublesMissions: Mission<DoublesEvent>[] = [
  {
    title: 'Everything real', task: 'Leave everything real and run the test ten times. The code is correct.',
    learned: 'The code is fine, and the test failed anyway: on weekends, and whenever the network had a problem. It also cost real money.',
    done: (e) => e.broken === 'nothing' && Object.values(e.setup).every((d) => d === 'real'),
  },
  {
    title: 'Same result every time', task: 'Make all ten runs pass, without charging anyone or sending any email.',
    learned: 'Stand-ins for the clock, the bank and the mailer put the test in control. They are called test doubles.',
    done: (e) => e.broken === 'nothing' && e.run.passed.every(Boolean) && quiet(e.setup),
  },
  {
    title: 'Did the email go out?', task: 'Break the code so that it forgets the email. Choose a double that makes the test notice.',
    learned: 'A stub only answers. A mock also checks that it was called, which is what you need when the call itself is the result.',
    done: (e) => e.broken === 'mail' && quiet(e.setup) && e.run.passed.every((p) => !p),
  },
  {
    title: 'Too much is fake', task: 'Break the price calculation instead. Your test has to fail, still without money or emails.',
    learned: 'If you replace the calculator as well, the test checks only your own stand-ins. Keep quick, predictable code real.',
    done: (e) => e.broken === 'price' && quiet(e.setup) && e.run.passed.every((p) => !p),
  },
]

/* Test-driven development: grow roman(n) one test at a time. */

export const romanTests: [number, string][] = [[1, 'I'], [3, 'III'], [6, 'VI'], [4, 'IV'], [9, 'IX']]
export interface Tdd {
  tests: number // written
  passing: number
  clean: boolean
  mess: boolean // structure changed while a test was failing
  mostRed: number
  note: '' | 'no-need' | 'too-early'
}
export const startTdd: Tdd = { tests: 0, passing: 0, clean: false, mess: false, mostRed: 0, note: '' }
export type TddAction = 'test' | 'code' | 'clean' | 'undo'

export function canTdd(w: Tdd, action: TddAction) {
  if (w.mess) return action === 'undo'
  return action === 'test' ? w.tests < romanTests.length : action === 'clean' ? !w.clean : action !== 'undo'
}
export function tdd(w: Tdd, action: TddAction): Tdd {
  if (!canTdd(w, action)) return w
  switch (action) {
    case 'test': return { ...w, tests: w.tests + 1, mostRed: Math.max(w.mostRed, w.tests + 1 - w.passing), note: '' }
    case 'code': return w.passing < w.tests ? { ...w, passing: w.passing + 1, note: '' } : { ...w, note: 'no-need' }
    case 'clean':
      if (w.passing < w.tests) return { ...w, mess: true, note: '' }
      return w.passing < 4 ? { ...w, note: 'too-early' } : { ...w, clean: true, note: '' }
    case 'undo': return { ...w, mess: false, note: '' }
  }
}

/** The body of roman(n) that makes exactly the first `passing` tests pass. */
export function romanCode({ passing, clean }: Pick<Tdd, 'passing' | 'clean'>): string {
  if (clean) {
    const rows = [...(passing >= 5 ? ["[9, 'IX']"] : []), "[5, 'V']", "[4, 'IV']", "[1, 'I']"]
    return `const table = [${rows.join(', ')}]\nlet text = ''\nfor (const [value, letters] of table) {\n  while (n >= value) { text += letters; n -= value }\n}\nreturn text`
  }
  return [
    ...(passing >= 5 ? ["if (n === 9) return 'IX'"] : []),
    ...(passing >= 4 ? ["if (n === 4) return 'IV'"] : []),
    ...(passing >= 3 ? ["if (n >= 5) return 'V' + 'I'.repeat(n - 5)"] : []),
    ...(passing >= 2 ? ["return 'I'.repeat(n)"] : passing === 1 ? ["return 'I'"] : ['// nothing here yet']),
  ].join('\n')
}

export const tddMissions: Mission<Tdd>[] = [
  {
    title: 'Red', task: 'Write the first test, before there is any code.',
    learned: 'It fails, as it should. Now you know that the test can fail, and what the code has to do.',
    done: (w) => w.tests === 1 && w.passing === 0,
  },
  {
    title: 'Green, in small steps', task: 'Get three tests to pass. Never have more than one failing test at a time.',
    learned: 'The first version just returned I, which looks silly. The next test forced a better one. Tests pull the code forward.',
    done: (w) => w.passing === 3 && w.tests === 3 && w.mostRed === 1,
  },
  {
    title: 'Clean up', task: 'Add the fourth test and make it pass. Then clean up the chain of ifs while everything is green.',
    learned: 'The ifs became a table, and four passing tests showed that nothing broke. Red, green, refactor: that is the whole rhythm.',
    done: (w) => w.clean && w.passing === w.tests && w.mostRed === 1,
  },
  {
    title: 'A bug report', task: 'A customer reports that roman(9) is wrong. Handle it the same way: first a test that shows the bug, then the code.',
    learned: 'The test proved that you found the bug, and it will notice if the bug ever comes back.',
    done: (w) => w.clean && w.passing === 5 && w.mostRed === 1,
  },
]
