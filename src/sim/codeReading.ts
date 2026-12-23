import type { Mission } from './mission'

/** Read a piece of code and point at the right lines. */
export interface CodeTask {
  title: string
  task: string
  learned: string
  code: string
  answer: number[] // line numbers, starting at 1
  /** Lines start with +, - or a space, and are colored like a change. */
  diff?: boolean
  /** What to say about a line that was picked by mistake. */
  notes: Record<number, string>
}
export interface CodeEvent { task: number; right: boolean }

export function checkLines(task: CodeTask, picked: number[]): { right: boolean; text: string } {
  const wrong = picked.find((n) => !task.answer.includes(n))
  if (wrong) return { right: false, text: `Line ${wrong} is not one of them. ${task.notes[wrong] ?? ''}`.trim() }
  const missing = task.answer.length - picked.length
  if (missing > 0) return { right: false, text: picked.length === 0 ? 'Select at least one line first.' : `Right so far, but ${missing === 1 ? 'one line is' : `${missing} lines are`} still missing.` }
  return { right: true, text: 'Right.' }
}

export const missionsFor = (tasks: CodeTask[]): Mission<CodeEvent>[] =>
  tasks.map(({ title, task, learned }, i) => ({ title, task, learned, done: (e) => e.task === i && e.right }))

export const cleanTasks: CodeTask[] = [
  {
    title: 'Change the tax',
    task: 'The tax rises from 20% to 25%. Select every line that has to change, and no other.',
    learned: 'The same number stood in three places, and a fourth looked the same but meant something else. Search and replace would have made boxes heavier.',
    code: `function t(c) {
  let x = 0
  for (const i of c) x += i.p * i.q
  if (x > 100) x = x * 0.9
  return x * 1.2
}

function inv(c) {
  let x = 0
  for (const i of c) x += i.p * i.q
  return 'Total: ' + x * 1.2
}

function box(kg) {
  return kg * 1.2
}

function back(i) {
  return i.p * 1.2
}`,
    answer: [5, 11, 19],
    notes: { 3: 'It only adds up prices.', 4: 'That is a discount of 10% for large orders.', 10: 'It only adds up prices.', 15: 'This is a weight in kilograms. A packed box weighs 20% more than its contents.' },
  },
  {
    title: 'Change it again',
    task: 'The same program, cleaned up. The tax rises to 27%. What has to change now?',
    learned: 'A named value exists once and says what it means. The change takes one line, and nobody has to guess.',
    code: `const TAX_RATE = 0.25
const DISCOUNT_RATE = 0.1
const DISCOUNT_FROM = 100
const PACKAGING_FACTOR = 1.2

const sum = (items) => items.reduce((s, i) => s + i.price * i.quantity, 0)
const withDiscount = (amount) =>
  amount > DISCOUNT_FROM ? amount * (1 - DISCOUNT_RATE) : amount
const withTax = (amount) => amount * (1 + TAX_RATE)

const total = (items) => withTax(withDiscount(sum(items)))
const invoice = (items) => 'Total: ' + withTax(sum(items))
const boxWeight = (kg) => kg * PACKAGING_FACTOR
const refund = (item) => withTax(item.price)`,
    answer: [1],
    notes: { 4: 'Packaging has nothing to do with tax.', 9: 'It uses the rate, but does not contain it.' },
  },
  {
    title: 'Find the bug',
    task: 'Customers with large orders complain: the invoice shows more than they paid. Select the line with the mistake.',
    learned: 'The mistake was in the first version too, hidden behind names like x and inv. Clear names let you see what is missing.',
    code: `const sum = (items) => items.reduce((s, i) => s + i.price * i.quantity, 0)
const withDiscount = (amount) =>
  amount > DISCOUNT_FROM ? amount * (1 - DISCOUNT_RATE) : amount
const withTax = (amount) => amount * (1 + TAX_RATE)

const total = (items) => withTax(withDiscount(sum(items)))
const invoice = (items) => 'Total: ' + withTax(sum(items))
const refund = (item) => withTax(item.price)`,
    answer: [7],
    notes: { 3: 'The discount itself is calculated correctly.', 6: 'This is what customers pay, and it is right. Compare it with the invoice.', 8: 'Refunds do not appear on the invoice.' },
  },
  {
    title: 'Clear out the comments',
    task: 'Select the three comment lines that should be deleted. One comment is worth keeping.',
    learned: 'Say what the code does with names, and use comments for the reason behind it. A wrong comment is worse than none, and old code is kept by version control.',
    code: `// add 1 to the counter
counter += 1

// The bank rounds half cents down, so we have to as well.
const cents = Math.ceil(amount * 100 - 0.5)

// returns the price in dollars
function priceInCents(item) {
  return item.cents
}

// const oldPrice = item.price * 0.85 + 3`,
    answer: [1, 7, 12],
    notes: { 2: 'That is code, not a comment.', 4: 'It gives a reason that the code cannot show. Without it, somebody would “repair” the rounding.', 5: 'That is code, not a comment.' },
  },
]

export const solidTasks: CodeTask[] = [
  {
    title: 'One job',
    task: 'An invoice should know its items and its total, and nothing else. Two methods belong somewhere else. Select the first line of each.',
    learned: 'That is the single responsibility principle. The database and the print layout change for reasons of their own, and should not touch the calculation.',
    code: `class Invoice {
  add(item) {
    this.items.push(item)
  }

  total() {
    return this.items.reduce((s, i) => s + i.price, 0)
  }

  saveToDatabase() {
    db.query('INSERT INTO invoices ...')
  }

  printAsPdf() {
    pdf.text('Invoice', { font: 'Arial', size: 24 })
  }
}`,
    answer: [10, 14],
    notes: { 2: 'Collecting items is what an invoice is for.', 6: 'The total follows from the items, so it belongs here.', 11: 'You are on the right track. Select the first line of the method.', 15: 'You are on the right track. Select the first line of the method.' },
  },
  {
    title: 'Room to grow',
    task: 'Customers want to pay with PayPal. Select the first line of every function that must be edited to add it.',
    learned: 'Each new way to pay means editing three functions. With one class for each way to pay, you would add a file and leave the rest alone. That is the open/closed principle.',
    code: `function fee(method) {
  if (method === 'card') return 0.3
  if (method === 'invoice') return 1
}

function label(method) {
  if (method === 'card') return 'Credit card'
  if (method === 'invoice') return 'Invoice'
}

function pay(method, amount) {
  if (method === 'card') return cards.charge(amount)
  if (method === 'invoice') return post.sendBill(amount)
}

function checkout(cart, method) {
  return pay(method, cart.total() + fee(method))
}`,
    answer: [1, 6, 11],
    notes: { 16: 'It only passes the method on, and does not care which one it is.' },
  },
  {
    title: 'A broken promise',
    task: 'saveAll works with documents, but crashes with some of them. Select the line that breaks the promise of Document.',
    learned: 'Whoever uses a Document may rely on save(). A subclass that cannot do it is not really a Document. That is the Liskov substitution principle.',
    code: `class Document {
  save() { disk.write(this.name, this.text) }
}

class Letter extends Document {
  save() { this.addDate(); super.save() }
}

class ArchivedDocument extends Document {
  save() { throw new Error('Archived documents cannot be saved') }
}

function saveAll(documents) {
  for (const d of documents) d.save()
}`,
    answer: [10],
    notes: { 6: 'It does a little more than Document, but it still saves.', 9: 'Close. Which line makes it crash?', 14: 'It uses exactly what Document promises. Asking for the type here would only hide the problem.' },
  },
  {
    title: 'Who decides?',
    task: 'You cannot test Checkout without sending real emails. Select the line that causes this.',
    learned: 'Checkout creates its own mailer, so nobody can replace it. If the mailer is handed in from outside, a test can pass a fake one. That is dependency inversion.',
    code: `class Checkout {
  constructor(cart) {
    this.cart = cart
    this.mailer = new GmailMailer('shop@example.com')
  }

  finish() {
    const order = this.cart.toOrder()
    this.mailer.send(order.customer, 'Thank you!')
    return order
  }
}`,
    answer: [4],
    notes: { 2: 'The cart is handed in here, which is how it should be. What is missing?', 3: 'The cart comes from outside, so a test can pass any cart.', 9: 'Sending is what should happen. The question is who chose this mailer.' },
  },
]

export const cleanMissions = missionsFor(cleanTasks)
export const solidMissions = missionsFor(solidTasks)
