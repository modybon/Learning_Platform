import type { Mission } from './mission'

export type Pattern = 'strategy' | 'decorator' | 'observer' | 'adapter'

// Strategy: several ways to do one job, all used in the same manner.
export interface Parcel { name: string; kg: number; km: number }
export const parcels: Parcel[] = [{ name: 'Small parcel', kg: 2, km: 3 }, { name: 'Large parcel', kg: 12, km: 300 }]
export const strategies = {
  post: { name: 'Post', price: (p: Parcel): number | null => 4 + 0.75 * p.kg },
  courier: { name: 'Courier', price: (_: Parcel): number | null => 9 },
  bike: { name: 'Bicycle', price: (p: Parcel): number | null => (p.km <= 5 ? 3 : null) },
}
export type Shipping = keyof typeof strategies
export const shippings = Object.keys(strategies) as Shipping[]
export const cheapest = (p: Parcel) => shippings.reduce((a, b) => ((strategies[b].price(p) ?? Infinity) < (strategies[a].price(p) ?? Infinity) ? b : a))

// Decorator: layers around an object that look like the object itself.
export type Layer = 'compress' | 'encrypt'
export interface FileState { kb: number; secret: boolean }
/** Runs the text through the layers, the first one first. */
export const write = (layers: Layer[]): FileState => layers.reduce<FileState>((f, layer) => (
  // Encrypted text looks random, and random data cannot be compressed.
  layer === 'compress' ? { ...f, kb: f.secret ? f.kb : f.kb * 0.3 } : { ...f, secret: true }
), { kb: 100, secret: false })

// Observer: an object tells whoever has signed up.
export const listeners = ['Email', 'Stock', 'Statistics'] as const
export type Listener = (typeof listeners)[number]

// Adapter: translates between two interfaces.
interface Payment { charge: (dollars: number) => number }
const oldBank: Payment = { charge: (dollars) => dollars }
const newBank = { pay: (cents: number) => cents / 100 }
export function charged(provider: 'old' | 'new', adapter: boolean, dollars: number): number {
  if (provider === 'old') return oldBank.charge(dollars)
  const payment: Payment = adapter ? { charge: (d) => newBank.pay(d * 100) } : { charge: (d) => newBank.pay(d) }
  return payment.charge(dollars)
}
export const CART = 20

export type PatternEvent =
  | { pattern: 'strategy'; picks: Shipping[] }
  | { pattern: 'decorator'; layers: Layer[] }
  | { pattern: 'observer'; reacting: Listener[]; edits: number }
  | { pattern: 'adapter'; provider: 'old' | 'new'; paid: number }

export const patternMissions: Mission<PatternEvent>[] = [
  {
    title: 'Swap the method', task: 'Strategy: choose the cheapest way to send each parcel, then calculate the prices.',
    learned: 'The shop asks every method the same question and does not care how it works out the answer. A new method means a new object, and no changes in the shop.',
    done: (e) => e.pattern === 'strategy' && e.picks.every((p, i) => p === cheapest(parcels[i])),
  },
  {
    title: 'Wrap it up', task: 'Decorator: save a text of 100 KB so that it is encrypted and takes less than 40 KB.',
    learned: 'Each layer looks like a file from the outside, so they can be stacked freely. The order still matters: encrypted text can no longer be compressed.',
    done: (e) => e.pattern === 'decorator' && write(e.layers).secret && write(e.layers).kb < 40,
  },
  {
    title: 'Tell everyone', task: 'Observer: place an order so that email, stock and statistics all react, without a single edit to the Order class.',
    learned: 'The order announces what happened, and the others sign up. It is publish/subscribe inside a single program.',
    done: (e) => e.pattern === 'observer' && e.reacting.length === 3 && e.edits === 0,
  },
  {
    title: 'Make it fit', task: `Adapter: switch to the new bank and charge the customer exactly $${CART}.`,
    learned: 'The adapter speaks the language of the shop on one side and that of the bank on the other. If you change banks again, only the adapter changes.',
    done: (e) => e.pattern === 'adapter' && e.provider === 'new' && Math.abs(e.paid - CART) < 0.001,
  },
]
