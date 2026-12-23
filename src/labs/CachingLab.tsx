import { useEffect, useRef, useState } from 'react'
import { useTicks } from '../components/useTicks'
import {
  cacheMetrics, cachingMissions, changePrice, createCacheSim, DB_CAPACITY, defaultCacheConfig, emptyCache, PRODUCTS, stepCache, TICK, type CacheConfig,
} from '../sim/caching'
import { Choice, LabFrame, MissionPanel, useMissionCheck } from './shared'

const percent = (n: number) => `${(n * 100).toFixed(n > 0 && n < 0.1 ? 1 : 0)}%`
const price = (version: number) => `$${19 + version}`

export function CachingLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<CacheConfig>(defaultCacheConfig)
  const [running, setRunning] = useState(true)
  const [state, setState] = useTicks(createCacheSim, stepCache, config, TICK, running)
  const check = useMissionCheck(lessonId, cachingMissions)
  const latest = useRef(check)
  latest.current = check
  const m = cacheMetrics(state)
  const set = (change: Partial<CacheConfig>) => setConfig((c) => ({ ...c, ...change }))

  useEffect(() => latest.current({ config, state }), [state, config])

  const outdated = state.served !== state.version
  const products = [...state.cache.keys()].sort((a, b) => a - b)
  const parts = [
    { name: 'Cache', share: m.hitRate, color: 'bg-good' },
    { name: 'Database', share: m.missRate, color: 'bg-[#10223a] dark:bg-[#a9bacb]' },
    { name: 'Failed', share: m.errorRate, color: 'bg-bad' },
  ]

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={cachingMissions} />
          <div className="border-t border-line pt-3">
            <label htmlFor="traffic" className="flex justify-between font-semibold"><span>Traffic</span><span className="tabular-nums">{config.traffic} reads/s</span></label>
            <input id="traffic" type="range" min={100} max={1000} step={50} value={config.traffic} onChange={(e) => set({ traffic: Number(e.target.value) })} className="h-11 w-full" />
            <label htmlFor="size" className="flex justify-between font-semibold"><span>Cache size</span><span className="tabular-nums">{config.size === 0 ? 'Off' : `${config.size} products`}</span></label>
            <input id="size" type="range" min={0} max={200} step={20} value={config.size} onChange={(e) => set({ size: Number(e.target.value) })} className="h-11 w-full" />
            <Choice label="TTL" value={config.ttl} onChange={(ttl) => set({ ttl })} options={[{ value: 10, label: '10 seconds' }, { value: 60, label: '1 minute' }, { value: 300, label: '5 minutes' }]} />
            <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={config.deleteOnUpdate} onChange={(e) => set({ deleteOnUpdate: e.target.checked })} />
              Price changes delete the copy
            </label>
          </div>
          <div className="mt-auto grid gap-2">
            <button type="button" className="btn bg-accent text-[#10223a]" onClick={() => setState((s) => changePrice(s, config.deleteOnUpdate))}>Change price of product 1</button>
            <button type="button" className="btn border border-ink disabled:opacity-40" disabled={state.cache.size === 0} onClick={() => setState(emptyCache)}>Empty the cache</button>
            <div className="flex gap-2">
              <button type="button" className="btn flex-1 border border-ink" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
              <button type="button" className="btn flex-1 border border-ink" onClick={() => { setConfig(defaultCacheConfig); setState(createCacheSim()); setRunning(true) }}>Reset</button>
            </div>
          </div>
        </>
      }
    >
      <dl className="grid grid-cols-3 gap-3 p-4 sm:p-6">
        {[
          { label: 'Hit rate', value: percent(m.hitRate), bad: false },
          { label: 'Failed', value: percent(m.errorRate), bad: m.errorRate >= 0.01 },
          { label: 'Response time', value: m.latency === null ? 'None' : `${Math.round(m.latency)} ms`, bad: false },
        ].map((x) => (
          <div key={x.label}><dt className="text-sm text-muted">{x.label}</dt><dd className={`font-display text-2xl font-semibold tabular-nums sm:text-4xl ${x.bad ? 'text-bad' : ''}`}>{x.value}</dd></div>
        ))}
      </dl>
      <section className="bg-soft p-4 sm:p-6">
        <h3 className="text-lg">Who answers the reads</h3>
        <dl className="mt-3 grid gap-3">
          {parts.map((p) => (
            <div key={p.name} className="grid grid-cols-[80px_minmax(0,1fr)_64px] items-center gap-3">
              <dt>{p.name}</dt>
              <dd className="h-6"><div className={`h-full rounded ${p.color}`} style={{ width: `${p.share * 100}%` }} /></dd>
              <dd className="text-right font-semibold tabular-nums">{Math.round(p.share * config.traffic)}/s</dd>
            </div>
          ))}
        </dl>
        <p className={`mt-3 ${m.dbLoad > DB_CAPACITY ? 'font-semibold text-bad' : 'text-muted'}`}>The database is asked for {Math.round(m.dbLoad)} reads a second and can handle {DB_CAPACITY}.</p>
      </section>
      <section className="border-b border-line p-4 sm:px-6">
        <h3 className="text-lg">Price of product 1</h3>
        <p className="mt-1">Database: <strong className="tabular-nums">{price(state.version)}</strong>. Users see: <strong className={`tabular-nums ${outdated ? 'text-bad' : ''}`}>{price(state.served)}{outdated && ' (outdated)'}</strong></p>
      </section>
      <section className="min-h-44 flex-1 p-4 sm:px-6">
        <h3 className="text-lg">Inside the cache: {state.cache.size} of {PRODUCTS} products</h3>
        <p className="text-sm text-muted">{config.size === 0 ? 'The cache is off.' : 'Each square is one place, with the most popular products first. Product 1 is orange.'}</p>
        <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
          {Array.from({ length: config.size }, (_, i) => (
            <div key={i} className={`size-3.5 rounded-[3px] ${i >= products.length ? 'border border-line' : products[i] === 0 ? 'bg-accent' : 'bg-good'}`} style={i < products.length ? { opacity: products[i] === 0 ? 1 : 1 - (products[i] / PRODUCTS) * 0.8 } : undefined} />
          ))}
        </div>
      </section>
    </LabFrame>
  )
}
