import type { Mission } from './mission'

export type Side = 'europe' | 'america'
export type Policy = 'consistent' | 'available'
export const TICKETS = 3

export interface TicketState {
  policy: Policy
  connected: boolean
  /** Tickets each side sold itself. */
  sold: Record<Side, number>
  /** What each side knows about the sales of the other. */
  known: Record<Side, number>
}
export interface CapEvent {
  type: 'check' | 'buy' | 'reconnect'
  side?: Side
  connected: boolean
  refused: boolean
  soldOut: boolean
  /** Tickets left according to the side that answered. */
  left: number
  stale: boolean
  sold: number
  oversold: number
}

export const createTickets = (): TicketState => ({ policy: 'consistent', connected: true, sold: { europe: 0, america: 0 }, known: { europe: 0, america: 0 } })
export const otherSide = (side: Side): Side => (side === 'europe' ? 'america' : 'europe')
export const totalSold = (s: TicketState) => s.sold.europe + s.sold.america
export const leftAt = (s: TicketState, side: Side) => TICKETS - s.sold[side] - s.known[side]
/** Europe holds two of the three copies, so only it can still reach a majority. */
export const refuses = (s: TicketState, side: Side) => !s.connected && s.policy === 'consistent' && side === 'america'

const sync = (s: TicketState): TicketState => (s.connected ? { ...s, known: { europe: s.sold.america, america: s.sold.europe } } : s)

export function request(state: TicketState, type: 'check' | 'buy', side: Side): { state: TicketState; event: CapEvent } {
  const refused = refuses(state, side)
  const soldOut = type === 'buy' && leftAt(state, side) <= 0
  const next = type === 'buy' && !refused && !soldOut ? sync({ ...state, sold: { ...state.sold, [side]: state.sold[side] + 1 } }) : state
  const left = leftAt(next, side)
  return {
    state: next,
    event: {
      type, side, connected: state.connected, refused, soldOut, left, sold: totalSold(next),
      stale: !refused && left !== TICKETS - totalSold(next), oversold: Math.max(0, totalSold(next) - TICKETS),
    },
  }
}

export const cut = (s: TicketState): TicketState => ({ ...s, connected: false })
export function reconnect(s: TicketState): { state: TicketState; event: CapEvent } {
  const state = sync({ ...s, connected: true })
  const sold = totalSold(state)
  return { state, event: { type: 'reconnect', connected: true, refused: false, soldOut: false, left: Math.max(0, TICKETS - sold), stale: false, sold, oversold: Math.max(0, sold - TICKETS) } }
}

export const capMissions: Mission<CapEvent>[] = [
  {
    title: 'Agree while connected',
    task: 'Buy a ticket in Europe, then check what America shows.',
    learned: 'While the cable works, both sides stay up to date and both can answer. There is nothing to choose yet.',
    done: (e) => e.type === 'check' && e.side === 'america' && e.connected && e.sold > 0,
  },
  {
    title: 'Refuse to guess',
    task: 'Choose “Never be wrong”, cut the cable, and try to buy a ticket in America.',
    learned: 'America cannot know what Europe has sold, so it returns an error. The data stays correct, but some users get no service.',
    done: (e) => e.type === 'buy' && e.refused,
  },
  {
    title: 'Answer anyway',
    task: 'Choose “Always answer”, cut the cable, and sell a ticket on one side. Then check the other side.',
    learned: 'Everybody gets an answer, but this one is outdated.',
    done: (e) => e.type === 'check' && e.stale && !e.refused,
  },
  {
    title: 'Sell too many',
    task: `There are only ${TICKETS} tickets. With the cable cut, sell more than that. Then repair the cable.`,
    learned: 'Both sides followed the rules and were wrong together. After the repair, somebody has to decide which buyers get their money back.',
    done: (e) => e.type === 'reconnect' && e.oversold > 0,
  },
]
