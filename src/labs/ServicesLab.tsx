import { useState } from 'react'
import { defaultServiceConfig, loadPage, NETWORK, parts, serviceMissions, type Design, type Page, type PageResult, type Part, type ServiceConfig } from '../sim/microservices'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Toggle, useMissionCheck } from './shared'

const nameOf = (id: Part) => parts.find((p) => p.id === id)!.name

function describe(r: PageResult): string {
  const page = r.page === 'product' ? 'The product page' : 'The checkout'
  if (r.culprit) return r.design === 'monolith' ? `Nothing works. ${nameOf(r.culprit)} crashed and took the whole program with it.` : `${page} failed, because it cannot do without ${nameOf(r.culprit)}.`
  if (r.missing.length) return `${page} works, but without ${r.missing.map(nameOf).join(' and ')}.`
  if (r.emailLater) return r.emailDown ? 'The order went through. The email waits in the queue until the service is back.' : 'The order went through. The email is sent from the queue a moment later.'
  return `${page} is complete.`
}

export function ServicesLab({ lessonId }: { lessonId: string }) {
  const [config, setConfig] = useState<ServiceConfig>(defaultServiceConfig)
  const [result, setResult] = useState<PageResult | null>(null)
  const check = useMissionCheck(lessonId, serviceMissions)
  const services = config.design === 'services'

  const set = (change: Partial<ServiceConfig>) => { setConfig({ ...config, ...change }); setResult(null) }
  const open = (page: Page) => {
    const r = loadPage(config, page)
    setResult(r)
    check(r)
  }
  const allDown = !services && config.down.length > 0

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={serviceMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <button type="button" className={primaryButton} onClick={() => open('product')}>Open the product page</button>
            <button type="button" className={primaryButton} onClick={() => open('checkout')}>Check out</button>
          </div>
          <div className="border-t border-line pt-4">
            <Choice<Design> label="Build the shop as" value={config.design} onChange={(design) => set({ design })} options={[{ value: 'monolith', label: 'One program' }, { value: 'services', label: 'Services' }]} />
            <Toggle label="Ask services at the same time" checked={config.parallel} disabled={!services} onChange={(parallel) => set({ parallel })} />
            <Toggle label="Send emails through a queue" checked={config.emailQueue} disabled={!services} onChange={(emailQueue) => set({ emailQueue })} />
          </div>
          <button type="button" className={plainButton} onClick={() => { setConfig(defaultServiceConfig); setResult(null) }}>Reset</button>
        </>
      }
    >
      <div aria-live="polite" className="min-h-32 border-b border-line p-4 sm:px-6">
        {result ? (
          <>
            <p className={`font-display text-2xl font-semibold tabular-nums ${result.ok ? 'text-good' : 'text-bad'}`}>{result.ok ? `Loaded in ${result.ms} ms` : 'Error'}</p>
            <p className="mt-1">{describe(result)}</p>
          </>
        ) : <p className="text-muted">Open a page to see which parts of the shop it needs and how long it takes.</p>}
      </div>
      <div className="flex-1 bg-soft p-4 sm:p-6">
        <div className={services ? '' : `rounded-2xl border-2 p-3 sm:p-4 ${allDown ? 'border-dashed border-bad' : 'border-ink'}`}>
          <h3 className="mb-3 text-lg">{services ? 'Five services, each its own program' : 'One program with five parts'}</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {parts.map((p) => {
              const down = config.down.includes(p.id)
              const used = result?.called.includes(p.id)
              const queued = result?.emailLater && p.id === 'email'
              return (
                <li key={p.id} className={`flex items-center gap-3 rounded-xl border-2 p-3 ${down ? 'border-dashed border-bad bg-panel' : used ? 'border-accent bg-panel' : 'border-line bg-panel'}`}>
                  <div className="min-w-0 flex-1 leading-tight">
                    <strong className="font-display text-lg">{p.name}</strong>
                    <p className="mt-0.5 text-sm text-muted">{down ? 'Crashed' : allDown ? 'Stopped too' : queued ? 'Works later' : `Takes ${p.ms} ms`}{used && !down && services && `, plus ${NETWORK} ms network`}</p>
                  </div>
                  <button type="button" className={`${plainButton} min-w-24 px-3!`} aria-label={`${down ? 'Repair' : 'Crash'} ${p.name}`} onClick={() => set({ down: down ? config.down.filter((d) => d !== p.id) : [...config.down, p.id] })}>{down ? 'Repair' : 'Crash'}</button>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="mt-3 text-sm text-muted">The product page needs Products. Reviews and Suggestions are optional. The checkout needs Products and Payment, and sends an email.</p>
      </div>
    </LabFrame>
  )
}
