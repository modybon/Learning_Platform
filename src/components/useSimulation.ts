import { useCallback } from 'react'
import { createSim, step, TICK, toggleServer, type Config } from '../sim/loadBalancer'
import { useTicks } from './useTicks'

export function useSimulation(config: Config, running = true) {
  const [state, setState] = useTicks(createSim, step, config, TICK, running)
  const toggle = useCallback((id: number) => setState((s) => toggleServer(s, id)), [setState])
  const reset = useCallback(() => setState(createSim()), [setState])
  return { state, toggle, reset }
}
