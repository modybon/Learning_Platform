import { useRef, useState } from 'react'
import { NetDiagram, type Packet } from '../components/NetDiagram'
import { capMissions, createTickets, cut, leftAt, reconnect, refuses, request, TICKETS, type CapEvent, type Policy, type Side } from '../sim/cap'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, useMissionCheck, useTimers } from './shared'

const HOP = 600
const names: Record<Side, string> = { europe: 'Europe', america: 'America' }
const tickets = (n: number) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`

function describe(e: CapEvent): { text: string; bad: boolean } {
  if (e.type === 'reconnect') {
    return e.oversold > 0
      ? { bad: true, text: `The two sides compared their sales: ${tickets(e.sold)} sold, but only ${TICKETS} exist. ${e.oversold === 1 ? 'One buyer' : `${e.oversold} buyers`} will be disappointed.` }
      : { bad: false, text: 'The cable is repaired and both sides agree again.' }
  }
  const place = names[e.side!]
  if (e.refused) return { bad: true, text: `${place} returned an error. It cannot reach the other side and refuses to guess.` }
  if (e.soldOut) return { bad: false, text: `${place} says the concert is sold out.` }
  if (e.type === 'buy') return { bad: e.oversold > 0, text: `${place} sold a ticket.${e.oversold > 0 ? ` That makes ${tickets(e.sold)} in total, and nobody knows yet.` : ''}` }
  return e.stale ? { bad: true, text: `${place} shows ${tickets(e.left)} left. That is outdated: ${e.sold} of ${TICKETS} are sold.` } : { bad: false, text: `${place} shows ${tickets(e.left)} left, which is correct.` }
}

export function CapLab({ lessonId }: { lessonId: string }) {
  const [state, setState] = useState(createTickets)
  const [packets, setPackets] = useState<Packet[]>([])
  const [last, setLast] = useState<CapEvent | null>(null)
  const nonce = useRef(0)
  const after = useTimers()
  const check = useMissionCheck(lessonId, capMissions)
  const busy = packets.length > 0
  const packet = (p: Omit<Packet, 'id'>): Packet => ({ ...p, id: String(nonce.current++) })

  const send = (type: 'check' | 'buy', side: Side) => {
    const { state: next, event } = request(state, type, side)
    const users = `${side}-users`
    setLast(null)
    setPackets([packet({ from: users, to: side, label: type === 'buy' ? 'Buy' : 'How many?' })])
    after(HOP, () => {
      setState(next)
      const bad = event.refused || event.stale
      const label = event.refused ? 'Error' : event.soldOut ? 'Sold out' : type === 'buy' ? 'Sold' : `${event.left} left`
      const sync = type === 'buy' && next !== state && state.connected
      setPackets([packet({ from: side, to: users, label, bad }), ...(sync ? [packet({ from: side, to: side === 'europe' ? 'america' : 'europe', label: 'Sync' })] : [])])
    })
    after(2 * HOP, () => { setPackets([]); setLast(event); check(event) })
  }
  const toggleCable = () => {
    if (state.connected) {
      setState(cut(state))
      return setLast(null)
    }
    const { state: next, event } = reconnect(state)
    setState(next)
    setLast(event)
    check(event)
  }
  const message = last && describe(last)

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={capMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice<Policy> label="When cut off" value={state.policy} disabled={busy || !state.connected} onChange={(policy) => setState({ ...state, policy })}
              options={[{ value: 'consistent', label: 'Never be wrong' }, { value: 'available', label: 'Always answer' }]} />
            <p className="text-sm text-muted">Choose this while the cable works.</p>
            <button type="button" className={state.connected ? plainButton : primaryButton} disabled={busy} onClick={toggleCable}>{state.connected ? 'Cut the cable' : 'Repair the cable'}</button>
          </div>
          {(['europe', 'america'] as const).map((side) => (
            <div key={side} className="border-t border-line pt-4">
              <h3 className="text-lg">{names[side]}</h3>
              <div className="mt-2 flex gap-2">
                <button type="button" className={`${plainButton} flex-1 px-2!`} disabled={busy} aria-label={`Check tickets in ${names[side]}`} onClick={() => send('check', side)}>Check</button>
                <button type="button" className={`${plainButton} flex-1 px-2!`} disabled={busy} aria-label={`Buy a ticket in ${names[side]}`} onClick={() => send('buy', side)}>Buy a ticket</button>
              </div>
            </div>
          ))}
          <button type="button" className={plainButton} disabled={busy} onClick={() => { setState(createTickets()); setLast(null) }}>Reset</button>
        </>
      }
    >
      <NetDiagram
        className="min-h-[380px] flex-1" seconds={HOP / 1000} label="Two data centers with their users"
        nodes={(['europe', 'america'] as const).flatMap((side) => {
          const x = side === 'europe' ? 22 : 78
          const off = refuses(state, side)
          return [
            { id: `${side}-users`, x, y: 20, title: 'Fans', detail: `in ${names[side]}`, look: 'client' as const },
            { id: side, x, y: 76, title: names[side], detail: off ? 'Not answering' : `${leftAt(state, side)} left`, look: off ? 'down' as const : 'main' as const },
          ]
        })}
        links={[['europe-users', 'europe'], ['america-users', 'america'], ['europe', 'america', !state.connected]]}
        packets={packets}
      />
      <div className="min-h-32 border-t border-line p-4 sm:px-6">
        <p aria-live="polite" className={message ? (message.bad ? 'font-semibold text-bad' : 'font-semibold') : 'text-muted'}>
          {message?.text ?? (busy ? 'Asking…' : state.connected ? `A concert has ${TICKETS} tickets, sold by two data centers. Buy one, or cut the cable between them.` : 'The cable is cut. Both data centers still run, but they cannot talk to each other.')}
        </p>
        <p className="mt-2 text-sm text-muted">Europe keeps two of the three copies of the data, so it still has a majority when the cable is cut.</p>
      </div>
    </LabFrame>
  )
}
