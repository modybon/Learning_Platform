import { useState } from 'react'
import { NetDiagram, type Packet } from '../components/NetDiagram'
import { createDns, currentIp, dnsMissions, lookup, secondsLeft, type Lookup } from '../sim/dns'
import { Choice, LabFrame, MissionPanel, useMissionCheck, useTimers } from './shared'

const HOP = 550
const sources = { browser: 'the browser cache', resolver: 'the resolver cache', authority: 'the site’s name server' }
const duration = (s: number) => (s >= 60 && s % 60 === 0 ? `${s / 60} min` : `${s} s`)

export function DnsLab({ lessonId }: { lessonId: string }) {
  const [dns, setDns] = useState(createDns)
  const [hop, setHop] = useState<{ index: number; run: Lookup } | null>(null)
  const [answer, setAnswer] = useState<Lookup | null>(null)
  const after = useTimers()
  const check = useMissionCheck(lessonId, dnsMissions)
  const busy = hop !== null

  const start = () => {
    const { state, result } = lookup(dns)
    const finish = () => {
      setHop(null)
      setDns(state)
      setAnswer(result)
      check(result)
    }
    if (result.hops.length === 0) return finish()
    setAnswer(null)
    result.hops.forEach((_, index) => after(index * HOP, () => setHop({ index, run: result })))
    after(result.hops.length * HOP, finish)
  }

  const packets: Packet[] = []
  if (hop) {
    const [from, to] = hop.run.hops[hop.index]
    const asking = to !== 'browser' && from !== 'root' && from !== 'tld' && from !== 'authority'
    const label = asking ? 'Where?' : from === 'root' ? 'Ask .com' : from === 'tld' ? 'Ask site' : hop.run.ip
    packets.push({ id: String(hop.index), from, to, label })
  }
  const cached = (entry: typeof dns.browser) => (secondsLeft(entry, dns.time) > 0 ? `Cached, ${duration(secondsLeft(entry, dns.time))}` : 'Cache empty')

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={dnsMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className="btn bg-accent text-[#10223a] disabled:opacity-50" disabled={busy} onClick={start}>Look up shop.example.com</button>
            <button type="button" className="btn border border-ink disabled:opacity-50" disabled={busy} onClick={() => setDns({ ...dns, time: dns.time + 60 })}>Wait 1 minute</button>
            <button type="button" className="btn border border-ink disabled:opacity-50" disabled={busy} onClick={() => setDns({ ...dns, moves: dns.moves + 1 })}>Move site to a new server</button>
            <button type="button" className="btn border border-ink disabled:opacity-50" disabled={busy || secondsLeft(dns.browser, dns.time) === 0} onClick={() => setDns({ ...dns, browser: null })}>Clear browser cache</button>
            <Choice label="TTL" value={dns.ttl} disabled={busy} onChange={(ttl) => setDns({ ...dns, ttl })} options={[60, 300, 600].map((t) => ({ value: t, label: duration(t) }))} />
            <p className="text-sm text-muted">TTL is how long an answer may be cached. A new TTL applies from the next full lookup.</p>
          </div>
        </>
      }
    >
      <NetDiagram
        className="min-h-[380px] flex-1" seconds={HOP / 1000} label="A browser, a resolver and three DNS servers"
        nodes={[
          { id: 'browser', x: 16, y: 50, title: 'Browser', detail: cached(dns.browser), look: 'client' },
          { id: 'resolver', x: 50, y: 50, title: 'Resolver', detail: cached(dns.resolver), look: 'main' },
          { id: 'root', x: 84, y: 17, title: 'Root server', detail: 'Knows .com' },
          { id: 'tld', x: 84, y: 50, title: '.com server', detail: 'Knows domains' },
          { id: 'authority', x: 84, y: 83, title: 'Site’s name server', detail: currentIp(dns) },
        ]}
        links={[['browser', 'resolver'], ['resolver', 'root'], ['resolver', 'tld'], ['resolver', 'authority']]}
        packets={packets}
      />
      <div aria-live="polite" className="min-h-28 border-t border-line p-4 sm:px-6">
        {busy ? <p>Looking up…</p> : answer ? (
          <>
            <p className="font-display text-2xl font-semibold tabular-nums">{answer.ip} <span className="text-base text-muted">in {answer.ms === 0 ? 'under 1' : `about ${answer.ms}`} ms</span></p>
            <p>The answer came from {sources[answer.source]}. {answer.stale && <strong className="text-bad">It is outdated: this was the old server.</strong>}</p>
          </>
        ) : <p className="text-muted">The browser knows the name but not the address. Look it up.</p>}
      </div>
    </LabFrame>
  )
}
