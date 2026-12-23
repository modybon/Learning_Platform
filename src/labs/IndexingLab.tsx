import { useState } from 'react'
import { indexes, indexingMissions, plan, queries, ROWS, writesPerInsert, type IndexId, type Plan, type QueryId } from '../sim/indexing'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Toggle, useMissionCheck } from './shared'

const SQUARES = 1000
const number = (n: number) => n.toLocaleString('en-US')
const time = (ms: number) => (ms < 1 ? 'under 1 ms' : `${Math.round(ms)} ms`)

/** Which of the 1,000 squares of the table a plan reads. New customers are at the end. */
function isRead(square: number, p: Plan | null) {
  if (!p) return false
  if (p.index === null) return true
  if (p.index === 'email') return square === 613
  if (p.index === 'country') return true // about 20 Norwegians in every 1,000 rows
  return square === SQUARES - 1
}

export function IndexingLab({ lessonId }: { lessonId: string }) {
  const [available, setAvailable] = useState<IndexId[]>([])
  const [query, setQuery] = useState<QueryId>('email')
  const [results, setResults] = useState<Partial<Record<QueryId, Plan>>>({})
  const [last, setLast] = useState<Plan | null>(null)
  const [inserted, setInserted] = useState(false)
  const check = useMissionCheck(lessonId, indexingMissions)

  const run = () => {
    const result = plan(query, available)
    setLast(result)
    setInserted(false)
    setResults({ ...results, [query]: result })
    check({ type: 'query', plan: result })
  }
  const insert = () => {
    setLast(null)
    setInserted(true)
    check({ type: 'insert', available })
  }
  const squares = Array.from({ length: SQUARES }, (_, i) => isRead(i, last))
  // One small square among a thousand is easy to miss, so it is drawn larger.
  const single = squares.filter(Boolean).length === 1

  const change = (id: IndexId, on: boolean) => {
    setAvailable(indexes.map((i) => i.id).filter((i) => (i === id ? on : available.includes(i))))
    setResults({})
    setLast(null)
    setInserted(false)
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={indexingMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice label="Query" value={query} onChange={(q) => { setQuery(q); setLast(null); setInserted(false) }} options={queries.map((q) => ({ value: q.id, label: q.name }))} />
            <button type="button" className={primaryButton} onClick={run}>Run the query</button>
          </div>
          <fieldset className="border-t border-line pt-4">
            <legend className="float-left mb-1 w-full font-semibold">Indexes</legend>
            <div className="clear-both">
              {indexes.map((i) => <Toggle key={i.id} label={i.name} checked={available.includes(i.id)} onChange={(on) => change(i.id, on)} />)}
            </div>
          </fieldset>
          <button type="button" className={plainButton} onClick={insert}>Add a customer</button>
        </>
      }
    >
      <pre className="overflow-x-auto bg-[#10223a] p-4 font-mono text-[14px] leading-relaxed text-white sm:px-6">{queries.find((q) => q.id === query)!.sql}</pre>
      <div aria-live="polite" className="min-h-40 border-b border-line p-4 sm:px-6">
        {last ? (
          <>
            <p className="font-display text-2xl font-semibold tabular-nums"><span className={last.rows > 100_000 ? 'text-bad' : 'text-good'}>{number(last.rows)} {last.rows === 1 ? 'row' : 'rows'} read</span> <span className="text-base text-muted">in {time(last.ms)}, to return {number(last.returned)}</span></p>
            <p className="mt-1"><strong>{last.index ? `Index used: ${indexes.find((i) => i.id === last.index)!.name}.` : 'Full table scan.'}</strong> {last.why}</p>
          </>
        ) : inserted ? (
          <>
            <p className="font-display text-2xl font-semibold tabular-nums">{writesPerInsert(available)} {available.length === 0 ? 'write' : 'writes'}</p>
            <p className="mt-1">One for the table{available.length > 0 && ` and one for each of the ${available.length === 1 ? 'index' : `${available.length} indexes`} you keep`}.</p>
          </>
        ) : <p className="text-muted">The table holds {number(ROWS)} customers. Run a query to see how much of it the database has to read.</p>}
      </div>
      <section className="bg-soft p-4 sm:p-6">
        <h3 className="text-lg">The customers table</h3>
        <p className="text-sm text-muted">Each square stands for 1,000 rows. It turns orange if the query reads at least one of them.</p>
        <div className="mt-3 grid grid-cols-[repeat(50,minmax(0,1fr))] gap-px sm:gap-0.5" aria-hidden="true">
          {squares.map((on, i) => {
            // A scan reads from top to bottom, so the colour arrives row by row.
            return <div key={i} className={`aspect-square rounded-[1px] ${on ? `bg-accent ${last?.index === null ? 'transition-colors duration-150 motion-reduce:transition-none' : single ? 'relative scale-200 outline-1 outline-ink' : ''}` : 'bg-line'}`} style={on && last?.index === null ? { transitionDelay: `${Math.floor(i / 50) * 40}ms` } : undefined} />
          })}
        </div>
      </section>
      <section className="flex-1 border-t border-line p-4 sm:px-6">
        <h3 className="text-lg">With these indexes</h3>
        <dl className="mt-2">
          {queries.map((q) => {
            const r = results[q.id]
            return (
              <div key={q.id} className="flex justify-between gap-4 border-b border-line py-2">
                <dt>{q.name}</dt>
                <dd className={`shrink-0 font-semibold tabular-nums ${r && r.rows > 500 ? 'text-bad' : ''}`}>{r ? `${number(r.rows)} ${r.rows === 1 ? 'row' : 'rows'}` : 'Not run yet'}</dd>
              </div>
            )
          })}
          <div className="flex justify-between gap-4 py-2"><dt>Add a customer</dt><dd className="font-semibold tabular-nums">{writesPerInsert(available)} {available.length === 0 ? 'write' : 'writes'}</dd></div>
        </dl>
      </section>
    </LabFrame>
  )
}
