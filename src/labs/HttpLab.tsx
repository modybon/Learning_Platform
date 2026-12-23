import { useState } from 'react'
import { createStore, handle, httpMissions, sendsBody, type Exchange, type Method } from '../sim/http'
import { Choice, LabFrame, MissionPanel, useMissionCheck } from './shared'

const METHODS: { value: Method; label: string }[] = [
  { value: 'GET', label: 'GET (read)' },
  { value: 'POST', label: 'POST (create)' },
  { value: 'PUT', label: 'PUT (replace)' },
  { value: 'DELETE', label: 'DELETE (remove)' },
]
const block = 'mt-2 overflow-x-auto rounded-xl bg-[#10223a] p-4 font-mono text-[14px] leading-relaxed text-white'

export function HttpLab({ lessonId }: { lessonId: string }) {
  const [store, setStore] = useState(createStore)
  const [method, setMethod] = useState<Method>('GET')
  const [path, setPath] = useState('/books')
  const [title, setTitle] = useState('')
  const [last, setLast] = useState<Exchange | null>(null)
  const check = useMissionCheck(lessonId, httpMissions)

  const hasBody = sendsBody(method)
  const text = title.trim()
  // Ids stay listed after a delete so that the same request can be repeated.
  const paths = ['/books', ...Array.from({ length: store.nextId - 1 }, (_, i) => `/books/${i + 1}`), '/books/99']
  const draft = [
    `${method} ${path} HTTP/1.1`, 'Host: api.example.com',
    ...(hasBody ? ['Content-Type: application/json', '', JSON.stringify(text ? { title: text } : {})] : []),
  ].join('\n')

  const send = () => {
    const request = { method, path, title: hasBody ? text : '' }
    const result = handle(store, request)
    // Keep one step of history; that is all the missions need.
    const exchange: Exchange = { request, response: result.response, previous: last ? { ...last, previous: undefined } : undefined }
    setStore(result.store)
    setLast(exchange)
    check(exchange)
  }

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={httpMissions} />
          <form className="flex flex-col gap-3 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); send() }}>
            <Choice label="Method" value={method} onChange={setMethod} options={METHODS} />
            <Choice label="Path" value={path} onChange={setPath} options={paths.map((p) => ({ value: p, label: p }))} />
            <label className="font-semibold">Book title
              <input id="book-title" type="text" maxLength={40} autoComplete="off" value={title} disabled={!hasBody} placeholder={hasBody ? 'Type a title' : 'Only for POST and PUT'} onChange={(e) => setTitle(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-ink bg-panel px-3 text-base font-normal disabled:opacity-60" />
            </label>
            <button type="submit" className="btn bg-accent text-[#10223a]">Send request</button>
            <button type="button" className="btn border border-ink" onClick={() => { setStore(createStore()); setLast(null); setPath('/books') }}>Reset the data</button>
          </form>
        </>
      }
    >
      <div className="grid flex-1 content-start gap-6 bg-soft p-4 sm:p-6 xl:grid-cols-2">
        <section className="min-w-0">
          <h3 className="text-lg">Request to send</h3>
          <pre className={block}>{draft}</pre>
        </section>
        <section className="min-w-0" aria-live="polite">
          <h3 className="text-lg">Response</h3>
          {last ? (
            <>
              <p className={`mt-2 font-display text-2xl font-semibold ${last.response.status < 400 ? 'text-good' : 'text-bad'}`}>{last.response.status} {last.response.reason}</p>
              <p className="text-sm text-muted">for {last.request.method} {last.request.path}</p>
              {last.response.body === null ? <p className="mt-2">This response has no body.</p> : <pre className={block}>{JSON.stringify(last.response.body, null, 2)}</pre>}
            </>
          ) : <p className="mt-2 text-muted">Send a request to see the reply.</p>}
        </section>
      </div>
      <section className="border-t border-line p-4 sm:px-6">
        <h3 className="text-lg">Books on the server</h3>
        {store.books.length === 0 ? <p className="mt-2 text-muted">No books left.</p> : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {store.books.map((b) => <li key={b.id} className="max-w-full break-words rounded-lg border border-line px-3 py-1.5"><span className="tabular-nums text-muted">{b.id}</span> {b.title}</li>)}
          </ul>
        )}
      </section>
    </LabFrame>
  )
}
