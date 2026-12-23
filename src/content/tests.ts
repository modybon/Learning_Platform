import { codeQuality } from './codeTest'
import { delivery } from './deliveryTest'
import { moreCases } from './moreCasesTest'
import { planning } from './planningTest'
import { testing } from './testingTest'
import type { Question } from './quiz'

/** `topics` lists the lessons a question draws on. Two or more means it compares or connects them. */
export type TestQuestion = Question & { topics: string[] }

export interface ModuleTest {
  id: string
  module: string // title in course.ts
  title: string
  minutes: number
  questions: TestQuestion[]
}

const client = 'client-and-server'
const dns = 'dns'
const http = 'http-and-apis'
const latency = 'latency-and-throughput'

const basics: TestQuestion[] = [
  {
    kind: 'sort', topics: [client, dns, http, latency],
    prompt: 'Where would you look first for each problem?',
    groups: ['DNS', 'The request or its permissions', 'Distance to the server', 'The server or network is down'],
    items: [
      ['“Server not found”, but opening the site by IP works', 0],
      ['Some users still reach the server you replaced this morning', 0],
      ['One user gets 403 on one page', 1],
      ['Every page is 250 ms slower from another continent', 2],
      ['The address was found, but connecting times out', 3],
    ],
    why: 'Follow the order of a visit: find the address, connect, then ask. A status code means that everything before it worked. An even delay for faraway users points to travel time.',
  },
  {
    kind: 'order', topics: [client, dns, http],
    prompt: 'It is your first ever visit to a site. Put the events in order.',
    steps: ['The browser finds nothing in its own DNS cache', 'The resolver gets the address from the site’s name server', 'The browser opens a connection to the web server', 'The browser sends GET / with its headers', 'The server replies 200 with HTML'],
    why: 'DNS finishes before the web server hears anything. HTTP starts only once there is a connection.',
  },
  {
    kind: 'number', topics: [dns, latency],
    prompt: 'A first visit needs a 110 ms DNS lookup, one 80 ms round trip to connect, one 80 ms round trip for the request, and 40 ms of processing. On the next click the address is cached and the connection is still open. How much faster is that click?',
    answer: 190, unit: 'ms',
    why: 'The first visit takes 110 + 80 + 80 + 40 = 310 ms. The next click takes 80 + 40 = 120 ms. Only the lookup and the connection are saved.',
  },
  {
    kind: 'one', topics: [client, http],
    prompt: 'One POST /orders gets the reply 400. Another gets no reply before the timeout. How should the client treat them?',
    options: [
      'Both failed, so it can safely send both again',
      'The 400 was refused, while the other may have created an order',
      'The 400 may have created an order, while the other surely did not',
      'Both may have created an order, so it should send neither again',
    ],
    answer: 1,
    why: 'A 400 is a definite answer: the server rejected the request. Silence says nothing about what happened, so the client should check first, or repeat the request with an idempotency key.',
  },
  {
    kind: 'one', topics: [dns, http],
    prompt: 'Visitors to old.com/help should end up at new.com/help and see the new address in the browser. What does that?',
    options: ['A CNAME from old.com to new.com', 'An A record for old.com with new.com’s IP address', 'A shorter TTL on old.com', 'A 301 reply from a server at old.com'],
    answer: 3,
    why: 'DNS only decides which machine is contacted. The browser would still show old.com and ask for old.com. Sending someone to another address is an HTTP reply, so old.com still needs a server that answers.',
  },
  {
    kind: 'one', topics: [dns, http],
    prompt: 'You correct a spelling mistake on a page. The server stays the same. An hour later some users still see the mistake. The DNS TTL is 5 minutes. What is the likely cause?',
    options: ['A stored copy of the page', 'A stored copy of the address', 'A TTL that is too long', 'A name server that was not updated'],
    answer: 0,
    why: 'DNS stores addresses, never page content, and the address did not change. Browsers and other HTTP caches keep copies of pages, with their own separate rules for how long.',
  },
  {
    kind: 'sort', topics: [client, dns, http],
    prompt: 'Who decides each of these?',
    groups: ['The browser', 'The DNS resolver', 'The web server'],
    items: [
      ['How long to wait before giving up on a page', 0],
      ['Whether to send a failed request again', 0],
      ['Whether a cached address can be reused for thousands of users', 1],
      ['Whether this user may see an invoice', 2],
      ['Which status code describes the result', 2],
    ],
    why: 'Waiting and retrying belong to the client. A shared address cache belongs to the resolver. Permissions and results belong to the server, because the client cannot be trusted with them.',
  },
  {
    kind: 'many', topics: [client, dns, http],
    prompt: 'A browser shows a 503 reply from shop.example.com. What can you conclude?',
    options: ['The browser found an address for the name', 'Something at that address is answering', 'Trying again later may work', 'The browser sent a badly formed request', 'The domain name has expired'],
    answers: [0, 1, 2],
    why: 'A status code can only arrive after the lookup and the connection have worked. 503 means the service is unavailable for now, not that the request was wrong.',
  },
  {
    kind: 'sort', topics: [dns, latency],
    prompt: 'A user far away finds a quiet site slow. What does each change do for that user?',
    groups: ['Makes some visits faster', 'Changes nothing they notice'],
    items: [
      ['A longer DNS TTL', 0],
      ['Sending five independent calls at once instead of in turn', 0],
      ['A server in the user’s own country', 0],
      ['A second identical server beside the first', 1],
      ['Twice as many workers', 1],
    ],
    why: 'On a quiet system nothing waits in a queue, so extra capacity has nothing to fix. A longer TTL saves some lookups, and the other two remove travel time.',
  },
  {
    kind: 'number', topics: [client, latency],
    prompt: 'A server has 20 workers. For each request, a worker computes for 50 ms and then waits 150 ms for another service, doing nothing else. What is the highest throughput?',
    answer: 100, unit: 'requests a second',
    why: 'A waiting worker is still occupied, so each request holds one for 200 ms. That is 5 requests a second per worker, and 20 × 5 = 100.',
  },
  {
    kind: 'one', topics: [client, latency],
    prompt: 'Service A has 10 workers. Some of its pages call service B, and others do not. B becomes extremely slow, and A waits for it without a timeout. What happens to the pages that do not need B?',
    options: [
      'They get faster, because B’s pages use less processing',
      'They are not affected, because they never call B',
      'They stall too, once all 10 workers are waiting for B',
      'They return 404, because B cannot be reached',
    ],
    answer: 2,
    why: 'Workers that wait cannot serve anyone else. Without a timeout, one slow dependency can stop the whole service. This is why a client should always limit how long it waits.',
  },
  {
    kind: 'one', topics: [dns],
    prompt: 'A record has a TTL of 1 hour. You move the site at 14:00 and turn off the old server at 14:10. Who has trouble?',
    options: [
      'Everyone, until 15:00',
      'Users of resolvers that cached the old record, until 15:00 at the latest',
      'Users who visit the site for the first time, until 15:10',
      'Nobody, because the record was changed before the server was turned off',
    ],
    answer: 1,
    why: 'A copy cached just before 14:00 lasts until just before 15:00. Anyone without a cached copy gets the new address immediately. The old server should have stayed on until 15:00.',
  },
  {
    kind: 'one', topics: [client, http],
    prompt: 'Instead of POST /orders, the client creates a unique id and sends PUT /orders/{id}. Why does this make retries safe?',
    options: ['PUT requests cannot be lost on the way', 'The server ignores the second of any two PUT requests', 'PUT is answered faster than POST', 'A repeat writes the same order in the same place'],
    answer: 3,
    why: 'With POST, the server picks a new id each time, so a repeat makes a second order. Here the id is fixed before the first try, so a repeat only stores the same order again.',
  },
  {
    kind: 'one', topics: [client, latency],
    prompt: 'The median is 80 ms and the p99 is 2.5 seconds. A colleague sets a 200 ms timeout with three automatic retries. What is the danger on a busy day?',
    options: [
      'Slow replies cause retries, and the retries make the server slower',
      'The median rises to 2.5 seconds, because each request is averaged',
      'The timeout makes the server cancel requests that are nearly done',
      'Retries are sent to a different server, which has no data',
    ],
    answer: 0,
    why: 'When the server slows down, more requests pass 200 ms, and each can be sent up to four times. The load rises exactly when there is least room for it. Limiting retries and waiting longer between them helps.',
  },
  {
    kind: 'one', topics: [dns, latency],
    prompt: 'Your monitoring runs in the same data center as the site and reports 20 ms. New visitors in Brazil wait 600 ms. Both are correct. What does the monitoring leave out?',
    options: ['The time the server spends on each page', 'The time that other users spend waiting in the queue', 'The lookup, the connection and the distance', 'The difference between GET and POST'],
    answer: 2,
    why: 'From next door there is almost no travel time, and the address is already cached. To know what users experience, measure from where they are.',
  },
  {
    kind: 'many', topics: [client, http],
    prompt: 'A signed-in user sends this request. Which values should the server work out for itself instead of trusting them?',
    detail: 'POST /orders\nCookie: session=...\n\n{"userId": 7, "item": 3, "quantity": 2, "price": 5}',
    options: ['userId', 'item', 'quantity', 'price'],
    answers: [0, 3],
    why: 'The session already shows who is asking, and the server knows the price. Otherwise a user could order as someone else or pay 1 cent. Item and quantity are the user’s own choice, so the server only checks that they are valid.',
  },
]

const balancing = 'load-balancing'
const caching = 'caching'
const cdns = 'cdns'

const scaling: TestQuestion[] = [
  {
    kind: 'sort', topics: [balancing, caching, cdns],
    prompt: 'Which tool fits each problem best?',
    groups: ['Load balancer', 'Application cache', 'CDN'],
    items: [
      ['One web server is at its limit, but the database is idle', 0],
      ['The site must keep running when a web server crashes', 0],
      ['The same slow database query runs 1,000 times a minute', 1],
      ['Photos load slowly on other continents', 2],
      ['Most outgoing traffic is the same few video files', 2],
    ],
    why: 'A load balancer adds machines, an application cache saves repeated work, and a CDN shortens the distance and takes over the delivery of shared files.',
  },
  {
    kind: 'order', topics: [balancing, caching, cdns],
    prompt: 'A product page is requested, and nothing is stored anywhere yet. Put the steps in order.',
    steps: ['The request reaches the nearest edge', 'The edge has no copy and contacts the origin', 'The load balancer picks a web server', 'The web server checks the application cache', 'The web server reads the database'],
    why: 'Each layer gets a chance to answer before the next, slower one is asked. That is why a hit at the edge saves work everywhere behind it.',
  },
  {
    kind: 'number', topics: [balancing, cdns],
    prompt: 'A site gets 12,000 requests a second, and its CDN answers 90% of them. Each web server handles 250 a second. How many web servers do you need so that any one can fail?',
    answer: 6, unit: 'servers',
    why: 'The origin receives 1,200 a second. 1,200 / 250 = 4.8, so 5 servers carry the load and one more covers a failure.',
  },
  {
    kind: 'number', topics: [balancing, caching],
    prompt: 'Round robin spreads traffic over 4 web servers. Each keeps its own cache in memory with a TTL of 60 seconds, and refreshes an expired item with a single read. One item is requested all the time. How often is it read from the database each minute?',
    answer: 4, unit: 'times a minute',
    why: 'The servers do not share their copies, so each one reads the item once a minute. With a single shared cache it would be read once.',
  },
  {
    kind: 'one', topics: [balancing, caching],
    prompt: 'Each of 4 web servers has its own cache in memory. After a price change, reloading the page shows sometimes the old price and sometimes the new one. Why?',
    options: [
      'The database returns the two versions in turn',
      'The browser mixes two cached pages together',
      'The load balancer keeps copies of older replies',
      'Reloads reach different servers, and their copies expire at different times',
    ],
    answer: 3,
    why: 'Each server fetched its copy at a different moment. A shared cache, or a message telling every server to delete its copy, gives all users the same answer.',
  },
  {
    kind: 'one', topics: [balancing, caching],
    prompt: 'You add web servers because the site is slow. It becomes even slower, and the database is now at 100%. What is the best next step?',
    options: [
      'Reduce database reads, for example by caching common results',
      'Add more web servers until the database recovers',
      'Switch the load balancer from round robin to least connections',
      'Run the health checks more often to find the slow server',
    ],
    answer: 0,
    why: 'The database was the bottleneck all along, and the new servers send it even more queries. Spreading web traffic differently does not change the number of reads.',
  },
  {
    kind: 'number', topics: [caching],
    prompt: 'A cache has a hit rate of 95%, and the database handles the misses easily. The cache restarts empty. In the first moment, how many times its normal number of reads does the database get?',
    answer: 20, unit: 'times',
    why: 'Normally 5% of requests reach the database, and now 100% do. 100 / 5 = 20. This is why teams warm up a cache or limit traffic after a restart.',
  },
  {
    kind: 'one', topics: [balancing, cdns],
    prompt: 'A CDN and a load balancer both decide which machine answers. What is the key difference?',
    options: [
      'The CDN picks at random, while the balancer always measures load',
      'The CDN picks a place near the user, while the balancer picks a machine within a place',
      'The CDN works only for videos, while the balancer works only for web pages',
      'The CDN replaces DNS for the user, while the balancer replaces the database',
    ],
    answer: 1,
    why: 'They solve different problems, distance and capacity, so large sites use both. An edge location usually has a load balancer of its own.',
  },
  {
    kind: 'one', topics: [balancing, caching, cdns],
    prompt: 'After you add a CDN, photos load quickly in Sydney. Search is still slow there: every search is different, and all servers are in Virginia. What helps most?',
    options: ['A longer max-age for the photos', 'More servers behind the balancer in Virginia', 'Servers that can answer searches near Sydney', 'A larger application cache in Virginia'],
    answer: 2,
    why: 'Searches rarely repeat, so stored copies seldom help. What remains is the distance, and only answering closer to the user removes that.',
  },
  {
    kind: 'sort', topics: [caching, cdns],
    prompt: 'Where should each of these be cached?',
    groups: ['CDN', 'Application cache'],
    items: [
      ['The company logo', 0],
      ['A 2 GB software download', 0],
      ['The result of a database query used to build many pages', 1],
      ['The session of a signed-in user', 1],
      ['A shopping basket total', 1],
    ],
    why: 'A CDN suits finished files that are the same for everyone. An application cache holds the pieces your own servers work with, including private ones, and it is not open to the public.',
  },
  {
    kind: 'many', topics: [caching, cdns],
    prompt: 'You correct a price in the database. Where might an outdated price still be stored?',
    options: ['In the application cache', 'In a page stored at the edge', 'In a page stored by the browser', 'In the load balancer’s list of servers', 'In the DNS record of the site'],
    answers: [0, 1, 2],
    why: 'Each layer that stores the page or its data has its own copy and its own expiry. You can purge the edge and your own cache, but not the browsers of your users.',
  },
  {
    kind: 'number', topics: [caching, cdns],
    prompt: 'A news page gets 5,000 requests a second through a CDN with 20 edges. Each edge stores the page for 10 seconds and refreshes it with a single request. How many requests a second reach the origin?',
    answer: 2, unit: 'requests a second',
    why: '20 edges each ask once every 10 seconds: 20 / 10 = 2. Even a very short TTL removes almost all of the load when a page is popular.',
  },
  {
    kind: 'one', topics: [balancing],
    prompt: 'Five identical servers each run at 80% of capacity behind a load balancer. One crashes and is removed. What happens?',
    options: [
      'Nothing changes, because 20% was free on every server',
      'A fifth of the users see errors until it is repaired',
      'The other four run at full capacity, and queues start to grow',
      'The balancer slows down all users by a fifth',
    ],
    answer: 2,
    why: 'The work of five servers at 80% equals exactly four at 100%. With no room for bursts, waiting times climb. To lose one safely, each of the five should stay well below 80%.',
  },
  {
    kind: 'one', topics: [caching],
    prompt: 'Raising a TTL from 1 minute to 1 hour lifts the hit rate from 97% to 98%. What is the fairest summary?',
    options: [
      'A tiny gain, because only 1% of the requests are affected',
      'A third fewer database reads, in return for data up to an hour old',
      'Half the database reads, and the data stays just as fresh',
      'No gain, because hits were already almost instant',
    ],
    answer: 1,
    why: 'The database sees the misses, and they fall from 3% to 2%. Whether that is worth outdated data depends on what the data is.',
  },
  {
    kind: 'many', topics: [balancing, caching, cdns],
    prompt: 'A site has a CDN, a load balancer with a standby, four web servers with spare capacity and one shared cache. Its one database cannot carry the full load without the cache. Which failures can it survive without a serious outage?',
    options: ['One web server crashes', 'The active load balancer crashes', 'One edge location goes offline', 'The shared cache stops', 'The database stops'],
    answers: [0, 1, 2],
    why: 'The first three have something ready to take over, because users of a lost edge are sent to another. Without the cache, the database is flooded, so the cache has become a single point of failure as well.',
  },
  {
    kind: 'one', topics: [balancing, caching],
    prompt: 'Four servers each have a small cache in memory. Instead of round robin, the balancer now always sends the same product to the same server. What is the main trade-off?',
    options: [
      'Fewer hits, but the load is spread more evenly',
      'More hits, but prices are now always up to date',
      'Fewer hits, but no health checks are needed',
      'More hits, but one very popular product can overload its server',
    ],
    answer: 3,
    why: 'Each product is now stored once instead of four times, so together the caches hold more. But all requests for a popular product land on one machine.',
  },
]

const models = 'sql-and-nosql'
const indexing = 'indexing'
const replication = 'replication'
const sharding = 'sharding'
const cap = 'cap-theorem'

const data: TestQuestion[] = [
  {
    kind: 'sort', topics: [indexing, replication, sharding],
    prompt: 'Which step solves each problem most directly?',
    groups: ['Add an index', 'Add followers', 'Shard'],
    items: [
      ['One query scans 50 million rows to find 3', 0],
      ['Many different, already fast reads keep the only server at its limit', 1],
      ['The service must survive the loss of a database server', 1],
      ['There are more writes than the largest machine can handle', 2],
      ['The data no longer fits on one machine', 2],
    ],
    why: 'An index makes one query cheaper, followers add copies for reads and for failures, and only sharding divides the data and the writes.',
  },
  {
    kind: 'one', topics: [replication, sharding],
    prompt: 'What is the key difference between a follower and a shard?',
    options: [
      'A follower holds the same data as the leader, while a shard holds a different part',
      'A follower stores only recent data, while a shard stores older data',
      'A follower makes writes faster for everyone, while a shard makes only the reads faster',
      'A follower is another server, while a shard is always on the same server',
    ],
    answer: 0,
    why: 'Copies against parts. Losing a follower loses no data, while losing an unreplicated shard loses a part of it. Large systems use both and replicate each shard.',
  },
  {
    kind: 'number', topics: [replication, sharding],
    prompt: 'A database has 6 shards. Each shard has a leader and 2 followers, and each of these runs on its own server. How many servers can accept writes?',
    answer: 6, unit: 'servers',
    why: 'There are 18 servers, but only the leader of each shard accepts writes. The 12 followers add safety and read capacity, not write capacity.',
  },
  {
    kind: 'one', topics: [replication, cap],
    prompt: 'A leader waits for a majority of copies before it confirms a write. During a partition it is left on the smaller side. What should it do, and what does that make the system?',
    options: [
      'Refuse writes, which puts consistency first',
      'Accept writes, which puts consistency first',
      'Refuse writes, which puts availability first',
      'Accept writes from its own region, which puts both first',
    ],
    answer: 0,
    why: 'It cannot reach a majority, so it cannot confirm anything. Users on that side get errors, and the data stays correct. The other side can choose a new leader.',
  },
  {
    kind: 'one', topics: [replication, cap],
    prompt: 'Followers are 2 seconds behind, and the network is fine. A user reads old data from one of them. Is this the CAP theorem at work?',
    options: [
      'Yes, because every outdated read is caused by a partition',
      'Yes, because a delay of 2 seconds means that the system is unavailable',
      'No, because followers are not covered by the theorem',
      'No, it is replication lag from choosing not to wait',
    ],
    answer: 3,
    why: 'CAP describes the forced choice during a partition. Here nothing is broken. The system trades freshness for speed on a normal day, and it could decide differently.',
  },
  {
    kind: 'number', topics: [indexing, sharding],
    prompt: 'Users are sharded over 8 servers by user ID, and each server has an index on email. All shards are asked at the same time. How many index lookups does it take to find a user by email?',
    answer: 8, unit: 'lookups',
    why: 'An index makes the search on each shard fast, but it does not say which shard to ask. Without the shard key, all 8 are asked.',
  },
  {
    kind: 'one', topics: [indexing, sharding],
    prompt: 'Users are sharded by user ID, but logins look them up by email millions of times a day. What helps most?',
    options: [
      'A second index on email on each shard',
      'A lookup table from email to user ID',
      'More shards, so that each one holds fewer emails',
      'A follower for each shard, only for logins',
    ],
    answer: 1,
    why: 'The lookup table is itself sharded by email. A login then asks one shard for the ID and one for the user, instead of all of them. It has to be kept up to date on every email change.',
  },
  {
    kind: 'one', topics: [models, sharding],
    prompt: 'Orders are sharded by customer ID and products by product ID. A page shows an order with its product names. Why does storing the names inside the order help more now than on a single server?',
    options: [
      'Sharded databases cannot store references such as the ID of a product',
      'Product names would otherwise be stored once on every shard',
      'The join would otherwise have to fetch rows from several servers',
      'A shard accepts only documents, but not rows of a table',
    ],
    answer: 2,
    why: 'On one machine a join is cheap. Between shards it becomes several network requests. That is why sharded systems often accept copies of data, along with the work of updating them.',
  },
  {
    kind: 'many', topics: [models, sharding],
    prompt: 'A relational database is split into shards. Which of its comforts are lost or much slower when rows sit on different shards?',
    options: ['Joins between those rows', 'Transactions across those rows', 'A guarantee that a value is unique everywhere', 'Queries for one row by its shard key', 'Indexes within one shard'],
    answers: [0, 1, 2],
    why: 'These three need to see several shards at once. Inside one shard, everything works as before, which is why rows that belong together should share a shard key.',
  },
  {
    kind: 'order', topics: [models, indexing, replication, sharding],
    prompt: 'A shop on one relational database keeps growing, mostly in reads at first and much later in writes. Put these steps in a sensible order.',
    steps: ['Find the slowest queries', 'Add the indexes they are missing', 'Add followers for the reads', 'Shard the orders by customer'],
    why: 'Measure first, then take the cheap and reversible steps. Sharding comes last, because it costs the most, limits joins and transactions, and is hard to undo.',
  },
  {
    kind: 'one', topics: [indexing, replication],
    prompt: 'You add an index on the leader, and it is copied to 3 followers like all data. What is the effect?',
    options: [
      'Reads get faster only on the leader, and writes cost the same as before on all servers',
      'Reads can get faster on all servers, and each write costs more on all of them',
      'Reads get faster on all servers, and writes get faster as well',
      'Nothing changes, because followers never use an index',
    ],
    answer: 1,
    why: 'Followers repeat the leader’s work, including keeping the index up to date. An unused index is therefore paid for four times.',
  },
  {
    kind: 'number', topics: [indexing, replication],
    prompt: 'A table has 3 indexes. The leader has 2 followers with the same table and indexes. Counting the table and the indexes on every server, how many entries does one new row cause?',
    answer: 12, unit: 'entries',
    why: 'One entry for the table and 3 for the indexes make 4, and all 3 servers have to do that work. Reads get cheaper, and each write gets more expensive.',
  },
  {
    kind: 'one', topics: [models, replication],
    prompt: 'An order was saved in a committed transaction. The leader replied at once and then burned out before anything was copied. After the failover the order is gone. Which promise was broken?',
    options: [
      'None. The transaction was safe on that server, but not beyond it',
      'All or nothing. Half of the transaction was saved',
      'Uniqueness. The order exists twice after the failover',
      'Isolation. Another transaction saw the order too early',
    ],
    answer: 0,
    why: 'A commit protects against a crash and restart of the server that made it. Surviving the loss of the machine needs a second copy before the reply, which is a decision about replication.',
  },
  {
    kind: 'sort', topics: [models, cap],
    prompt: '“Consistency” is used for different things. Which one is meant here?',
    groups: ['The rules of the data (ACID)', 'All copies look the same (CAP)'],
    items: [
      ['An order must belong to an existing customer', 0],
      ['The stock may never be below zero', 0],
      ['After a write in Paris, a read in Tokyo returns the new value', 1],
      ['Every server gives the same answer at the same time', 1],
    ],
    why: 'The first kind is about valid data and matters even on a single server. The second is about copies and exists only when there are several.',
  },
  {
    kind: 'one', topics: [models, cap],
    prompt: 'Someone claims: “SQL databases are consistent and NoSQL databases are available.” What is the best reply?',
    options: [
      'Right, since SQL databases always run on a single server',
      'Right, since NoSQL databases do not support transactions',
      'Wrong, it is the other way round for most products',
      'Wrong, it depends on the product and how it is set up',
    ],
    answer: 3,
    why: 'The data model and the behaviour during a partition are separate decisions. A relational database with asynchronous followers can return old data, and some NoSQL databases insist on a majority.',
  },
  {
    kind: 'many', topics: [replication, sharding, cap],
    prompt: 'A database has 4 shards, each with a leader and 2 followers. Followers take over automatically if the two remaining copies can agree. What still works fully after one single server is lost?',
    options: ['Reading and writing on the other 3 shards', 'Reading and writing on the affected shard, after a short failover', 'Surviving the loss of one more server in the same shard without interruption', 'Queries that need all shards, after the failover'],
    answers: [0, 1, 3],
    why: 'The affected shard has 2 of 3 copies left, which is a majority. If it loses one more, a single copy remains, and it may no longer accept writes. The other shards do not notice anything.',
  },
  {
    kind: 'one', topics: [models, indexing],
    prompt: 'A document database stores orders with the customer’s city nested inside. A report by city takes minutes. What is the most direct improvement?',
    options: [
      'Move to SQL, because documents cannot be searched by nested fields',
      'Add an index on the nested city field',
      'Store each order twice, once for each half of the report',
      'Remove the city from the orders and join it instead',
    ],
    answer: 1,
    why: 'Indexes are not a feature of SQL alone. Most document databases can index nested fields too, and the same rules about selectivity and write costs apply.',
  },
  {
    kind: 'one', topics: [indexing, sharding],
    prompt: 'Messages are sharded by conversation ID. Within a shard, the app reads the newest 50 messages of a conversation. Which index should each shard have?',
    options: ['(sent_at)', '(sent_at, conversation_id)', '(conversation_id, sent_at)', 'None, because the shard key replaces it'],
    answer: 2,
    why: 'The shard key finds the machine, and the index finds the rows on it. A shard holds many conversations, so the index starts with the conversation and then sorts by time.',
  },
  {
    kind: 'sort', topics: [models, replication, cap],
    prompt: 'A shop loses the connection between its two regions. How should each part be designed?',
    groups: ['Keep working and merge later', 'Need a majority or stop'],
    items: [
      ['Adding to the cart', 0],
      ['Counting the views of a product', 0],
      ['Selling the last item in stock', 1],
      ['Redeeming a voucher that works once', 1],
      ['Giving out a username that must be unique', 1],
    ],
    why: 'Views and carts can be combined afterwards. The last item, a voucher and a username can each go to only one person, and two regions that cannot talk might both say yes.',
  },
  {
    kind: 'one', topics: [replication, sharding, cap],
    prompt: 'A company with users in Europe and Brazil stores each user’s data only in their home region, with 3 copies there. The link between the regions fails. What happens?',
    options: [
      'Both regions stop, because neither has a majority of all the copies',
      'One region carries on as before, and the other has to refuse all writes until the link is back',
      'Local users notice nothing, but looking up users of the other region fails',
      'Both carry on, but the users’ data has to be merged afterwards',
    ],
    answer: 2,
    why: 'The majority counts for each shard, and all copies of a shard are in one region. Sharding by region keeps the partition away from most requests.',
  },
]

const queues = 'message-queues'
const services = 'microservices'
const hashing = 'consistent-hashing'
const limits = 'rate-limiting'
const failure = 'handling-failure'

const distributed: TestQuestion[] = [
  {
    kind: 'sort', topics: [queues, limits, failure],
    prompt: 'Which tool fits each problem best?',
    groups: ['Message queue', 'Rate limit', 'Circuit breaker'],
    items: [
      ['At noon, more reports are ordered than can be created at once', 0],
      ['Resizing photos makes uploads slow for the user', 0],
      ['One customer’s script sends 100 times more than all others', 1],
      ['Somebody is trying out thousands of passwords', 1],
      ['A partner’s service has been failing for minutes, and each call to it waits for the timeout', 2],
    ],
    why: 'A queue delays work that may wait. A rate limit refuses clients that ask too much. A circuit breaker stops your own calls to something that is broken.',
  },
  {
    kind: 'one', topics: [queues, limits],
    prompt: 'A queue and a rate limit both help when too much arrives. What is the key difference?',
    options: [
      'The queue keeps the extra work for later, while the limit turns it away',
      'The queue works only for short messages, while the limit works for all requests',
      'The queue protects the user from the server, while the limit protects the network',
      'The queue makes workers faster, while the limit makes them slower',
    ],
    answer: 0,
    why: 'Keep it if it is still worth doing later, such as an order. Refuse it if it is unwanted or if nobody will be waiting for the answer by then.',
  },
  {
    kind: 'order', topics: [services, queues, failure],
    prompt: 'The email service is down when a customer orders. The shop uses a queue for emails. Put the events in order.',
    steps: ['The order is saved', 'A message is left in the queue', 'The customer sees “Thank you”', 'The email service comes back', 'It takes the message and sends the email', 'It confirms the message'],
    why: 'The customer does not wait for the email service, so its failure stays invisible. The confirmation comes last, so that a crash cannot lose the email.',
  },
  {
    kind: 'number', topics: [services, failure],
    prompt: 'Service A calls B, and B calls C. C is down. A and B each make up to 3 attempts. How often is C called for one request to A?',
    answer: 9, unit: 'calls',
    why: 'A calls B 3 times, and each time B calls C 3 times. More services in a chain make this grow quickly, which is why only one of them should retry.',
  },
  {
    kind: 'one', topics: [queues, failure],
    prompt: 'A worker takes orders from a queue and calls a payment service. Orders may be delivered twice. What is the simplest way to charge each customer only once?',
    options: [
      'Let the worker confirm each message before it starts to work on it',
      'Use the order number as the unique ID of the payment',
      'Use only one worker, because duplicates come from having several',
      'Set the timeout of the payment call to zero',
    ],
    answer: 1,
    why: 'The order number is the same for each delivery, so the payment service recognises the repetition. Confirming first would lose orders in a crash, and a single worker can crash and repeat as well.',
  },
  {
    kind: 'one', topics: [limits, failure],
    prompt: 'After an outage, all clients come back at once, and the service falls over again. Which pair of measures works best?',
    options: [
      'Longer timeouts in the clients and more attempts for each request',
      'Faster retries in the clients and no limits in the service',
      'Random waiting times in the clients and a limit in the service',
      'A fixed waiting time in the clients and a larger bucket for each',
    ],
    answer: 2,
    why: 'Jitter spreads out clients that you control or that behave well. The limit protects the service from all the others. More or faster attempts only add load.',
  },
  {
    kind: 'one', topics: [hashing, limits],
    prompt: 'The counters for rate limits are spread over 5 servers with consistent hashing. One of them crashes. What do the clients notice?',
    options: [
      'All clients are blocked until the server is back',
      'All counters start again, because the ring has changed',
      'Nothing at all, because each counter exists on every server',
      'About a fifth of them start with a fresh limit',
    ],
    answer: 3,
    why: 'Only the counters of the lost server are gone, and those clients are now counted on another one. For a rate limit this is harmless. With modulo, most counters would have been affected.',
  },
  {
    kind: 'number', topics: [hashing, limits],
    prompt: 'The counters of 20,000 clients are spread evenly over 4 servers by consistent hashing with many virtual nodes. You add a fifth server. About how many clients get a different server?',
    answer: 4000, unit: 'clients',
    why: 'The new server takes a fifth of the clients: 20,000 / 5. With “hash modulo servers” it would be about 16,000.',
  },
  {
    kind: 'one', topics: [services, queues],
    prompt: 'The order service calls email, stock and invoices one after the other. Now statistics want to know about orders too. How can the order service stay unchanged, this time and next time?',
    options: [
      'It publishes “order placed”, and whoever is interested subscribes',
      'It calls the statistics service first, since that one is new',
      'The statistics service reads the order service’s database every second',
      'The email service passes each order on to the statistics service',
    ],
    answer: 0,
    why: 'With publish/subscribe, the sender does not know its receivers. Reading a foreign database or misusing the email service would create new hidden dependencies.',
  },
  {
    kind: 'many', topics: [services, queues, failure],
    prompt: 'The shop sends emails through a queue. The email service is down for an hour. What is true?',
    options: ['Customers can still order', 'The queue gets longer', 'Emails arrive late', 'Emails from that hour are lost', 'Each checkout takes an hour'],
    answers: [0, 1, 2],
    why: 'The queue turns a failure into a delay. When the service returns, it works through the messages. The number of waiting messages is a good reason for an alarm.',
  },
  {
    kind: 'one', topics: [queues, hashing],
    prompt: 'Messages about the same customer must be handled in order, but one worker is not enough. What is a good solution?',
    options: [
      'Let all workers share one queue and hope that they are equally fast',
      'Give each message a time and let the workers sort them at the end of the day',
      'Pick the worker by a hash of the customer’s ID',
      'Let every worker handle every message, one after the other',
    ],
    answer: 2,
    why: 'All messages of one customer then go to the same worker and stay in order, while different customers are spread out. With consistent hashing, few customers change workers when you add one.',
  },
  {
    kind: 'sort', topics: [limits, failure],
    prompt: 'You run the shop, which calls a payment service. Whom does each measure in your shop protect first?',
    groups: ['The shop, from its visitors', 'The shop, from the payment service'],
    items: [
      ['Each visitor may send 10 requests a second', 0],
      ['Under overload, some visitors get a quick error', 0],
      ['Payment calls end after one second', 1],
      ['At most 20 places may be used for payment calls', 1],
      ['If payment fails, customers may pay by invoice', 1],
    ],
    why: 'Trouble comes from two sides: from those who call you and from those you call. Limits and quick refusals handle the first. Timeouts, bulkheads and fallbacks handle the second.',
  },
  {
    kind: 'number', topics: [services, failure],
    prompt: 'A page needs two services, and each call works 90% of the time. Nothing is retried. How often does the page load completely?',
    answer: 81, unit: '%',
    why: '0.9 × 0.9 = 0.81. With one retry each, a service answers 99% of the time and the page works about 98% of the time. If one of the services were optional, a fallback would help even more.',
  },
  {
    kind: 'one', topics: [hashing, services],
    prompt: 'Six copies of the cart service keep carts only in memory. Users are sent to a copy by “hash modulo copies”. What happens when a seventh copy starts?',
    options: [
      'Nothing, because carts follow their users automatically',
      'Most users seem to have lost their cart',
      'Only the users who arrive after that have a problem',
      'About a seventh of the users share a cart with someone else',
    ],
    answer: 1,
    why: 'About six of seven users now reach a copy that does not know them. Consistent hashing would lower that to one in seven. Storing carts outside the service, in a shared store, solves it completely.',
  },
  {
    kind: 'one', topics: [queues, services],
    prompt: 'You want to start more copies of a worker service automatically whenever customers wait too long. Which value is the best signal?',
    options: ['How many messages have been handled since the start', 'How many services send messages to the queue', 'How much memory the queue uses', 'How long the oldest message has been waiting'],
    answer: 3,
    why: 'It measures directly what the customers feel. The number or size of messages says little, because some jobs take a millisecond and others a minute.',
  },
  {
    kind: 'sort', topics: [services, queues],
    prompt: 'The order service needs something from other services. Call directly or leave a message?',
    groups: ['Call and wait for the answer', 'Leave a message'],
    items: [
      ['Is the user still signed in?', 0],
      ['Is the item in stock, before the order is accepted?', 0],
      ['Update the search index after a sale', 1],
      ['Tell the warehouse to pack the parcel', 1],
      ['Add the sale to the statistics', 1],
    ],
    why: 'Call if the next step depends on the answer. If something only has to happen eventually, a message keeps the services independent and the customer does not wait.',
  },
  {
    kind: 'one', topics: [hashing, failure],
    prompt: 'A ring of cache servers has one point for each server. One server fails, and shortly afterwards the others fail one by one. What do these failures have in common with a hanging payment service that freezes a shop?',
    options: [
      'Both are caused by a wrong hash function',
      'Both can only be solved by turning off retries',
      'Both are cascades, in which one failure overloads the next part',
      'Both happen only when servers are added',
    ],
    answer: 2,
    why: 'The lost server’s load lands on one neighbour, and the hanging service fills up its caller. The answer is similar, too: spread the load, or stop it early, before it knocks over the next one.',
  },
  {
    kind: 'number', topics: [queues, limits],
    prompt: 'A partner’s API allows 10 calls a second. At midnight you put 6,000 jobs into a queue, and each needs one call. The workers keep to the limit. After how many minutes is the last job done?',
    answer: 10, unit: 'minutes',
    why: '6,000 / 10 = 600 seconds. A queue and a limit work well together: the queue holds the jobs, and the workers take them at the allowed pace. More workers would not make it faster.',
  },
  {
    kind: 'one', topics: [services, limits],
    prompt: 'A company has 30 services. Each team is building its own rate limit for customers. What is a better place for it?',
    options: [
      'In the gateway through which all requests from outside pass',
      'In the database, because all services store their data there',
      'In the app of the customer, since it knows best how much it sends',
      'In the last service of each chain, right after the work is done',
    ],
    answer: 0,
    why: 'The gateway sees every request before it causes any work, and the rule exists only once. A limit in the customer’s app can be removed, and one after the work comes too late.',
  },
  {
    kind: 'many', topics: [queues, limits, failure],
    prompt: 'A service is overloaded. Which of these make it worse?',
    options: ['Clients that retry at once, without a limit', 'Retries in several layers on top of each other', 'Working through old requests whose users gave up long ago', 'Refusing some requests quickly', 'A circuit breaker in the clients'],
    answers: [0, 1, 2],
    why: 'The first two multiply the load, and the third wastes capacity on answers nobody will see. Quick refusals and circuit breakers reduce the work, which gives the service a chance to recover.',
  },
]

const shortener = 'url-shortener'
const chat = 'chat-app'
const feed = 'news-feed'
const video = 'video-streaming'

const cases: TestQuestion[] = [
  {
    kind: 'sort', topics: [shortener, chat, feed, video],
    prompt: 'What is the main difficulty of each system?',
    groups: ['URL shortener', 'Chat app', 'News feed', 'Video streaming'],
    items: [['Very many tiny lookups of data that hardly changes', 0], ['Reaching people who have not asked for anything', 1], ['Combining data of many people into a different page for each', 2], ['Moving huge files close to people', 3]],
    why: 'Every design should start with this question. The main difficulty decides which part gets your attention, and the rest can stay simple.',
  },
  {
    kind: 'one', topics: [shortener, feed],
    prompt: 'A cache holds short links in one system and prepared feeds in the other. What is the important difference?',
    options: ['Links must be deleted every night, while feeds have to stay forever', 'Links are read by many people, while each feed is read by one', 'Links are too large for a cache, while feeds are small', 'Links are stored on phones, while feeds are stored on servers'],
    answer: 1,
    why: 'One popular link serves millions of visits, so a small cache catches most of the traffic. Feeds share nothing, so the cache must hold one for every active person.',
  },
  {
    kind: 'one', topics: [chat, feed],
    prompt: 'A message to a group of 20 and a post to 20 million followers are both “one to many”. Why are they handled differently?',
    options: ['Messages are private, so they cannot be stored', 'Posts are always longer than messages', 'Posts are public, so they can skip the database and go straight to the readers', 'Writing to 20 receivers is cheap, and writing to 20 million is not'],
    answer: 3,
    why: 'The amount of fan-out decides. A chat channel with a million readers would need the same trick as a star’s post: store it once and let readers fetch it.',
  },
  {
    kind: 'sort', topics: [chat, feed, video],
    prompt: 'May the user see this a few seconds late, or is that a problem?',
    groups: ['A few seconds are fine', 'It must be quick'],
    items: [['A new post in the feed of a follower', 0], ['The number of views under a video', 0], ['A freshly uploaded video appears in search', 0], ['An answer in a chat', 1], ['The next piece of a running video', 1]],
    why: 'Where a delay is fine, you can use queues, followers and caches freely. Knowing which few things have to be quick saves a lot of money.',
  },
  {
    kind: 'number', topics: [shortener, video],
    prompt: 'A cache answers 90% of 10,000 link lookups a second. A CDN answers 97% of 100,000 video requests a second. How many requests a second pass through both together to the systems behind?',
    answer: 4000, unit: 'requests per second',
    why: '1,000 lookups and 3,000 pieces of video. Although the CDN is better by percentage, more gets through, since the total is ten times larger.',
  },
  {
    kind: 'many', topics: [shortener, chat, feed, video],
    prompt: 'Which of these jobs belong in a queue?',
    options: ['Counting clicks on a link', 'Converting an uploaded video', 'Writing a post into the feeds of followers', 'Looking up the target of a short link', 'Storing a chat message before confirming it'],
    answers: [0, 1, 2],
    why: 'The first three can happen after the user has an answer. The last two are the answer: a visitor waits for the target, and a sent message must really be safe.',
  },
  {
    kind: 'sort', topics: [shortener, chat, feed],
    prompt: 'By which key would you split the data?',
    groups: ['Short code', 'Conversation', 'Owner of the feed'],
    items: [['Links and their targets', 0], ['Messages of private chats and groups', 1], ['Prepared lists of post IDs', 2]],
    why: 'It is the same rule three times: split by what every request already knows, so that one shard can answer the whole question.',
  },
  {
    kind: 'one', topics: [chat, shortener],
    prompt: 'You double the number of web servers of the shortener without a plan, and it works. With chat servers it is harder. Why?',
    options: ['Chat servers hold open connections, and must find each other’s users', 'Chat servers use a different kind of processor', 'Chat messages have to be converted again for every new server that starts', 'Web servers store all links in their own memory'],
    answer: 0,
    why: 'Any web server can answer any redirect, because it remembers nothing. A chat server knows its connected users, so another server cannot simply replace it or reach them.',
  },
  {
    kind: 'one', topics: [feed, video],
    prompt: 'Someone posts a video in a social network. In which order should things happen?',
    options: ['Push the post to followers, then convert the video when the first one opens it', 'Convert the video on the author’s phone, then store it in every follower’s feed', 'Convert the video, then push a post that refers to it', 'Push and convert at the same time, and let early viewers wait'],
    answer: 2,
    why: 'Followers should not find a video that cannot be played yet. Each feed receives only the ID of the post, and the pieces come from the CDN.',
  },
  {
    kind: 'order', topics: [feed, chat],
    prompt: 'Ben comments on Ana’s post. She has the app open and should see it at once. Put the steps in order.',
    steps: ['Ben’s comment reaches a web server', 'It is stored in the database', 'A message about it goes onto the bus', 'The server that holds Ana’s connection receives it', 'It appears on Ana’s screen'],
    why: 'Live updates in a social network use the same parts as a chat: store first, then pass it on through the bus to whichever server has the connection.',
  },
  {
    kind: 'number', topics: [chat, feed],
    prompt: 'A network has 50 posts a second with 300 followers each, and 10% of the followers are online. Those get a live notice over their connection. How many notices are sent per second?',
    answer: 1500, unit: 'notices per second',
    why: '50 × 300 = 15,000 followers a second, and a tenth of them are online. Filling the feeds takes ten times more work than the live notices.',
  },
  {
    kind: 'one', topics: [shortener],
    prompt: 'The shortener should show statistics by country and hour. You also want as few requests as possible. Which redirect do you choose?',
    options: ['301, because it saves the most requests and still counts each visit', '301 for the first visit and 302 for all others', 'Either, because statistics come from the database', '302, because with 301 you would miss repeated visits'],
    answer: 3,
    why: 'The two wishes conflict, and you have to say which one matters more. If statistics are the product, the extra requests are the price of it.',
  },
  {
    kind: 'many', topics: [video, feed],
    prompt: 'The file storage with all images and videos is down for ten minutes. The CDN still works. What happens?',
    options: ['Popular videos still play', 'New uploads fail or have to wait', 'Some old, rarely watched videos do not play', 'All texts in the feed disappear', 'The CDN deletes everything it holds'],
    answers: [0, 1, 2],
    why: 'The CDN goes on delivering what it has, and that is what most people want. Texts are in the database and do not depend on the storage at all.',
  },
  {
    kind: 'one', topics: [video, chat],
    prompt: 'A live stream has 2 million viewers and a chat beside it. Which statement is right?',
    options: ['Both need one open connection from each viewer straight to the streamer', 'The video can go through a CDN in pieces, while the chat needs open connections', 'The chat can go through a CDN in pieces, while the video needs a database', 'Neither can use a CDN, because everything is new'],
    answer: 1,
    why: 'All viewers get the same pieces, only seconds old, so copies help even for live video. Chat messages have to be pushed out as they come, and with this many people only a selection is shown.',
  },
  {
    kind: 'number', topics: [video],
    prompt: 'A 60-minute film is cut into pieces of 10 seconds and offered in 5 qualities. How many files is that?',
    answer: 1800, unit: 'files',
    why: '3,600 seconds / 10 = 360 pieces, times 5 qualities. All can be converted independently, so many workers can share a single film.',
  },
  {
    kind: 'one', topics: [chat, video],
    prompt: 'Users of the chat want to send videos. What travels through the chat servers?',
    options: ['The address of the video, while the file goes to storage directly', 'The whole video, cut into messages of equal size', 'The video in the lowest quality first, and all the other versions later', 'Nothing, because chat and video cannot be combined'],
    answer: 0,
    why: 'Chat servers are made for many small messages. The file goes the same way as in the video service: storage, conversion by workers, and a CDN for watching.',
  },
  {
    kind: 'one', topics: [feed, shortener],
    prompt: 'A star shares a new short link, and two million people click on it within a minute. The link is not in the cache yet. What is the danger?',
    options: ['The link is given to only one person, and all of the others get an error', 'The feed of the star becomes too long to open', 'Thousands of requests miss the cache at once and all ask the database', 'The short code is used up and has to be created again'],
    answer: 2,
    why: 'This is a cache stampede. Put new links into the cache when they are created, or let only one request fetch a missing entry while the others wait for it.',
  },
  {
    kind: 'order', topics: [shortener, chat, feed, video],
    prompt: 'You get the task “design a system like this”. What is a good order of work?',
    steps: ['Ask what it must do and how many people will use it', 'Estimate requests, writes and storage', 'Draw the simplest design that works', 'Find the first part that would become too slow', 'Improve that part and explain the price'],
    why: 'Without the numbers, you cannot know which part is too slow, and you end up adding parts for problems nobody has. All four labs in this module follow the same path.',
  },
  {
    kind: 'one', topics: [chat, feed],
    prompt: 'The cache with prepared feeds and the database with chat messages both lose a machine without any copy. Which loss is worse?',
    options: ['The feeds, because they were expensive to prepare', 'Both the same, because all data is equally valuable', 'Neither, since users keep copies of everything on their phones', 'The messages, because they cannot be worked out again'],
    answer: 3,
    why: 'Feeds can be rebuilt from posts and followers. Messages exist nowhere else. Spend your money for copies on data that cannot be recreated.',
  },
  {
    kind: 'number', topics: [shortener, video],
    prompt: 'Your web servers handle 1,000 requests a second each. They serve 9,000 redirects and 2,500 video pages a second, and must survive the loss of one server. How many do you need?',
    answer: 13, unit: 'servers',
    why: '11,500 requests need 12 servers, plus one spare. The videos themselves do not appear in the sum, because the CDN and the storage deliver them.',
  },
]

export const tests: ModuleTest[] = [
  { id: 'basics', module: 'Basics', title: 'Basics test', minutes: 25, questions: basics },
  { id: 'scaling', module: 'Scaling', title: 'Scaling test', minutes: 25, questions: scaling },
  { id: 'data', module: 'Data', title: 'Data test', minutes: 30, questions: data },
  { id: 'distributed-systems', module: 'Distributed systems', title: 'Distributed systems test', minutes: 30, questions: distributed },
  { id: 'case-studies', module: 'Case studies', title: 'Case studies test', minutes: 30, questions: cases },
  { id: 'more-case-studies', module: 'More case studies', title: 'More case studies test', minutes: 30, questions: moreCases },
  { id: 'code-quality', module: 'Code quality', title: 'Code quality test', minutes: 30, questions: codeQuality },
  { id: 'testing', module: 'Testing', title: 'Testing module test', minutes: 30, questions: testing },
  { id: 'delivery', module: 'Delivery', title: 'Delivery test', minutes: 30, questions: delivery },
  { id: 'planning', module: 'Planning', title: 'Planning test', minutes: 30, questions: planning },
]

export const findTest = (id?: string) => tests.find((t) => t.id === id)
/** Key for saved progress. */
export const testKey = (test: ModuleTest) => `test:${test.id}`
