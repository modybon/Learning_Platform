import { useRef, useState } from 'react'
import { NetDiagram } from '../components/NetDiagram'
import { clientServerMissions, respond, type Outcome, type Resource } from '../sim/clientServer'
import { Choice, LabFrame, MissionPanel, useMissionCheck, useTimers } from './shared'

const CLIENTS = ['Laptop', 'Phone', 'Another app']
const TRAVEL = 1100
const WORK = 1000
const GIVE_UP = 1600

interface Active { id: number; client: string; phase: 'out' | 'work' | 'back' | 'lost'; label: string; bad: boolean }

export function ClientServerLab({ lessonId }: { lessonId: string }) {
  const [active, setActive] = useState<Active[]>([])
  const [log, setLog] = useState<(Outcome & { id: number })[]>([])
  const [resource, setResource] = useState<Resource>('/home')
  const [up, setUp] = useState(true)
  const isUp = useRef(true)
  const nextId = useRef(1)
  // Request id → most requests seen waiting together during its life.
  const waiting = useRef(new Map<number, number>())
  const after = useTimers()
  const check = useMissionCheck(lessonId, clientServerMissions)
  const checkLatest = useRef(check)
  checkLatest.current = check

  const send = (client: string) => {
    const id = nextId.current++
    const update = (change: Partial<Active>) => setActive((list) => list.map((a) => (a.id === id ? { ...a, ...change } : a)))
    waiting.current.set(id, 0)
    const count = waiting.current.size
    waiting.current.forEach((most, key) => waiting.current.set(key, Math.max(most, count)))
    setActive((list) => [...list, { id, client, phase: 'out', label: resource, bad: false }])

    const finish = (answer: Pick<Outcome, 'status' | 'text'>) => {
      const outcome: Outcome = { client, resource, ...answer, together: waiting.current.get(id) ?? 1 }
      waiting.current.delete(id)
      setActive((list) => list.filter((a) => a.id !== id))
      setLog((list) => [{ ...outcome, id }, ...list].slice(0, 4))
      checkLatest.current(outcome)
    }
    after(TRAVEL, () => {
      if (!isUp.current) {
        update({ phase: 'lost' })
        after(GIVE_UP, () => finish(respond(resource, false)))
        return
      }
      update({ phase: 'work' })
      after(WORK, () => {
        const answer = respond(resource, isUp.current)
        if (answer.status === null) {
          update({ phase: 'lost' })
          after(GIVE_UP, () => finish(answer))
          return
        }
        update({ phase: 'back', label: String(answer.status), bad: answer.status >= 400 })
        after(TRAVEL, () => finish(answer))
      })
    })
  }

  const working = active.filter((a) => a.phase === 'work').length
  const status = (client: string) => {
    const mine = active.find((a) => a.client === client)
    return !mine ? 'Ready' : mine.phase === 'lost' ? 'No reply…' : 'Waiting'
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={clientServerMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice label="Request" value={resource} onChange={setResource} options={(['/home', '/photo', '/missing'] as const).map((r) => ({ value: r, label: r }))} />
            {CLIENTS.map((client) => (
              <button key={client} type="button" className="btn bg-accent text-[#10223a] disabled:opacity-50" disabled={active.some((a) => a.client === client)} onClick={() => send(client)}>
                Send from {client.toLowerCase()}
              </button>
            ))}
            <button type="button" className="btn border border-ink" onClick={() => { isUp.current = !up; setUp(!up) }}>{up ? 'Stop the server' : 'Start the server'}</button>
          </div>
        </>
      }
    >
      <NetDiagram
        className="min-h-[330px] flex-1" seconds={TRAVEL / 1000} label="Three clients connected to one server"
        nodes={[
          ...CLIENTS.map((c, i) => ({ id: c, x: 17, y: 18 + i * 32, title: c, detail: status(c), look: 'client' as const })),
          { id: 'server', x: 82, y: 50, title: 'Server', detail: !up ? 'Stopped' : working ? `Working on ${working}` : 'Listening', look: up ? 'main' : 'down' },
        ]}
        links={CLIENTS.map((c) => [c, 'server'])}
        packets={active.filter((a) => a.phase === 'out' || a.phase === 'back').map((a) => ({
          id: `${a.id}-${a.phase}`, from: a.phase === 'out' ? a.client : 'server', to: a.phase === 'out' ? 'server' : a.client, label: a.label, bad: a.bad,
        }))}
      />
      <div className="min-h-44 border-t border-line p-4 sm:px-6">
        <h3 className="text-base">Replies, newest first</h3>
        {log.length === 0 ? <p className="mt-1 text-muted">Nothing yet. Send a request.</p> : (
          <ul className="mt-1 text-[15px]">
            {log.map((o) => (
              <li key={o.id} className="py-0.5"><strong className={o.status === 200 ? 'text-good' : 'text-bad'}>{o.status ?? 'Timeout'}</strong> {o.client}, {o.resource}: {o.text}</li>
            ))}
          </ul>
        )}
      </div>
    </LabFrame>
  )
}
