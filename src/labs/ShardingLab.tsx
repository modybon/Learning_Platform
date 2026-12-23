import { useState } from 'react'
import { ask, CAPACITY, loads, lookups, MAX_SHARDS, moved, shardingMissions, START_SHARDS, TRAFFIC, type LookupId, type ShardKey } from '../sim/sharding'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, useMissionCheck } from './shared'

const number = (n: number) => Math.round(n).toLocaleString('en-US')
const keys: { value: ShardKey; label: string }[] = [
  { value: 'country', label: 'Country' }, { value: 'date', label: 'Sign-up date' }, { value: 'hash', label: 'Hash of the user ID' },
]
const TALLEST = 900 // requests a second shown by a full column

export function ShardingLab({ lessonId }: { lessonId: string }) {
  const [key, setKey] = useState<ShardKey>('country')
  const [shards, setShards] = useState(START_SHARDS)
  const [lookup, setLookup] = useState<LookupId>('user')
  const [asked, setAsked] = useState<number[]>([])
  const [note, setNote] = useState<string | null>(null)
  const check = useMissionCheck(lessonId, shardingMissions)
  const load = loads(key, shards)
  const hot = load.flatMap((l, i) => (l.requests > CAPACITY ? [i + 1] : []))

  const split = (next: ShardKey) => {
    setKey(next)
    setAsked([])
    setNote(null)
    check({ type: 'split', key: next, loads: loads(next, shards) })
  }
  const run = () => {
    const visited = ask(lookup, key, shards)
    setAsked(visited)
    setNote(visited.length === 1
      ? `Only shard ${visited[0] + 1} had to be asked, because the question contains the shard key.`
      : `All ${shards} shards had to be asked. The question does not contain the shard key, so the rows could be anywhere.`)
    check({ type: 'ask', key, asked: visited.length, shards })
  }
  const grow = () => {
    const next = shards === START_SHARDS ? MAX_SHARDS : START_SHARDS
    const share = moved(key, shards, next)
    setShards(next)
    setAsked([])
    setNote(`${Math.round(share * 100)}% of the users had to move to a different shard.`)
    if (next > shards) check({ type: 'grow', key, moved: share })
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={shardingMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice label="Split users by" value={key} onChange={split} options={keys} />
            <button type="button" className={plainButton} onClick={grow}>{shards === START_SHARDS ? 'Add a fifth shard' : 'Remove the fifth shard'}</button>
          </div>
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice label="Query" value={lookup} onChange={(l) => { setLookup(l); setAsked([]) }} options={lookups.map((l) => ({ value: l.id, label: l.name }))} />
            <button type="button" className={primaryButton} onClick={run}>Run the query</button>
          </div>
          <button type="button" className={plainButton} onClick={() => { setKey('country'); setShards(START_SHARDS); setAsked([]); setNote(null) }}>Reset</button>
        </>
      }
    >
      <div className="border-b border-line p-4 sm:px-6">
        <p>10,000 users send {number(TRAFFIC)} requests a second. One shard can handle {CAPACITY}.</p>
        <p className={`font-semibold ${hot.length ? 'text-bad' : 'text-good'}`}>{hot.length ? `Shard ${hot.join(' and ')} is overloaded.` : 'Every shard is below its limit.'}</p>
      </div>
      <div className="flex flex-1 flex-col bg-soft p-4 sm:p-6">
        <ul className="grid min-h-72 flex-1 auto-cols-fr grid-flow-col gap-1 sm:gap-5">
          {load.map((l, i) => {
            const over = l.requests > CAPACITY
            return (
              <li key={i} className={`flex min-w-0 flex-col rounded-xl border-2 px-0.5 py-2 text-center leading-tight sm:p-3 ${asked.includes(i) ? 'border-accent bg-panel' : 'border-transparent'}`}>
                <strong className={`text-[15px] tabular-nums sm:text-base ${over ? 'text-bad' : ''}`}>{number(l.requests)}/s</strong>
                <div className="relative my-2 min-h-44 flex-1" aria-hidden="true">
                  <div className={`absolute inset-x-1 bottom-0 rounded-t-lg transition-[height] duration-500 motion-reduce:transition-none sm:inset-x-3 ${over ? 'bg-bad' : 'bg-good'}`} style={{ height: `${Math.min(100, (l.requests / TALLEST) * 100)}%` }} />
                  <div className="absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: `${(CAPACITY / TALLEST) * 100}%` }} />
                </div>
                <span className="font-display text-[15px] font-semibold sm:text-base">Shard <br className="sm:hidden" />{i + 1}</span>
                <span className="mt-1 text-[13px] text-muted">{number(l.users)} users</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">The dashed line is the limit of one shard. New users are the most active.</p>
      </div>
      <p aria-live="polite" className={`min-h-20 border-t border-line p-4 sm:px-6 ${note ? '' : 'text-muted'}`}>{note ?? 'Run a query to see which shards it visits. They get an orange border.'}</p>
    </LabFrame>
  )
}
