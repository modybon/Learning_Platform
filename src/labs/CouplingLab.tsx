import { useState } from 'react'
import { motion } from 'motion/react'
import { callsOf, couplingMissions, crossings, functions, moduleNames, sizes, startPlaces, touched, type Fn, type Places } from '../sim/coupling'
import { LabFrame, MissionPanel, plainButton, Stats, Toggle, useMissionCheck } from './shared'

export function CouplingLab({ lessonId }: { lessonId: string }) {
  const [places, setPlaces] = useState<Places>(startPlaces)
  const [hidden, setHidden] = useState(false)
  const [changed, setChanged] = useState<Fn | null>(null)
  const check = useMissionCheck(lessonId, couplingMissions)
  const hit = changed ? touched(places, changed, hidden) : []

  const move = (fn: Fn, to: number) => {
    const next = { ...places, [fn]: to }
    setPlaces(next)
    setChanged(null)
    check({ places: next, hidden })
  }
  const change = (fn: Fn) => {
    setChanged(fn)
    check({ places, hidden, changed: fn })
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={couplingMissions} />
          <div className="border-t border-line pt-4">
            <Toggle label="Callers rely only on the promise" checked={hidden} onChange={(on) => { setHidden(on); setChanged(null) }} />
            <p className="text-sm text-muted">Off: callers know how a function works inside, so they have to be checked after every change. On: they only know what it returns.</p>
          </div>
          <button type="button" className={`${plainButton} mt-auto`} onClick={() => { setPlaces(startPlaces); setHidden(false); setChanged(null) }}>Reset</button>
        </>
      }
    >
      <Stats items={[
        { label: 'Calls between modules', value: String(crossings(places)), bad: crossings(places) > 4 },
        { label: 'Functions in the largest module', value: String(Math.max(...sizes(places))) },
        { label: 'Affected by the change', value: changed ? `${hit.length} of 3` : '–', bad: hit.length > 1 },
      ]} />
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <div className="grid items-start gap-4 md:grid-cols-3">
          {moduleNames.map((name, m) => (
            <section key={name} className={`rounded-xl border-2 bg-panel p-3 ${hit.includes(m) ? 'border-bad' : 'border-line'}`}>
              <h3 className="flex flex-wrap justify-between gap-x-2 text-lg">{name}{hit.includes(m) && <span className="font-sans text-sm font-semibold text-bad">Affected</span>}</h3>
              <ul className="mt-2 flex min-h-12 flex-col gap-2">
                {functions.filter((f) => places[f.id] === m).map(({ id }) => (
                  <motion.li layout="position" key={id} className={`rounded-lg border p-2 ${changed === id ? 'border-bad' : 'border-line'}`}>
                    <strong className="font-mono text-[15px]">{id}</strong>
                    {callsOf(id).map((c) => (
                      <p key={c} className={`text-sm ${places[c] === m ? 'text-muted' : 'font-semibold text-bad'}`}>calls {c}{places[c] !== m && ` in ${'ABC'[places[c]]}`}</p>
                    ))}
                    <div className="mt-2 flex gap-1.5">
                      {moduleNames.map((target, t) => t !== m && (
                        <button key={target} type="button" aria-label={`Move ${id} to ${target}`} onClick={() => move(id, t)} className="min-h-10 min-w-0 flex-1 rounded-md border border-ink px-1 text-sm font-semibold hover:bg-soft">To {'ABC'[t]}</button>
                      ))}
                      <button type="button" aria-label={`Change ${id}`} onClick={() => change(id)} className="min-h-10 flex-[1.6] rounded-md bg-accent px-1 text-sm font-semibold text-[#10223a]">Change</button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </LabFrame>
  )
}
