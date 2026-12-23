import { missionsOf, type Board, type Flow, type Study } from './design'

/** Tells the servers that hold open connections about something new. */
export function pass(b: Board, flow: Flow, amount: number) {
  if ((b.design.parts.socket?.count ?? 0) <= 1 && b.link('server', 'socket')) return
  if (b.link('server', 'bus') && b.link('bus', 'socket')) b.use(flow, 'bus', amount)
  else b.fail(flow, 'The servers that hold the connections do not hear about it. Connect the web servers to a message bus, and the bus to the chat servers.')
}

interface RidesLoad { drivers: number; positions: number; searches: number; trips: number; watching: number }
export const rides: Study<RidesLoad> = {
  id: 'ride-sharing',
  palette: ['balancer', 'server', 'socket', 'bus', 'cache', 'db', 'queue', 'worker', 'storage'],
  choice: { label: 'Find a driver by', options: [{ value: 'all', label: 'Checking everyone' }, { value: 'squares', label: 'Map squares' }] },
  stages: [
    {
      title: 'One small town', facts: ['200 drivers on the road', '50 positions a second', '5 people looking for a car each second'], budget: 500,
      task: 'Store where the drivers are, and find one for each passenger within 300 ms.',
      learned: 'With 200 drivers you can compare every distance, and the database takes the positions easily.',
      load: { drivers: 200, positions: 50, searches: 5, trips: 1, watching: 0 },
    },
    {
      title: 'The whole country', facts: ['40,000 drivers on the road', '10,000 positions a second', '500 people looking for a car each second', '100 trips start each second'], budget: 1700,
      task: 'Each driver sends a new position every 4 seconds. Take them all, and still find a car within 300 ms.',
      learned: 'A position is worthless after 4 seconds, so it belongs in fast memory. Map squares limit each search to the drivers nearby.',
      load: { drivers: 40_000, positions: 10_000, searches: 500, trips: 100, watching: 0 },
    },
    {
      title: 'Watch it arrive', facts: ['10,000 positions a second', '500 searches and 100 trips a second', '60,000 passengers watch their car on the map', 'The car should move within a second'], budget: 2000,
      task: 'Passengers want to see their car coming. Send them every new position.',
      learned: 'If 60,000 phones asked again and again, you would need dozens of servers. Open connections bring the news without a question.',
      load: { drivers: 40_000, positions: 10_000, searches: 500, trips: 100, watching: 60_000 },
    },
    {
      title: 'Friday night', facts: ['10,000 positions a second', '500 searches and 100 trips a second', '60,000 passengers watch their car', 'A web server, a chat server and the database leader fail at the same moment'], budget: 2500, drill: ['server', 'socket', 'db'],
      task: 'Three machines crash at the busiest hour. Nobody should be left standing in the rain.',
      learned: 'Trips need a second copy, because they are about money. The positions need none: four seconds later, every driver sends a new one.',
      load: { drivers: 40_000, positions: 10_000, searches: 500, trips: 100, watching: 60_000 },
    },
  ],
  run(b, load, choice) {
    const memory = b.link('server', 'cache')
    const position = b.flow('Driver positions', 500)
    if (b.enter(position, 'server', load.positions)) {
      if (memory) b.use(position, 'cache', load.positions)
      else b.data(position, 'server', { writes: load.positions })
    }
    const search = b.flow('Finding a driver', 300)
    if (b.enter(search, 'server', load.searches)) {
      // Comparing distances takes a server 1 ms for every 50 drivers.
      search.ms += (choice === 'all' ? load.drivers : 100) / 50
      if (memory) b.use(search, 'cache', load.searches)
      else b.data(search, 'server', { reads: load.searches * 5 })
    }
    const trip = b.flow('Booking a trip', 500)
    if (b.enter(trip, 'server', load.trips)) b.data(trip, 'server', { writes: load.trips })
    if (load.watching) {
      const watch = b.flow('Watching the car', 1000)
      if (!b.design.parts.socket) {
        b.enter(watch, 'server', load.watching)
        watch.ms += 500
      } else if (b.enter(watch, 'socket', load.watching)) pass(b, watch, load.watching / 4)
    }
  },
}

interface TicketsLoad { views: number; buyers: number; rush: boolean; fair: boolean }
const LET_IN = 600
export const tickets: Study<TicketsLoad> = {
  id: 'ticket-sales',
  palette: ['balancer', 'server', 'cache', 'db', 'queue', 'worker', 'socket', 'storage'],
  choice: { label: 'Reserve a seat by', options: [{ value: 'check', label: 'Looking, then saving' }, { value: 'atomic', label: 'Saving only if free' }] },
  stages: [
    {
      title: 'A small theater', facts: ['100 seat maps opened a second', '2 reservations a second'], budget: 500,
      task: 'Show which seats are free, and let people reserve one within half a second.',
      learned: 'With few visitors, two people hardly ever want the same seat in the same moment. That will not last.',
      load: { views: 100, buyers: 2, rush: false, fair: false },
    },
    {
      title: 'Two clicks, one seat', facts: ['9,000 seat maps opened a second', '300 reservations a second', 'A map may be a second old'], budget: 1600,
      task: 'Many people click on the same seat at once. Sell each seat exactly once.',
      learned: 'Between looking and saving, somebody else can be faster. The database has to do both in one step. The map may be out of date, but the reservation may not.',
      load: { views: 9000, buyers: 300, rush: false, fair: true },
    },
    {
      title: 'The sale opens', facts: ['9,000 seat maps opened a second', '6,000 people press “Buy” each second', 'All for one concert, so all on one shard', 'A worker handles 300 reservations a second'], budget: 2350,
      task: 'Everybody comes at ten o’clock sharp. More shards do not help. Give everyone a place in line within half a second.',
      learned: 'A line turns a rush into a steady stream that the database can take. People accept waiting if they can see that it is fair.',
      load: { views: 9000, buyers: 6000, rush: true, fair: true },
    },
    {
      title: 'A second night', facts: ['20,000 seat maps opened a second', '6,000 people press “Buy” each second', 'A web server and the database leader fail'], budget: 3900, drill: ['server', 'db'],
      task: 'The band adds a concert, and twice as many people look. Two machines crash in the middle of the sale.',
      learned: 'Seats are the one thing here that must never be lost, so the follower has to confirm each sale before the buyer sees it.',
      load: { views: 20_000, buyers: 6000, rush: true, fair: true },
    },
  ],
  run(b, load, choice) {
    const view = b.flow('Seat maps', 300)
    if (b.enter(view, 'server', load.views)) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(view, 'cache', load.views)
      b.data(view, 'server', { reads: load.views * (cached ? 0.05 : 1), ms: cached ? 1 : 10 })
    }
    const buy = b.flow(load.rush ? 'Getting a place in line' : 'Reserving a seat', 500)
    if (b.enter(buy, 'server', load.buyers)) {
      if (b.link('server', 'queue') || b.link('server', 'worker')) {
        const steady = Math.min(load.buyers, LET_IN)
        const job = b.job(buy, 'server', { name: 'Reservations from the line', workers: steady / 300, waitMs: 5000, missing: 'Nobody takes people out of the line.' })
        // Everyone wants the same concert, so one shard gets all of it.
        if (job) b.data(job, 'worker', { hot: steady })
      } else b.data(buy, 'server', { hot: load.buyers })
    }
    if (load.fair) b.need('No seat is sold twice', choice === 'atomic', choice === 'atomic' ? 'The second click is told that the seat is gone.' : 'Two people saw the same free seat, and both saved.')
  },
}

interface SyncLoad { online: number; saves: number; fileMb: number }
export const sync: Study<SyncLoad> = {
  id: 'file-sync',
  palette: ['balancer', 'server', 'socket', 'bus', 'cache', 'db', 'storage', 'queue', 'worker'],
  choice: { label: 'After a change, upload', options: [{ value: 'whole', label: 'The whole file' }, { value: 'blocks', label: 'Only changed blocks' }] },
  stages: [
    {
      title: 'Two laptops', facts: ['500 devices online', '5 files saved a second', 'A typical file has 20 MB'], budget: 550,
      task: 'A file saved on one device should be safe within 5 seconds, and known to the others within 5 more.',
      learned: 'The files are in storage. The database knows which files exist, which version is the latest and who may see them.',
      load: { online: 500, saves: 5, fileMb: 20 },
    },
    {
      title: 'Large presentations', facts: ['10,000 devices online', '400 files saved a second', 'A typical file has 200 MB, of which 5 MB change', 'Passing a file on takes a web server as long as 9 requests'], budget: 800,
      task: 'People save large files again and again. Keep it under 5 seconds, on a small budget.',
      learned: 'Files are cut into blocks, and only new ones travel. If devices send them straight to the storage, the web servers handle just the small messages about them.',
      load: { online: 10_000, saves: 400, fileMb: 200 },
    },
    {
      title: 'Everybody online', facts: ['300,000 devices online', '800 files saved a second', 'Devices without a connection ask every 5 seconds'], budget: 1300,
      task: 'Most of the time, nothing changes. Stop the devices from asking.',
      learned: 'A connection that stays open costs little while nothing happens. The devices are told that something is new, and fetch it themselves.',
      load: { online: 300_000, saves: 800, fileMb: 200 },
    },
    {
      title: 'Not my thesis', facts: ['300,000 devices online', '800 files saved a second', 'A web server, a chat server and the database leader fail at the same moment'], budget: 1800, drill: ['server', 'socket', 'db'],
      task: 'Three machines crash, and no file may be lost.',
      learned: 'The blocks would be useless without the database, because only it knows which blocks form which file. That is why it needs the copy.',
      load: { online: 300_000, saves: 800, fileMb: 200 },
    },
  ],
  run(b, load, choice) {
    const straight = b.link('users', 'storage')
    const save = b.flow('Saving a file', 5000)
    if (b.enter(save, 'server', load.saves * (straight ? 1 : 10))) {
      b.data(save, 'server', { writes: load.saves })
      // An upload takes about 100 ms for each megabyte.
      const megabytes = choice === 'whole' ? load.fileMb : load.fileMb / 40
      if (straight || b.link('server', 'storage')) b.use(save, 'storage', load.saves * 4)
      else b.fail(save, 'There is nowhere to put the files. Connect the file storage to the users or to the web servers.')
      save.ms += megabytes * 100
    }
    const news = b.flow('Telling other devices', 5000)
    if (!b.design.parts.socket) {
      if (b.enter(news, 'server', load.online / 5)) news.ms += 2500
    } else if (b.enter(news, 'socket', load.online)) pass(b, news, load.saves)
  },
}

interface SuggestLoad { keys: number; searches: number; maxMs: number; learn: boolean }
export const suggestions: Study<SuggestLoad> = {
  id: 'search-suggestions',
  palette: ['cdn', 'balancer', 'server', 'cache', 'db', 'queue', 'worker', 'storage'],
  choice: { label: 'Find suggestions in', options: [{ value: 'all', label: 'All past searches' }, { value: 'lists', label: 'Lists made in advance' }] },
  stages: [
    {
      title: 'A small shop', facts: ['100 letters typed a second', 'Looking through past searches takes 20 database reads'], budget: 500,
      task: 'After each letter, show the most popular searches that begin like this, within 250 ms.',
      learned: 'Every letter is a request, so one search causes five or ten of them. With few visitors, that does not matter yet.',
      load: { keys: 100, searches: 10, maxMs: 250, learn: false },
    },
    {
      title: 'Faster than typing', facts: ['12,000 letters typed a second', 'Each answer within 150 ms', '80% are common beginnings, such as “w” or “wea”'], budget: 1050,
      task: 'Slow suggestions are useless, because people have typed on. Answer 120 times more letters.',
      learned: 'The ten best endings for each beginning are worked out in advance, so answering is a single lookup. Since everyone who types “wea” gets the same list, a CDN can hold it.',
      load: { keys: 12_000, searches: 100, maxMs: 150, learn: false },
    },
    {
      title: 'New every hour', facts: ['12,000 letters typed a second', '4,000 finished searches a second, all counted', 'A worker sums up 2,500 searches a second'], budget: 1650,
      task: 'Something is in the news, and nobody finds it in the suggestions. Learn from what people search for.',
      learned: 'Counting happens in the background, and totals are enough. A list that is an hour old is fine, so nobody has to wait for a new one.',
      load: { keys: 12_000, searches: 4000, maxMs: 150, learn: true },
    },
    {
      title: 'The whole world', facts: ['60,000 letters typed a second', 'Each answer within 60 ms', '4,000 finished searches a second', 'A web server and the database leader fail'], budget: 3100, drill: ['server', 'db'],
      task: 'Five times more typing, on all continents, and two crashes.',
      learned: 'The CDN answers common beginnings nearby, the cache answers rarer ones, and the database only sees what is left. Each layer protects the one behind it.',
      load: { keys: 60_000, searches: 4000, maxMs: 60, learn: true },
    },
  ],
  run(b, load, choice) {
    const type = b.flow('Suggestions', load.maxMs)
    const arrive = b.cached(type, load.keys, 0.8)
    const outer = b.link('users', 'cdn') ? 0.2 : 1 // the share of answers that come from further back
    if (arrive) {
      if (choice === 'all') b.data(type, 'server', { reads: arrive * 20, ms: 60 * outer })
      else {
        const cached = b.link('server', 'cache')
        if (cached) b.use(type, 'cache', arrive, 2 * outer)
        b.data(type, 'server', { reads: arrive * (cached ? 0.1 : 1), ms: (cached ? 1 : 10) * outer })
      }
    }
    const find = b.flow('Finished searches', 500)
    if (b.enter(find, 'server', load.searches) && load.learn) {
      if (b.link('server', 'queue') || b.link('server', 'worker')) {
        const job = b.job(find, 'server', { name: 'Learning from searches', workers: load.searches / 2500, waitMs: 1000, missing: 'Nobody takes the searches out of the queue.' })
        if (job) b.data(job, 'worker', { writes: load.searches / 1000 })
      } else b.data(find, 'server', { writes: load.searches })
    }
  },
}

export const ridesMissions = missionsOf(rides)
export const ticketsMissions = missionsOf(tickets)
export const syncMissions = missionsOf(sync)
export const suggestionsMissions = missionsOf(suggestions)
