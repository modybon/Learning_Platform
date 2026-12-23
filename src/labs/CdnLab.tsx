import { lazy, Suspense, useState } from 'react'
import { cdnMissions, cities, createCdn, GOAL_MS, loadEverywhere, MAX_EDGES, placeOf, toggleEdge, type CityResult, type Content, type LoadResult } from '../sim/cdn'
import { Choice, LabFrame, MissionPanel, useMissionCheck } from './shared'

// The 3D library is large, so only this lesson downloads it.
const Globe = lazy(() => import('../components/Globe'))

function has3d() {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null
  } catch {
    return false
  }
}

const SCALE = 600 // ms shown by a full bar
const describe = (r: CityResult) =>
  r.stale ? 'old image' : r.source === 'origin' ? 'from Virginia' : r.source === 'edge' ? `stored in ${placeOf(r.via).name}` : `Virginia via ${placeOf(r.via).name}`

export function CdnLab({ lessonId }: { lessonId: string }) {
  const [cdn, setCdn] = useState(createCdn)
  const [result, setResult] = useState<LoadResult | null>(null)
  const [loadId, setLoadId] = useState(0)
  const [focus, setFocus] = useState<string | null>(null)
  const [supported] = useState(has3d)
  const check = useMissionCheck(lessonId, cdnMissions)
  const full = cdn.edges.length >= MAX_EDGES
  const filled = Object.keys(cdn.copies).length

  const toggle = (id: string) => {
    if (full && !cdn.edges.includes(id)) return
    setCdn(toggleEdge(cdn, id))
    setResult(null) // the old times no longer apply
  }
  const load = () => {
    const next = loadEverywhere(cdn)
    setCdn(next.state)
    setResult(next.result)
    setLoadId(loadId + 1)
    check(next.result)
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={cdnMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className="btn bg-accent text-[#10223a]" onClick={load}>Load in every city</button>
            <Choice<Content> label="Content" value={cdn.content} onChange={(content) => { setCdn({ ...cdn, content }); setResult(null) }} options={[{ value: 'image', label: 'Image' }, { value: 'account', label: 'Account page' }]} />
            <button type="button" className="btn border border-ink" onClick={() => { setCdn({ ...cdn, version: cdn.version + 1 }); setResult(null) }}>Replace the image</button>
            <button type="button" className="btn border border-ink disabled:opacity-40" disabled={filled === 0} onClick={() => { setCdn({ ...cdn, copies: {} }); setResult(null) }}>Purge the edges</button>
            <button type="button" className="btn border border-ink" onClick={() => { setCdn(createCdn()); setResult(null) }}>Reset</button>
          </div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-line pt-4">
            <dt>Edges placed</dt><dd className="text-right font-semibold tabular-nums">{cdn.edges.length} of {MAX_EDGES}</dd>
            <dt>Edges with a stored image</dt><dd className="text-right font-semibold tabular-nums">{filled}</dd>
            <dt>Image version at the origin</dt><dd className="text-right font-semibold tabular-nums">{cdn.version}</dd>
          </dl>
        </>
      }
    >
      <div className="relative h-[340px] bg-soft sm:h-[460px]">
        {supported ? (
          <Suspense fallback={<p className="grid h-full place-items-center">Loading the globe…</p>}>
            <Globe edges={cdn.edges} results={result?.cities ?? null} loadId={loadId} focus={focus} onToggle={toggle} />
          </Suspense>
        ) : <p className="grid h-full place-items-center p-6 text-center">This browser cannot show 3D graphics. The city list below does everything the globe does.</p>}
      </div>
      <div className="border-t border-line p-4 sm:px-6">
        <p aria-live="polite" className="min-h-12">
          {result ? (
            <>
              <strong className={result.worst < GOAL_MS ? 'text-good' : 'text-bad'}>The slowest city waits {Math.round(result.worst)} ms.</strong>{' '}
              {result.stale > 0 ? `${result.stale} ${result.stale === 1 ? 'city' : 'cities'} got the old image.` : `Red lines take ${GOAL_MS} ms or longer.${result.cities.some((r) => r.source === 'edge-miss') ? ' Pale orange lines show edges asking the origin.' : ''}`}
            </>
          ) : 'Drag the globe to turn it. Click a city there or in the list to place an edge, then load.'}
        </p>
        <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
          {cities.map((c) => {
            const r = result?.cities.find((x) => x.city === c.id)
            const edge = cdn.edges.includes(c.id)
            const slow = r && r.ms >= GOAL_MS
            return (
              <li key={c.id} className="flex min-h-14 items-center gap-3 border-b border-line">
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2 leading-tight">
                    <button type="button" className="text-left font-semibold hover:underline" aria-label={`Show ${c.name} on the globe`} onClick={() => setFocus(c.id)}>{c.name}</button>
                    {r && <span className={`whitespace-nowrap font-semibold tabular-nums ${slow ? 'text-bad' : ''}`}>{Math.round(r.ms)} ms</span>}
                  </div>
                  {r && (
                    <>
                      <div className="mt-1 h-1.5 rounded bg-line" aria-hidden="true"><div className={`h-full rounded ${slow ? 'bg-bad' : 'bg-good'}`} style={{ width: `${Math.min(100, (r.ms / SCALE) * 100)}%` }} /></div>
                      <p className={`text-[13px] leading-snug ${r.stale ? 'font-semibold text-bad' : 'text-muted'}`}>{describe(r)}</p>
                    </>
                  )}
                </div>
                <button type="button" aria-pressed={edge} aria-label={`Edge server in ${c.name}`} disabled={full && !edge} onClick={() => { toggle(c.id); setFocus(c.id) }}
                  className={`btn min-w-24 border px-3! disabled:opacity-40 ${edge ? 'border-accent bg-accent text-[#10223a]' : 'border-ink'}`}>
                  {edge ? 'Remove' : 'Add edge'}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </LabFrame>
  )
}
