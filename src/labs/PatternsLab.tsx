import { useState, type ReactNode } from 'react'
import { useProgress } from '../progress'
import {
  CART, charged, listeners, parcels, patternMissions, shippings, strategies, write,
  type Layer, type Listener, type Pattern, type PatternEvent, type Shipping,
} from '../sim/patterns'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Toggle, useMissionCheck } from './shared'

const names: Record<Pattern, string> = { strategy: 'Strategy', decorator: 'Decorator', observer: 'Observer', adapter: 'Adapter' }
const order = Object.keys(names) as Pattern[]
type Report = (event: PatternEvent) => void

const Code = ({ children }: { children: string }) => <pre className="overflow-x-auto rounded-xl bg-[#10223a] p-4 font-mono text-sm leading-relaxed text-[#eaf3fa]">{children}</pre>
const Result = ({ good, children }: { good?: boolean; children: ReactNode }) => <p aria-live="polite" className={`min-h-7 text-lg font-semibold ${good === undefined ? 'text-muted' : good ? 'text-good' : 'text-bad'}`}>{children}</p>
const Scene = ({ code, children }: { code: string; children: ReactNode }) => <div className="flex flex-1 flex-col gap-5 bg-soft p-4 sm:p-6">{children}<Code>{code}</Code></div>

function StrategyScene({ report }: { report: Report }) {
  const [picks, setPicks] = useState<Shipping[]>(['post', 'post'])
  const [shown, setShown] = useState(false)
  const prices = parcels.map((p, i) => strategies[picks[i]].price(p))
  const sum = prices.reduce<number | null>((a, b) => (a === null || b === null ? null : a + b), 0)
  return (
    <Scene code={`parcel.shipping = new ${strategies[picks[0]].name}()   // or any other method\nconst price = parcel.shipping.price(parcel)`}>
      <ul className="grid gap-4 sm:grid-cols-2">
        {parcels.map((p, i) => (
          <li key={p.name} className="rounded-xl border-2 border-line bg-panel p-4">
            <strong className="font-display text-lg">{p.name}</strong>
            <p className="mb-2 text-sm text-muted">{p.kg} kg, {p.km} km away</p>
            <Choice label="Send by" value={picks[i]} options={shippings.map((s) => ({ value: s, label: strategies[s].name }))} onChange={(s) => { setPicks(picks.map((old, j) => (j === i ? s : old))); setShown(false) }} />
            <p className="mt-2 font-semibold tabular-nums">{!shown ? 'Price not calculated' : prices[i] === null ? 'Too far for a bicycle' : `$${prices[i].toFixed(2)}`}</p>
          </li>
        ))}
      </ul>
      <button type="button" className={`${primaryButton} self-start`} onClick={() => { setShown(true); report({ pattern: 'strategy', picks }) }}>Calculate the prices</button>
      <Result good={shown ? sum !== null : undefined}>{!shown ? 'Try different methods for each parcel.' : sum === null ? 'One of the parcels cannot be sent this way.' : `Together: $${sum.toFixed(2)}`}</Result>
    </Scene>
  )
}

function DecoratorScene({ report }: { report: Report }) {
  const [layers, setLayers] = useState<Layer[]>([])
  const [saved, setSaved] = useState<Layer[] | null>(null)
  const file = saved && write(saved)
  const add = (l: Layer) => { setLayers([...layers, l]); setSaved(null) }
  const classes: Record<Layer, string> = { compress: 'Compressed', encrypt: 'Encrypted' }
  return (
    <Scene code={`const file = ${layers.reduceRight((inner, l) => `new ${classes[l]}(${inner})`, 'new File("letter.txt")')}\nfile.save(text)   // works the same with any number of layers\n// The outermost layer handles the text first.`}>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={plainButton} disabled={layers.length > 3} onClick={() => add('compress')}>Add “Compress”</button>
        <button type="button" className={plainButton} disabled={layers.length > 3} onClick={() => add('encrypt')}>Add “Encrypt”</button>
        <button type="button" className={plainButton} disabled={!layers.length} onClick={() => { setLayers([]); setSaved(null) }}>Remove all layers</button>
      </div>
      <ol aria-label="Path of the text" className="flex flex-wrap items-center gap-2 font-semibold">
        <li className="rounded-lg bg-[#10223a] px-3 py-2 text-white">Text, 100 KB</li>
        {layers.map((l, i) => <li key={i} className="rounded-lg border-2 border-accent bg-panel px-3 py-2">{i + 1}. {l === 'compress' ? 'Compress' : 'Encrypt'}{saved && `, ${Math.round(write(layers.slice(0, i + 1)).kb)} KB`}</li>)}
        <li className="rounded-lg border-2 border-line bg-panel px-3 py-2">File</li>
      </ol>
      <button type="button" className={`${primaryButton} self-start`} onClick={() => { setSaved(layers); report({ pattern: 'decorator', layers }) }}>Save the text</button>
      <Result good={file ? file.secret && file.kb < 40 : undefined}>{file ? `The file has ${Math.round(file.kb)} KB and is ${file.secret ? 'encrypted' : 'readable for everyone'}.` : 'Add layers, then save the text through them.'}</Result>
    </Scene>
  )
}

function ObserverScene({ report }: { report: Report }) {
  const [direct, setDirect] = useState(true)
  const [on, setOn] = useState<Listener[]>([])
  const [placed, setPlaced] = useState(false)
  const edits = direct ? on.length : 0
  const change = (run: () => void) => { run(); setPlaced(false) }
  return (
    <Scene code={direct
      ? `class Order {\n  place() {\n    this.save()\n${on.map((l) => `    ${l.toLowerCase()}.handle(this)   // edited\n`).join('')}  }\n}`
      : `class Order {\n  place() {\n    this.save()\n    for (const listener of this.listeners) listener.handle(this)\n  }\n}\n${on.map((l) => `order.subscribe(${l.toLowerCase()})\n`).join('')}`}
    >
      <Choice label="The order" value={direct ? 'direct' : 'observer'} options={[{ value: 'direct', label: 'calls each one by name' }, { value: 'observer', label: 'lets others subscribe' }]} onChange={(v) => change(() => setDirect(v === 'direct'))} />
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-2 font-semibold">Who should react to a new order?</legend>
        {listeners.map((l) => (
          <div key={l} className={`rounded-xl border-2 bg-panel px-4 py-2 ${placed && on.includes(l) ? 'border-accent' : 'border-line'}`}>
            <Toggle label={l} checked={on.includes(l)} onChange={(yes) => change(() => setOn(listeners.filter((x) => (x === l ? yes : on.includes(x)))))} />
            <p className="text-sm text-muted">{placed && on.includes(l) ? 'Heard about the order' : 'Quiet'}</p>
          </div>
        ))}
      </fieldset>
      <button type="button" className={`${primaryButton} self-start`} onClick={() => { setPlaced(true); report({ pattern: 'observer', reacting: on, edits }) }}>Place an order</button>
      <Result good={placed ? edits === 0 && on.length > 0 : undefined}>{placed ? `${on.length} of 3 reacted. Edits to the Order class: ${edits}.` : 'Choose who reacts, then place an order.'}</Result>
    </Scene>
  )
}

function AdapterScene({ report }: { report: Report }) {
  const [provider, setProvider] = useState<'old' | 'new'>('old')
  const [adapter, setAdapter] = useState(false)
  const [paid, setPaid] = useState<number | null>(null)
  return (
    <Scene code={`// The shop always says: payment.charge(dollars)\n// The old bank offers: charge(dollars)\n// The new bank offers: pay(cents)${adapter ? '\n\nclass NewBankAdapter {\n  charge(dollars) { newBank.pay(dollars * 100) }\n}' : ''}`}>
      <p>The cart costs <strong>${CART}</strong>. The shop hands that number to the bank.</p>
      <div className="max-w-sm">
        <Choice label="Bank" value={provider} options={[{ value: 'old', label: 'Old bank' }, { value: 'new', label: 'New bank' }]} onChange={(p) => { setProvider(p); setPaid(null) }} />
        <Toggle label="Put an adapter in between" checked={adapter} disabled={provider === 'old'} onChange={(a) => { setAdapter(a); setPaid(null) }} />
      </div>
      <button type="button" className={`${primaryButton} self-start`} onClick={() => { const p = charged(provider, adapter, CART); setPaid(p); report({ pattern: 'adapter', provider, paid: p }) }}>Pay</button>
      <Result good={paid === null ? undefined : paid === CART}>{paid === null ? 'Choose a bank and pay.' : `The customer was charged $${paid.toFixed(2)}.`}</Result>
    </Scene>
  )
}

const scenes = { strategy: StrategyScene, decorator: DecoratorScene, observer: ObserverScene, adapter: AdapterScene }

export function PatternsLab({ lessonId }: { lessonId: string }) {
  const { missions: finished } = useProgress(lessonId)
  const check = useMissionCheck(lessonId, patternMissions)
  const [shown, setShown] = useState<Pattern>(order[Math.min(finished, order.length - 1)])
  const Shown = scenes[shown]
  const next = order[finished]
  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={patternMissions} />
          {next && next !== shown && <button type="button" className={primaryButton} onClick={() => setShown(next)}>Open {names[next]}</button>}
          <div className="border-t border-line pt-4">
            <Choice label="Pattern" value={shown} options={order.map((p) => ({ value: p, label: names[p] }))} onChange={setShown} />
          </div>
        </>
      }
    >
      <h3 className="border-b border-line p-4 text-xl sm:px-6">{names[shown]}</h3>
      <Shown key={shown} report={check} />
    </LabFrame>
  )
}
