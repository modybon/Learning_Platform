import { useState, type ReactNode } from 'react'
import { CAPACITY, MAX_SERVERS, metricsOf, type Config } from '../sim/loadBalancer'
import { FlowDiagram } from './FlowDiagram'
import { useSimulation } from './useSimulation'

const TRAFFIC = 520

/** The first thing a visitor sees: a website that fails until they add servers. */
export function RescueScene({ children }: { children: ReactNode }) {
  const [serverCount, setServerCount] = useState(1)
  const [round, setRound] = useState(0)
  const config: Config = { traffic: TRAFFIC, serverCount, balancer: true, algorithm: 'round-robin', healthChecks: true, slowServer: false }
  const { state, toggle, reset } = useSimulation(config)
  const failing = serverCount === 1 ? Math.max(metricsOf(state).errorRate, 0.01) : metricsOf(state).errorRate
  const bad = failing > 0.02
  const down = state.servers.filter((s) => !s.up).length
  const tooFew = (serverCount - down) * CAPACITY < TRAFFIC
  const behind = state.servers.some((s) => s.up && s.queue > CAPACITY / 4)
  const canCrash = serverCount >= 3

  const [title, text] = serverCount === 1 ? ['This website is crashing. Save it.', `${TRAFFIC} people a second want in, and one server can handle ${CAPACITY}.`]
    : down > 0 && tooFew ? ['Too few servers are left.', serverCount < MAX_SERVERS ? 'The others cannot carry its share. What would have helped?' : 'One spare covers one crash, not more. Restart a server.']
    : down > 0 && bad ? ['One server is gone.', 'It takes two seconds until the load balancer notices.']
    : down > 0 ? ['One crashed. The site did not.', 'After two seconds of errors, the other servers took over.']
    : tooFew ? ['Better, but not enough.', `Two servers can handle ${2 * CAPACITY} people a second.`]
    : bad ? ['Almost there.', 'The servers are catching up.']
    : ['You saved it.', `${behind ? 'The queues are getting shorter. ' : ''}${serverCount < MAX_SERVERS ? 'But what if one of the servers crashes? Try it.' : 'Now there is one to spare. Crash a server and see.'}`]

  return (
    <section className="bg-band">
      <div className="wrap grid items-center gap-x-10 gap-y-6 py-6 lg:min-h-[640px] lg:content-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-14">
        <div className="min-w-0 lg:self-end">
          <div aria-live="polite" className="flex min-h-[164px] flex-col justify-end lg:min-h-[310px]">
            <h1 className="text-[clamp(2.5rem,5.5vw,4.25rem)]">{title}</h1>
            <p className="mt-4 max-w-[40ch] text-lg">{text}</p>
          </div>
          <p className="mt-5 flex items-baseline gap-3">
            <strong className="min-w-[2.6ch] font-display text-6xl font-semibold tabular-nums">{Math.round(failing * 100)}%</strong>
            <span className="text-lg">of visitors get an error</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={serverCount === MAX_SERVERS} className="btn bg-accent text-[#10223a] disabled:opacity-50" onClick={() => setServerCount(serverCount + 1)}>Add a server</button>
            {serverCount > 1 && <button type="button" className="btn border border-ink" onClick={() => { setServerCount(1); setRound(round + 1); reset() }}>Start again</button>}
          </div>
        </div>
        <FlowDiagram key={round} config={config} state={state} running onToggle={canCrash ? toggle : undefined} className="h-[340px] w-full sm:h-[460px] lg:row-span-2" />
        <div className="lg:self-start">{children}</div>
      </div>
    </section>
  )
}
