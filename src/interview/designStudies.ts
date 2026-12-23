import { kinds, type Study } from '../sim/design'
import { pass } from '../sim/moreCases'

// In an interview nobody hints at the parts, so all of them are on offer.
const stage = <L>(title: string, facts: string[], budget: number, load: L, drill?: ('server' | 'socket' | 'db')[]) => ({ title, facts, budget, load, drill, task: title, learned: '' })

interface PhotoLoad { photos: number; pages: number; uploads: number }
export const photos: Study<PhotoLoad> = {
  id: 'interview-photos', palette: kinds,
  choice: { label: 'Make small versions', options: [{ value: 'view', label: 'At each view' }, { value: 'upload', label: 'After the upload' }] },
  stages: [
    stage('The photo service', ['20,000 photos a second, worldwide, within 60 ms', '6,000 profile pages a second', '3 uploads a second, each confirmed within 2 seconds', 'Small versions of a photo: 2 seconds of work for a worker'], 2400, { photos: 20_000, pages: 6000, uploads: 3 }),
    stage('Twice the visitors, two crashes', ['12,000 profile pages a second now', '20,000 photos and 3 uploads a second, as before', 'A web server and the database leader fail at the same moment'], 3400, { photos: 20_000, pages: 12_000, uploads: 3 }, ['server', 'db']),
  ],
  run(b, load, choice) {
    const view = b.flow('Photos', 60)
    b.files(view, load.photos, 0.95)
    if (choice === 'view') b.fail(view, 'The same photo is made smaller again for each viewer. That takes far more computing than doing it once.')
    const page = b.flow('Profile pages', 300)
    if (b.enter(page, 'server', load.pages)) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(page, 'cache', load.pages)
      b.data(page, 'server', { reads: load.pages * (cached ? 0.1 : 1), ms: cached ? 1 : 10 })
    }
    const upload = b.flow('Uploads', 2000)
    if (b.enter(upload, 'server', load.uploads)) {
      b.data(upload, 'server', { writes: load.uploads })
      if (b.link('server', 'storage')) b.use(upload, 'storage', load.uploads, 300)
      else b.fail(upload, 'The web servers have nowhere to put the uploaded photos.')
      if (choice === 'upload') {
        const job = b.job(upload, 'server', { name: 'Small versions', workers: load.uploads * 2, waitMs: 2000, missing: 'Nobody makes the small versions.' })
        if (job && !b.link('worker', 'storage')) b.fail(job, 'The workers cannot reach the photos.')
      }
    }
  },
}

interface ScoreLoad { fans: number; events: number; pages: number }
export const scores: Study<ScoreLoad> = {
  id: 'interview-scores', palette: kinds,
  choice: { label: 'Phones learn about goals by', options: [{ value: 'ask', label: 'Asking every 5 seconds' }, { value: 'push', label: 'An open connection' }] },
  stages: [
    stage('The live scores', ['500,000 fans with the app open', 'Goals on their phones within a second', '20 events a second from reporters', '5,000 match pages a second, the same for everyone'], 2300, { fans: 500_000, events: 20, pages: 5000 }),
    stage('The final', ['1,500,000 fans with the app open', '40,000 match pages a second', '20 events a second, as before', 'A web server, a chat server and the database leader fail at the same moment'], 5200, { fans: 1_500_000, events: 20, pages: 40_000 }, ['server', 'socket', 'db']),
  ],
  run(b, load, choice) {
    const goal = b.flow('Goals on the phone', 1000)
    if (choice === 'ask') {
      if (b.enter(goal, 'server', load.fans / 5)) goal.ms += 2500
    } else if (b.enter(goal, 'socket', load.fans)) pass(b, goal, load.events)
    const report = b.flow('Events from reporters', 500)
    if (b.enter(report, 'server', load.events)) b.data(report, 'server', { writes: load.events })
    const page = b.flow('Match pages', 300)
    const arrive = b.cached(page, load.pages, 0.9)
    if (arrive) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(page, 'cache', arrive)
      b.data(page, 'server', { reads: arrive * (cached ? 0.1 : 1), ms: cached ? 1 : 10 })
    }
  },
}

interface MeterLoad { readings: number; charts: number }
export const meters: Study<MeterLoad> = {
  id: 'interview-meters', palette: kinds,
  choice: { label: 'Split readings by', options: [{ value: 'date', label: 'Date' }, { value: 'meter', label: 'Meter' }] },
  stages: [
    stage('The meter readings', ['6,700 readings a second', '400 charts a second, each needs 4 reads', 'A worker saves 2,000 readings a second, 5 with each write', 'A meter waits up to a second for its confirmation'], 2200, { readings: 6700, charts: 400 }),
    stage('Every minute', ['33,500 readings a second', '400 charts a second', 'A worker saves 2,000 readings a second, 5 with each write'], 8200, { readings: 33_500, charts: 400 }),
  ],
  run(b, load, choice) {
    const split = (writes: number) => (choice === 'date' ? { hot: writes } : { writes })
    const read = b.flow('Readings', 1000)
    if (b.enter(read, 'server', load.readings)) {
      if (b.link('server', 'queue') || b.link('server', 'worker')) {
        const job = b.job(read, 'server', { name: 'Saving in batches', workers: load.readings / 2000, waitMs: 1000, missing: 'Nobody takes the readings out of the queue.' })
        if (job) b.data(job, 'worker', split(load.readings / 5))
      } else b.data(read, 'server', split(load.readings))
    }
    const chart = b.flow('Charts', 500)
    if (b.enter(chart, 'server', load.charts)) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(chart, 'cache', load.charts)
      b.data(chart, 'server', { reads: load.charts * 4 * (cached ? 0.5 : 1), ms: cached ? 5 : 10 })
    }
  },
}

interface ShopLoad { pages: number; pictures: number; orders: number }
export const shop: Study<ShopLoad> = {
  id: 'interview-shop', palette: kinds,
  choice: { label: 'Take an item from the stock by', options: [{ value: 'check', label: 'Looking, then saving' }, { value: 'atomic', label: 'Saving only if in stock' }] },
  stages: [
    stage('The shop', ['8,000 product pages a second, the same for everyone', '20,000 pictures a second within 60 ms', '100 orders a second, 3 writes each, confirmed within a second', 'E-mail and invoice: a worker handles 20 orders a second'], 1500, { pages: 8000, pictures: 20_000, orders: 100 }),
    stage('The big sale', ['50,000 product pages a second', '300 orders a second', '20,000 pictures a second, as before', 'A web server and the database leader fail at the same moment'], 4300, { pages: 50_000, pictures: 20_000, orders: 300 }, ['server', 'db']),
  ],
  run(b, load, choice) {
    const page = b.flow('Product pages', 200)
    const arrive = b.cached(page, load.pages, 0.9)
    if (arrive) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(page, 'cache', arrive)
      b.data(page, 'server', { reads: arrive * (cached ? 0.1 : 1), ms: cached ? 1 : 10 })
    }
    b.files(b.flow('Pictures', 60), load.pictures, 0.95)
    const order = b.flow('Orders', 1000)
    if (b.enter(order, 'server', load.orders)) {
      b.data(order, 'server', { writes: load.orders * 3 })
      b.job(order, 'server', { name: 'E-mails and invoices', workers: load.orders / 20, waitMs: 3000, missing: 'Nobody sends the e-mails and invoices.' })
    }
    b.need('Nothing is sold twice', choice === 'atomic', choice === 'atomic' ? 'The last item goes to exactly one customer.' : 'Two customers saw the last item, and both bought it.')
  },
}
