import { motion, useReducedMotion } from 'motion/react'

export interface NetNode { id: string; x: number; y: number; title: string; detail?: string; look?: 'client' | 'main' | 'plain' | 'down' }
export interface Packet { id: string; from: string; to: string; label?: string; bad?: boolean }

const looks = {
  client: 'bg-[#10223a] text-white border-[#10223a] dark:border-[#a9bacb]',
  main: 'bg-accent text-[#10223a] border-accent',
  plain: 'bg-panel text-ink border-line',
  down: 'bg-panel text-bad border-bad border-dashed',
}

/** Boxes, links and travelling messages. Positions are percentages. */
export function NetDiagram({ nodes, links, packets, seconds, label, className = '' }: {
  nodes: NetNode[]; links: [from: string, to: string, broken?: boolean][]; packets: Packet[]; seconds: number; label: string; className?: string
}) {
  const still = useReducedMotion()
  const at = (id: string) => nodes.find((n) => n.id === id)!
  const pos = (id: string) => ({ left: `${at(id).x}%`, top: `${at(id).y}%` })
  // Messages stay on the line between two boxes, so they never cover a name.
  const along = (from: string, to: string, share: number) => ({
    left: `${at(from).x + (at(to).x - at(from).x) * share}%`,
    top: `${at(from).y + (at(to).y - at(from).y) * share}%`,
  })
  return (
    <div role="group" aria-label={label} className={`relative overflow-hidden bg-soft ${className}`}>
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {links.map(([a, b, broken]) => {
          const busy = packets.some((p) => (p.from === a && p.to === b) || (p.from === b && p.to === a))
          return <line key={a + b} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} stroke={broken ? 'var(--bad)' : 'var(--ink)'} strokeDasharray={broken ? '4 10' : undefined} strokeOpacity={busy || broken ? 0.7 : 0.25} strokeWidth={busy ? 4 : 2} vectorEffect="non-scaling-stroke" />
        })}
      </svg>
      {nodes.map((n) => (
        <div key={n.id} style={pos(n.id)} className={`absolute z-1 flex min-h-16 w-[29%] max-w-40 -translate-x-1/2 -translate-y-1/2 flex-col justify-center rounded-xl border-2 px-1 py-2 text-center leading-tight sm:px-3 ${looks[n.look ?? 'plain']}`}>
          <strong className="font-display text-[15px] sm:text-base">{n.title}</strong>
          {n.detail && <span className="mt-1 text-[13px] tabular-nums">{n.detail}</span>}
        </div>
      ))}
      {packets.map((p) => (
        <motion.div
          key={p.id} aria-hidden="true"
          initial={along(p.from, p.to, still ? 0.5 : 0.35)} animate={along(p.from, p.to, still ? 0.5 : 0.65)} transition={{ duration: still ? 0 : seconds, ease: 'linear' }}
          className={`absolute z-2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-[13px] font-semibold ${p.bad ? 'border-bad bg-panel text-bad' : 'border-[#10223a] bg-accent text-[#10223a]'}`}
        >
          {p.label ?? '•'}
        </motion.div>
      ))}
    </div>
  )
}
