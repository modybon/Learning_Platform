import { useRef, useState } from 'react'
import { NetDiagram, type Packet } from '../components/NetDiagram'
import { crash, createCluster, followersOf, promote, read, repair, replicationMissions, setSlow, write, type Cluster, type WaitFor } from '../sim/replication'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Toggle, useMissionCheck, useTimers } from './shared'

const HOP = 550
const places = [{ x: 50, y: 18 }, { x: 84, y: 50 }, { x: 50, y: 82 }]
const posts = (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`
interface Note { text: string; bad?: boolean }

export function ReplicationLab({ lessonId }: { lessonId: string }) {
  const [cluster, setCluster] = useState(createCluster)
  const [packets, setPackets] = useState<Packet[]>([])
  const [note, setNote] = useState<Note | null>(null)
  const nonce = useRef(0)
  const after = useTimers()
  const check = useMissionCheck(lessonId, replicationMissions)
  const { copies, leader } = cluster
  const busy = packets.length > 0
  const id = (i: number) => `copy${i}`

  /** Plays the messages one group after the other, then runs `finish`. */
  const play = (groups: Omit<Packet, 'id'>[][], finish: () => void) => {
    const shown = groups.filter((g) => g.length > 0)
    shown.forEach((group, i) => {
      const show = () => setPackets(group.map((p) => ({ ...p, id: String(nonce.current++) })))
      if (i === 0) show()
      else after(i * HOP, show)
    })
    after(shown.length * HOP, () => { setPackets([]); finish() })
  }

  const publish = () => {
    const { cluster: next, event } = write(cluster)
    if (event.type !== 'write') return
    if (!event.ok) {
      setNote({ bad: true, text: copies[leader].alive ? 'The post was refused, because too few followers can confirm it.' : 'The post failed. Only the leader accepts writes, and it is down.' })
      return check(event)
    }
    const received = followersOf(cluster).filter((i) => next.copies[i].posts > copies[i].posts)
    setNote(null)
    play([[{ from: 'users', to: id(leader), label: 'New post' }], received.map((i) => ({ from: id(leader), to: id(i), label: 'Copy' }))], () => {
      setCluster(next)
      const waited = cluster.waitFor === 'none' ? 'without waiting for a follower' : cluster.waitFor === 'one' ? 'after one follower had it' : 'after both followers had it'
      setNote({ text: `The author was told “saved” after ${event.ms.toLocaleString('en-US')} ms, ${waited}.` })
      check(event)
    })
  }
  const readFrom = (i: number) => {
    const event = read(cluster, i)
    if (event.type !== 'read') return
    setNote(null)
    play([[{ from: id(i), to: 'users', label: posts(event.seen), bad: event.stale }]], () => {
      setNote(event.stale
        ? { bad: true, text: `${copies[i].name} shows ${posts(event.seen)}, but ${cluster.confirmed} were saved. The answer is outdated.` }
        : { text: `${copies[i].name} shows all ${event.seen} saved posts.` })
      check(event)
    })
  }
  const promoteOne = () => {
    const result = promote(cluster)
    if (result?.event.type !== 'promote') return
    const { name, lost } = result.event
    setCluster(result.cluster)
    setNote(lost > 0 ? { bad: true, text: `${name} is the new leader. ${posts(lost)} that users saw as saved ${lost === 1 ? 'is' : 'are'} gone.` } : { text: `${name} is the new leader. Every saved post is still there.` })
    check(result.event)
  }
  const apply = (next: Cluster, text: string, bad = false) => { setCluster(next); setNote({ text, bad }) }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={replicationMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className={primaryButton} disabled={busy} onClick={publish}>Publish a post</button>
            <Toggle label="Slow network between servers" checked={cluster.slow} disabled={busy} onChange={(slow) => setCluster(setSlow(cluster, slow))} />
            <Choice<WaitFor> label="Before saying “saved”" value={cluster.waitFor} disabled={busy} onChange={(waitFor) => setCluster({ ...cluster, waitFor })}
              options={[{ value: 'none', label: 'Wait for no follower' }, { value: 'one', label: 'Wait for one follower' }, { value: 'all', label: 'Wait for both followers' }]} />
          </div>
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            {!copies[leader].alive && <button type="button" className={primaryButton} disabled={busy || !followersOf(cluster).some((i) => copies[i].alive)} onClick={promoteOne}>Promote a follower</button>}
            <button type="button" className={plainButton} disabled={busy} onClick={() => { setCluster(createCluster()); setNote(null) }}>Reset</button>
          </div>
        </>
      }
    >
      <NetDiagram
        className="min-h-[380px] flex-1" seconds={HOP / 1000} label="Users and three database servers"
        nodes={[
          { id: 'users', x: 16, y: 50, title: 'Users', detail: `${cluster.confirmed} saved`, look: 'client' },
          ...copies.map((c, i) => ({ id: id(i), ...places[i], title: c.name, detail: c.alive ? `${i === leader ? 'Leader' : 'Follower'}, ${posts(c.posts)}` : 'Down', look: !c.alive ? 'down' as const : i === leader ? 'main' as const : 'plain' as const })),
        ]}
        links={[...copies.map((c, i): [string, string, boolean] => ['users', id(i), !c.alive]), ...followersOf(cluster).map((i): [string, string, boolean] => [id(leader), id(i), !copies[i].alive || !copies[leader].alive])]}
        packets={packets}
      />
      <p aria-live="polite" className={`min-h-20 border-t border-line p-4 sm:px-6 ${note?.bad ? 'font-semibold text-bad' : note ? '' : 'text-muted'}`}>
        {note?.text ?? (busy ? 'Sending…' : 'The leader accepts new posts and passes them on. All three servers can be read.')}
      </p>
      <ul className="border-t border-line px-4 sm:px-6">
        {copies.map((c, i) => (
          <li key={c.name} className="flex items-center gap-2 border-b border-line py-2 last:border-0">
            <span className="min-w-0 flex-1 leading-tight"><strong className="whitespace-nowrap">{c.name}</strong> <span className="text-muted">{!c.alive ? 'down' : i === leader ? 'leader' : 'follower'}</span></span>
            <button type="button" className={`${plainButton} px-4!`} disabled={busy || !c.alive} aria-label={`Read from ${c.name}`} onClick={() => readFrom(i)}>Read</button>
            <button type="button" className={`${plainButton} min-w-24 px-4!`} disabled={busy} aria-label={`${c.alive ? 'Crash' : 'Repair'} ${c.name}`}
              onClick={() => (c.alive ? apply(crash(cluster, i), `${c.name} crashed.${i === leader ? ' Nobody accepts new posts until you promote a follower.' : ''}`, i === leader) : apply(repair(cluster, i), `${c.name} is back${i === leader ? '' : ' as a follower'}.`))}>
              {c.alive ? 'Crash' : 'Repair'}
            </button>
          </li>
        ))}
      </ul>
    </LabFrame>
  )
}
