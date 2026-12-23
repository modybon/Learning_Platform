import type { Mission } from './mission'

export const functions = [
  { id: 'addItem', calls: ['checkStock', 'cartTotal'] },
  { id: 'removeItem', calls: ['cartTotal'] },
  { id: 'cartTotal', calls: [] },
  { id: 'chargeCard', calls: ['cartTotal', 'printReceipt'] },
  { id: 'refundCard', calls: ['printReceipt'] },
  { id: 'printReceipt', calls: [] },
  { id: 'reserveStock', calls: ['checkStock'] },
  { id: 'orderSupplies', calls: ['checkStock'] },
  { id: 'checkStock', calls: [] },
] as const
export type Fn = (typeof functions)[number]['id']
export type Places = Record<Fn, number>
export const moduleNames = ['Module A', 'Module B', 'Module C']
export const callsOf = (fn: Fn): readonly Fn[] => functions.find((f) => f.id === fn)!.calls

export const startPlaces: Places = {
  addItem: 1, removeItem: 0, cartTotal: 0, chargeCard: 2, refundCard: 1, printReceipt: 0, reserveStock: 2, orderSupplies: 0, checkStock: 1,
}

/** Cart, payment and stock: each function next to the ones it works with. */
export const tidyPlaces: Places = {
  addItem: 0, removeItem: 0, cartTotal: 0, chargeCard: 1, refundCard: 1, printReceipt: 1, reserveStock: 2, orderSupplies: 2, checkStock: 2,
}

export const callersOf = (fn: Fn) => functions.filter((f) => callsOf(f.id).includes(fn)).map((f) => f.id)
export const crossings = (p: Places) => functions.reduce((n, f) => n + callsOf(f.id).filter((c) => p[c] !== p[f.id]).length, 0)
export const sizes = (p: Places) => moduleNames.map((_, m) => functions.filter((f) => p[f.id] === m).length)

/** Modules that have to be looked at when a function changes. */
export function touched(p: Places, fn: Fn, hidden: boolean): number[] {
  const all = [p[fn], ...(hidden ? [] : callersOf(fn).map((c) => p[c]))]
  return [...new Set(all)].sort()
}

export interface CouplingEvent { places: Places; hidden: boolean; changed?: Fn }
const tidy = (p: Places) => Math.min(...sizes(p)) >= 2 && crossings(p) <= 2
const count = (e: CouplingEvent) => (e.changed ? touched(e.places, e.changed, e.hidden).length : 0)

export const couplingMissions: Mission<CouplingEvent>[] = [
  {
    title: 'Start an avalanche', task: 'Find a function that affects all three modules when you change it.',
    learned: 'Its callers are spread over all modules. This is what tight coupling feels like: no change is small.',
    done: (e) => count(e) === 3,
  },
  {
    title: 'Avoid every crossing', task: 'Get rid of all calls between modules, whatever it takes.',
    learned: 'It works only with everything in one place. There is just one module left, and nobody can work on a part without knowing the whole.',
    done: (e) => crossings(e.places) === 0,
  },
  {
    title: 'What belongs together?', task: 'Use all three modules, with at least 2 functions in each and no more than 2 calls between them.',
    learned: 'Functions that work on the same thing belong together. That is high cohesion, and low coupling follows from it.',
    done: (e) => tidy(e.places),
  },
  {
    title: 'Close the door', task: 'Keep the three tidy modules. Change a function that another module uses, so that only its own module is affected.',
    learned: 'Others now rely on what the function promises and not on how it works. As long as the promise holds, you can rewrite everything behind it.',
    done: (e) => tidy(e.places) && e.hidden && count(e) === 1 && callersOf(e.changed!).some((c) => e.places[c] !== e.places[e.changed!]),
  },
]
