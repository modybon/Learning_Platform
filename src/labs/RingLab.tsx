import { useMemo, useState } from 'react'
import { assign, compare, defaultRingConfig, keyPlace, KEYS, MAX_SERVERS, MIN_SERVERS, pointChoices, ringMissions, ringOf, shares, unevenness, type Method, type RingConfig } from '../sim/ring'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, useMissionCheck } from './shared'

const colors = ['#0b78b8', '#ff7a1a', '#2f9e5f', '#c2408f', '#8a6fe0', '#c79a00']
const DOTS = 120
const spot = (place: number, radius: number) => {
  const angle = place * 2 * Math.PI
  return [200 + Math.sin(angle) * radius, 200 - Math.cos(angle) * radius]
}
function arc(from: number, to: number, radius: number) {
  const length = (to - from + 1) % 1 || 1
  // A full circle cannot be drawn as a single arc.
  const end = length > 0.999 ? from + 0.999 : from + length
  const [x1, y1] = spot(from, radius)
  const [x2, y2] = spot(end, radius)
  return `M${x1} ${y1}A${radius} ${radius} 0 ${length > 0.5 ? 1 : 0} 1 ${x2} ${y2}`
}

export function RingLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<RingConfig>(defaultRingConfig)
  const [moved, setMoved] = useState<Set<number>>(new Set())
  const [note, setNote] = useState<string | null>(null)
  const check = useMissionCheck(lessonId, ringMissions)
  const owners = useMemo(() => assign(config), [config])
  const ring = useMemo(() => ringOf(config), [config])
  const load = useMemo(() => shares(config), [config])
  const onRing = config.method === 'ring'
  const average = KEYS / config.servers.length

  const setup = (change: Partial<RingConfig>) => {
    const next = { ...config, ...change }
    setConfig(next)
    setMoved(new Set())
    setNote(null)
    check({ type: 'setup', config: next, moved: 0, receivers: 0 })
  }
  const change = (type: 'add' | 'remove', server: number) => {
    const servers = type === 'add' ? [...config.servers, server].sort((a, b) => a - b) : config.servers.filter((s) => s !== server)
    const next = { ...config, servers }
    const result = compare(type, config, next)
    setConfig(next)
    setMoved(result.keys)
    const to = [...new Set([...result.keys].map((k) => assign(next)[k]))].sort((a, b) => a - b)
    setNote(`Server ${server} ${type === 'add' ? 'joined' : 'left'}. ${Math.round(result.moved * 100)}% of the keys moved, ${to.length === 1 ? `all to server ${to[0]}` : `to ${to.length} different servers`}.`)
    check(result)
  }
  const free = Array.from({ length: MAX_SERVERS }, (_, i) => i + 1).find((s) => !config.servers.includes(s))

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={ringMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice<Method> label="Find the server by" value={config.method} onChange={(method) => setup({ method })} options={[{ value: 'modulo', label: 'Hash modulo servers' }, { value: 'ring', label: 'Ring (consistent hashing)' }]} />
            <Choice label="Points per server" value={config.points} disabled={!onRing} onChange={(points) => setup({ points })} options={pointChoices.map((p) => ({ value: p, label: String(p) }))} />
            <button type="button" className={primaryButton} disabled={free === undefined} onClick={() => free !== undefined && change('add', free)}>Add a server</button>
            <button type="button" className={plainButton} onClick={() => { setConfig(defaultRingConfig); setMoved(new Set()); setNote(null) }}>Reset</button>
          </div>
        </>
      }
    >
      <p aria-live="polite" className={`min-h-20 border-b border-line p-4 sm:px-6 ${note ? 'font-semibold' : 'text-muted'}`}>{note ?? 'Each dot is a key, such as a user ID. Its colour shows which server stores it. Add or remove a server to see what moves.'}</p>
      <div className="grid flex-1 content-center items-center gap-6 bg-soft p-4 sm:p-6 xl:grid-cols-2">
        <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-md" role="img" aria-label={onRing ? `A ring with ${config.servers.length} servers and the keys between them` : `Keys on a circle, spread over ${config.servers.length} servers without any order`}>
          {onRing ? ring.map((p, i) => <path key={p.place} d={arc(ring[(i + ring.length - 1) % ring.length].place, p.place, 128)} fill="none" stroke={colors[p.server - 1]} strokeWidth={14} opacity={0.45} />)
            : <circle cx={200} cy={200} r={128} fill="none" stroke="var(--line)" strokeWidth={14} />}
          {Array.from({ length: DOTS }, (_, key) => {
            const [x, y] = spot(keyPlace(key), 128)
            return <circle key={key} cx={x} cy={y} r={moved.has(key) ? 7 : 5} fill={colors[owners[key] - 1]} stroke={moved.has(key) ? 'var(--ink)' : 'var(--panel)'} strokeWidth={moved.has(key) ? 2.5 : 1} />
          })}
          {onRing && config.points === 1 && ring.map((p) => {
            const [x, y] = spot(p.place, 170)
            const [x1, y1] = spot(p.place, 118)
            const [x2, y2] = spot(p.place, 150)
            return (
              <g key={p.server}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={3} />
                <circle cx={x} cy={y} r={20} fill={colors[p.server - 1]} />
                <text x={x} y={y} dy="0.36em" textAnchor="middle" fontSize={20} fontWeight={700} fill="#ffffff" stroke="#10223a" strokeWidth={3} paintOrder="stroke">{p.server}</text>
              </g>
            )
          })}
          <text x={200} y={192} textAnchor="middle" fontSize={22} fontWeight={600} fill="var(--ink)">{onRing ? 'Clockwise to' : 'No order:'}</text>
          <text x={200} y={220} textAnchor="middle" fontSize={22} fontWeight={600} fill="var(--ink)">{onRing ? 'the next server' : 'neighbours differ'}</text>
        </svg>
        <div>
          <h3 className="text-lg">Keys on each server</h3>
          <ul className="mt-2">
            {load.map(({ server, keys }) => (
              <li key={server} className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-2">
                <span className="font-semibold">Server {server}</span>
                <span className="flex items-center gap-2"><span className="h-5 rounded" aria-hidden="true" style={{ width: `${(keys / KEYS) * 100}%`, background: colors[server - 1] }} /><span className="tabular-nums">{Math.round((keys / KEYS) * 100)}%</span></span>
                <button type="button" className={`${plainButton} px-3!`} disabled={config.servers.length <= MIN_SERVERS} aria-label={`Remove server ${server}`} onClick={() => change('remove', server)}>Remove</button>
              </li>
            ))}
          </ul>
          <p className="mt-3">The busiest server holds <strong className="tabular-nums">{unevenness(config).toFixed(2)}</strong> times the average of {Math.round(average).toLocaleString('en-US')} keys.</p>
          <p className="mt-1 text-sm text-muted">{KEYS.toLocaleString('en-US')} keys are counted and {DOTS} of them are drawn. Outlined dots have just moved.</p>
        </div>
      </div>
    </LabFrame>
  )
}
