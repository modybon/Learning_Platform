import { useEffect, useRef, useState } from 'react'

/** Runs a pure simulation step on a timer. */
export function useTicks<State, Config>(create: () => State, step: (state: State, config: Config) => State, config: Config, seconds: number, running = true) {
  const [state, setState] = useState(create)
  // Read the settings through a ref so that changing one never restarts the
  // timer. Otherwise dragging a slider would freeze the simulation.
  const latest = useRef({ step, config })
  useEffect(() => {
    latest.current = { step, config }
  })
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      const now = latest.current
      setState((s) => now.step(s, now.config))
    }, seconds * 1000)
    return () => clearInterval(timer)
  }, [running, seconds])
  return [state, setState] as const
}
