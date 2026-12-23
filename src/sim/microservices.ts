import type { Mission } from './mission'

export type Part = 'products' | 'reviews' | 'tips' | 'payment' | 'email'
export type Design = 'monolith' | 'services'
export type Page = 'product' | 'checkout'

export const parts: { id: Part; name: string; ms: number }[] = [
  { id: 'products', name: 'Products', ms: 20 },
  { id: 'reviews', name: 'Reviews', ms: 60 },
  { id: 'tips', name: 'Suggestions', ms: 80 },
  { id: 'payment', name: 'Payment', ms: 100 },
  { id: 'email', name: 'Email', ms: 150 },
]
export const NETWORK = 10 // ms for one call to another service
const QUEUE = 5 // ms to leave a message
export const GOAL = 100

export interface ServiceConfig { design: Design; parallel: boolean; emailQueue: boolean; down: Part[] }
export const defaultServiceConfig: ServiceConfig = { design: 'monolith', parallel: false, emailQueue: false, down: [] }

export interface PageResult {
  design: Design
  page: Page
  ok: boolean
  ms: number
  /** Parts that were contacted. */
  called: Part[]
  /** Optional parts that did not answer. */
  missing: Part[]
  /** The part that made the page fail. */
  culprit: Part | null
  emailLater: boolean
  emailDown: boolean
}

const time = (id: Part) => parts.find((p) => p.id === id)!.ms

export function loadPage(c: ServiceConfig, page: Page): PageResult {
  const needed: Part[] = page === 'product' ? ['products', 'reviews', 'tips'] : ['products', 'payment', 'email']
  const optional: Part[] = page === 'product' ? ['reviews', 'tips'] : []
  const base = { design: c.design, page, emailDown: c.down.includes('email') }
  if (c.design === 'monolith') {
    // One program: if any part crashes, all of it is gone.
    const culprit = c.down[0] ?? null
    return { ...base, ok: !culprit, ms: culprit ? 0 : needed.reduce((sum, p) => sum + time(p), 0), called: culprit ? [] : needed, missing: [], culprit, emailLater: false }
  }
  const emailLater = page === 'checkout' && c.emailQueue
  const called = needed.filter((p) => !(emailLater && p === 'email'))
  const culprit = called.find((p) => c.down.includes(p) && !optional.includes(p)) ?? null
  const reached = culprit ? called.slice(0, called.indexOf(culprit) + 1) : called
  // A crashed service refuses the connection, which costs only the trip.
  const cost = reached.map((p) => NETWORK + (c.down.includes(p) ? 0 : time(p)))
  // Checkout steps depend on each other, so only the product page can ask for everything at once.
  const ms = (page === 'product' && c.parallel ? Math.max(...cost) : cost.reduce((a, b) => a + b, 0)) + (emailLater && !culprit ? QUEUE : 0)
  return { ...base, ok: !culprit, ms, called: reached, missing: called.filter((p) => optional.includes(p) && c.down.includes(p)), culprit, emailLater: emailLater && !culprit }
}

export const serviceMissions: Mission<PageResult>[] = [
  {
    title: 'One bug stops the shop',
    task: 'Keep the shop as a single program. Crash the suggestions, then open the product page.',
    learned: 'All parts share one process. A crash in the least important one takes the whole shop down.',
    done: (r) => r.design === 'monolith' && !r.ok,
  },
  {
    title: 'Contain the damage',
    task: 'Split the shop into services. With the suggestions still down, open the product page again.',
    learned: 'The page leaves out what it cannot get. This works only because the code was written to cope without it.',
    done: (r) => r.design === 'services' && r.page === 'product' && r.ok && r.missing.length > 0,
  },
  {
    title: 'Win back the time',
    task: `Repair everything. Load the complete product page from the services in under ${GOAL} ms.`,
    learned: 'Every call now crosses the network. Asking for independent parts at the same time makes up for it.',
    done: (r) => r.design === 'services' && r.page === 'product' && r.ok && r.missing.length === 0 && r.ms < GOAL,
  },
  {
    title: 'Sell without email',
    task: 'Crash the email service, then get an order through the checkout.',
    learned: 'The order leaves a message in a queue, and the email goes out once the service is back. A slow or broken helper no longer stops a sale.',
    done: (r) => r.design === 'services' && r.page === 'checkout' && r.ok && r.emailLater && r.emailDown,
  },
]
