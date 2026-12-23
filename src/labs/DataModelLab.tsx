import { useState, type ReactNode } from 'react'
import { createShop, dataModelMissions, POSTERS, postersLeft, runAction, type Action, type Model, type Outcome } from '../sim/dataModel'
import { Choice, LabFrame, MissionPanel, plainButton, primaryButton, Toggle, useMissionCheck } from './shared'

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function summary(o: Outcome): string {
  const unit = o.model === 'tables' ? 'row' : 'document'
  if (o.rolledBack) return 'The server crashed after the first write, so the transaction undid it. Nothing changed.'
  if (o.crashed) return `The server crashed after ${count(o.touched.length, 'write')}. The rest never happened.`
  if (o.kind === 'read') return o.model === 'tables' ? 'The page needed 3 rows from 3 tables.' : 'The page needed 1 document.'
  return `Done with ${count(o.touched.length, 'write')}, each to one ${unit}.${o.action === 'email' && o.model === 'tables' ? ' A single write cannot stop halfway.' : ''}`
}

export function DataModelLab({ lessonId }: { lessonId: string }) {
  const [shop, setShop] = useState(createShop)
  const [model, setModel] = useState<Model>('tables')
  const [crash, setCrash] = useState(false)
  const [transaction, setTransaction] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const check = useMissionCheck(lessonId, dataModelMissions)

  const go = (action: Action) => {
    const next = runAction(shop, { model, action, crash, transaction })
    setShop(next.shop)
    setOutcome(next.outcome)
    check(next.outcome)
  }
  const hot = (record: string) => (outcome?.touched.includes(record) ? 'bg-accent text-[#10223a]' : '')
  const { tables, documents } = shop

  return (
    <LabFrame
      side={
        <>
          <MissionPanel lessonId={lessonId} missions={dataModelMissions} />
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <Choice<Model> label="Store the shop in" value={model} onChange={(m) => { setModel(m); setOutcome(null) }} options={[{ value: 'tables', label: 'Tables' }, { value: 'documents', label: 'Documents' }]} />
            <button type="button" className={primaryButton} onClick={() => go('open')}>Open order 1</button>
            <button type="button" className={plainButton} onClick={() => go('email')}>Change Mia’s email</button>
            <button type="button" className={plainButton} disabled={postersLeft(shop, model) === 0} onClick={() => go('order')}>Mia orders a poster</button>
            <div>
              <Toggle label="Crash after the first write" checked={crash} onChange={setCrash} />
              <Toggle label="Use a transaction" checked={transaction} onChange={setTransaction} />
            </div>
            <button type="button" className={plainButton} onClick={() => { setShop(createShop()); setOutcome(null) }}>Reset the data</button>
          </div>
        </>
      }
    >
      <div aria-live="polite" className="min-h-28 border-b border-line p-4 sm:px-6">
        {outcome ? (
          <>
            <p className="font-semibold">{summary(outcome)}</p>
            {outcome.contradiction && <p className="font-semibold text-bad">Mia’s orders now show different email addresses.</p>}
            {outcome.missing > 0 && <p className="font-semibold text-bad">{count(outcome.missing, 'poster')} left the stock without an order.</p>}
          </>
        ) : <p className="text-muted">Use the buttons to read and change the data. The records that were used turn orange.</p>}
      </div>
      <div className="grid flex-1 content-start gap-5 bg-soft p-4 sm:p-6">
        {model === 'tables' ? (
          <>
            <Table name="orders" columns={['id', 'customer', 'product']} rows={tables.orders.map((o) => ({ look: hot(`orders:${o.id}`), cells: [o.id, o.customer, o.product] }))} />
            <Table name="customers" columns={['id', 'name', 'email']} rows={tables.customers.map((c) => ({ look: hot(`customers:${c.id}`), cells: [c.id, c.name, c.email] }))} />
            <Table name="products" columns={['id', 'name', 'price', 'stock']} rows={tables.products.map((p) => ({ look: hot(`products:${p.id}`), cells: [p.id, p.name, `$${p.price}`, p.stock] }))} />
          </>
        ) : (
          <>
            <section>
              <h3 className="text-lg">orders</h3>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {documents.orders.map((o) => (
                  <Doc key={o.id} look={hot(`orders:${o.id}`)}>{`id: ${o.id}\ncustomer:\n  name: ${o.customer.name}\n  email: ${o.customer.email}\nproduct:\n  name: ${o.product.name}\n  price: $${o.product.price}`}</Doc>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-lg">products</h3>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {documents.products.map((p) => <Doc key={p.id} look={hot(`products:${p.id}`)}>{`id: ${p.id}\nname: ${p.name}\nprice: $${p.price}\nstock: ${p.stock}`}</Doc>)}
              </ul>
            </section>
          </>
        )}
        <p className="text-sm text-muted">The shop started with {POSTERS} posters, one of them already sold.</p>
      </div>
    </LabFrame>
  )
}

const Doc = ({ look, children }: { look: string; children: ReactNode }) => (
  <li className={`overflow-x-auto whitespace-pre rounded-xl border border-line p-3 font-mono text-[13px] leading-relaxed ${look || 'bg-panel'}`}>{children}</li>
)

function Table({ name, columns, rows }: { name: string; columns: string[]; rows: { look: string; cells: (string | number)[] }[] }) {
  return (
    <section className="min-w-0">
      <h3 className="text-lg" id={`table-${name}`}>{name}</h3>
      <div className="mt-2 overflow-x-auto rounded-xl border border-line bg-panel">
        <table aria-labelledby={`table-${name}`} className="w-full text-left text-[15px] tabular-nums">
          <thead><tr>{columns.map((c) => <th key={c} scope="col" className="px-3 py-2 font-semibold">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.cells[0]} className={`border-t border-line ${r.look}`}>{r.cells.map((c, i) => <td key={i} className="px-3 py-1.5">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  )
}
