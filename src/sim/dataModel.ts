import type { Mission } from './mission'

export type Model = 'tables' | 'documents'
export type Action = 'open' | 'email' | 'order'

export interface Tables {
  customers: { id: number; name: string; email: string }[]
  products: { id: number; name: string; price: number; stock: number }[]
  orders: { id: number; customer: number; product: number }[]
}
export interface Documents {
  products: { id: number; name: string; price: number; stock: number }[]
  /** Each order carries its own copy of the customer and the product. */
  orders: { id: number; customer: { name: string; email: string }; product: { name: string; price: number } }[]
}
export interface Shop { tables: Tables; documents: Documents; emails: number }

export const POSTERS = 5
const products = [
  { id: 1, name: 'Poster', price: 20, stock: POSTERS - 1 },
  { id: 2, name: 'Mug', price: 12, stock: 8 },
]
const mia = { name: 'Mia', email: 'mia@example.com' }
const omar = { name: 'Omar', email: 'omar@example.com' }

export const createShop = (): Shop => ({
  emails: 0,
  tables: {
    customers: [{ id: 1, ...mia }, { id: 2, ...omar }],
    products,
    orders: [{ id: 1, customer: 1, product: 1 }, { id: 2, customer: 2, product: 2 }, { id: 3, customer: 1, product: 2 }],
  },
  documents: {
    products,
    orders: [
      { id: 1, customer: mia, product: { name: 'Poster', price: 20 } },
      { id: 2, customer: omar, product: { name: 'Mug', price: 12 } },
      { id: 3, customer: mia, product: { name: 'Mug', price: 12 } },
    ],
  },
})

export interface Outcome {
  model: Model
  action: Action
  /** Records that were used, as "collection:id". */
  touched: string[]
  kind: 'read' | 'write'
  /** The crash interrupted a change that needed several writes. */
  crashed: boolean
  rolledBack: boolean
  /** Mia's orders show different email addresses. */
  contradiction: boolean
  /** Posters that left the stock without an order. */
  missing: number
}

export const postersLeft = (shop: Shop, model: Model) => shop[model].products[0].stock

function problems(shop: Shop, model: Model) {
  const mias = new Set(shop.documents.orders.filter((o) => o.customer.name === 'Mia').map((o) => o.customer.email))
  const sold = model === 'tables'
    ? shop.tables.orders.filter((o) => o.product === 1).length
    : shop.documents.orders.filter((o) => o.product.name === 'Poster').length
  return { contradiction: model === 'documents' && mias.size > 1, missing: POSTERS - postersLeft(shop, model) - sold }
}

type Write = [record: string, apply: (shop: Shop) => Shop]

function writesFor(shop: Shop, model: Model, action: Action): Write[] {
  const { tables, documents } = shop
  if (action === 'email') {
    const email = `mia${shop.emails + 1}@example.com`
    if (model === 'tables') {
      return [['customers:1', (s) => ({ ...s, tables: { ...s.tables, customers: s.tables.customers.map((c) => (c.id === 1 ? { ...c, email } : c)) } })]]
    }
    return documents.orders.filter((o) => o.customer.name === 'Mia').map(({ id }): Write => [`orders:${id}`, (s) => ({
      ...s, documents: { ...s.documents, orders: s.documents.orders.map((o) => (o.id === id ? { ...o, customer: { ...o.customer, email } } : o)) },
    })])
  }
  const id = Math.max(...shop[model].orders.map((o) => o.id)) + 1
  const sell = (list: Tables['products']) => list.map((p) => (p.id === 1 ? { ...p, stock: p.stock - 1 } : p))
  if (model === 'tables') {
    return [
      ['products:1', (s) => ({ ...s, tables: { ...s.tables, products: sell(s.tables.products) } })],
      [`orders:${id}`, (s) => ({ ...s, tables: { ...s.tables, orders: [...tables.orders, { id, customer: 1, product: 1 }] } })],
    ]
  }
  const email = documents.orders.findLast((o) => o.customer.name === 'Mia')!.customer.email
  return [
    ['products:1', (s) => ({ ...s, documents: { ...s.documents, products: sell(s.documents.products) } })],
    [`orders:${id}`, (s) => ({ ...s, documents: { ...s.documents, orders: [...documents.orders, { id, customer: { name: 'Mia', email }, product: { name: 'Poster', price: 20 } }] } })],
  ]
}

/** With `crash`, the server stops after the first write. */
export function runAction(shop: Shop, { model, action, crash, transaction }: { model: Model; action: Action; crash: boolean; transaction: boolean }): { shop: Shop; outcome: Outcome } {
  if (action === 'open') {
    const touched = model === 'tables' ? ['orders:1', 'customers:1', 'products:1'] : ['orders:1']
    return { shop, outcome: { model, action, touched, kind: 'read', crashed: false, rolledBack: false, ...problems(shop, model) } }
  }
  const writes = writesFor(shop, model, action)
  const crashed = crash && writes.length > 1
  const rolledBack = crashed && transaction
  const finished = rolledBack ? [] : crashed ? writes.slice(0, 1) : writes
  let next = finished.reduce((s, [, apply]) => apply(s), shop)
  if (action === 'email' && !rolledBack) next = { ...next, emails: shop.emails + 1 }
  return { shop: next, outcome: { model, action, touched: finished.map(([record]) => record), kind: 'write', crashed, rolledBack, ...problems(next, model) } }
}

export const dataModelMissions: Mission<Outcome>[] = [
  {
    title: 'Join three tables',
    task: 'Store the shop in tables, then open order 1. Count the rows it takes.',
    learned: 'Each fact is stored once, so a page has to be put together from several tables. That is a join.',
    done: (o) => o.model === 'tables' && o.action === 'open',
  },
  {
    title: 'Read one document',
    task: 'Switch to documents and open the same order.',
    learned: 'Everything the page needs sits in one document. The price is that customer details are copied into every order.',
    done: (o) => o.model === 'documents' && o.action === 'open',
  },
  {
    title: 'Make the data disagree',
    task: 'Stay with documents. Let the server crash while you change Mia’s email, without a transaction.',
    learned: 'Mia’s orders now show two addresses. Copies must all be updated, and something can go wrong in between.',
    done: (o) => o.contradiction,
  },
  {
    title: 'All or nothing',
    task: 'Turn on the transaction, keep the crash, and place an order. No poster may go missing.',
    learned: 'The transaction undid the first write when the second one failed. The stock and the orders still match.',
    done: (o) => o.action === 'order' && o.rolledBack,
  },
]
