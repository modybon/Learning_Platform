import { useState, type ReactNode } from 'react'
import { motion, MotionConfig } from 'motion/react'
import { callsOf, functions, startPlaces, tidyPlaces, touched, type Fn } from '../sim/coupling'

const CHANGED: Fn = 'cartTotal'
const spring = { type: 'spring', stiffness: 90, damping: 17 } as const

const stages = [
  { title: 'Now change one function.', text: 'This is the code of a small shop. Each line shows one function using another.', button: `Change ${CHANGED}` },
  { title: 'One change, three modules to check.', text: 'The functions that belong together are scattered, so every change spreads.', button: 'Untangle the modules' },
  { title: 'Everything has its place.', text: 'The same nine functions, sorted by what they work on. Each module now hides how it works inside.', button: 'Change it again' },
  { title: 'The same change, one module.', text: 'Nobody else has to know. That is what well-built code feels like.', button: 'Start again' },
]

/** Nine functions in three modules, first scattered and then in order. */
export function TangleScene({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState(0)
  const tidy = stage >= 2
  const changed = stage === 1 || stage === 3
  const places = tidy ? tidyPlaces : startPlaces
  const hit = changed ? touched(places, CHANGED, tidy) : []
  const names = tidy ? ['Cart', 'Payment', 'Stock'] : ['Helpers', 'Manager', 'Utils']
  // Centre of each function in percent of the drawing.
  const spot = (fn: Fn) => {
    const slot = functions.filter((f) => places[f.id] === places[fn]).findIndex((f) => f.id === fn)
    return { x: 17 + places[fn] * 33, y: 25 + slot * 20 }
  }
  const { title, text, button } = stages[stage]

  return (
    <section className="wrap grid items-center gap-x-12 gap-y-8 py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-20">
      <MotionConfig reducedMotion="user">
        <div className="relative h-[340px] min-w-0 max-lg:order-last sm:h-[440px]" role="img" aria-label={`Nine functions in the modules ${names.join(', ')}. ${changed ? `${hit.length} of 3 modules are affected by the change.` : ''}`}>
          {names.map((name, m) => (
            <div key={m} className={`absolute inset-y-0 w-[32%] rounded-2xl border-2 transition-colors duration-500 ${hit.includes(m) ? 'border-bad bg-bad/10' : 'border-line bg-soft'}`} style={{ left: `${1 + m * 33}%` }}>
              <p className={`pt-3 text-center font-display text-lg font-semibold sm:text-xl ${hit.includes(m) ? 'text-bad' : ''}`}>{name}</p>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {functions.flatMap((f) => callsOf(f.id).map((c) => {
              const a = spot(f.id)
              const b = spot(c)
              const hot = changed && c === CHANGED && (!tidy || places[f.id] === places[c])
              return (
                <motion.line
                  key={`${f.id}-${c}`} initial={false} transition={spring} animate={{ x1: a.x, y1: a.y, x2: b.x, y2: b.y }}
                  vectorEffect="non-scaling-stroke" stroke={hot ? 'var(--bad)' : 'var(--ink)'} strokeWidth={hot ? 4 : 2} strokeOpacity={hot ? 1 : 0.45}
                />
              )
            }))}
          </svg>
          {functions.map(({ id }) => {
            const { x, y } = spot(id)
            const main = id === CHANGED
            const affected = changed && callsOf(id).includes(CHANGED) && hit.includes(places[id])
            return (
              <motion.div key={id} initial={false} transition={spring} animate={{ left: `${x}%`, top: `${y}%` }} className="absolute w-0">
                <span className={`flex h-9 w-[100px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border-2 text-[13px] font-semibold sm:h-11 sm:w-[136px] sm:text-[15px] ${
                  main ? 'border-[#10223a] bg-accent text-[#10223a]' : affected ? 'border-bad bg-panel text-bad' : 'border-ink bg-panel text-ink'}`}>{id}</span>
              </motion.div>
            )
          })}
        </div>
      </MotionConfig>
      <div className="min-w-0">
        <div aria-live="polite" className="flex min-h-[172px] flex-col justify-end lg:min-h-[220px]">
          <h2 className="text-[clamp(2rem,4vw,3.25rem)]">{title}</h2>
          <p className="mt-4 max-w-[44ch] text-lg">{text}</p>
        </div>
        <button type="button" className={`btn mt-6 ${stage === 3 ? 'border border-ink' : 'bg-accent text-[#10223a]'}`} onClick={() => setStage((stage + 1) % stages.length)}>{button}</button>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  )
}
