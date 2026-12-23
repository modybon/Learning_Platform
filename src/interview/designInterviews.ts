import type { Study } from '../sim/design'
import { meters, photos, scores, shop } from './designStudies'
import type { DesignInterview } from './types'

const base = { kind: 'design', track: 'system-design', minutes: 35 } as const
const study = <L>(s: Study<L>) => s as unknown as Study<never>

export const designInterviews: DesignInterview[] = [
  {
    ...base, id: 'photo-service', title: 'Photo service', study: study(photos),
    about: 'Many people look, and few upload.',
    opening: 'Design a service where people upload photos and look at the photos of others.',
    asks: [
      { question: 'How many photos are viewed, and where are the viewers?', answer: '20,000 a second at busy times, on all continents. Each photo should appear within 60 ms.', fact: '20,000 photos a second, worldwide, within 60 ms' },
      { question: 'How often are profile pages opened, and how often do people upload?', answer: '6,000 pages and 3 uploads a second. A photo has about 4 MB.', fact: '6,000 profile pages and 3 uploads of 4 MB a second' },
      { question: 'What has to happen to a photo after the upload?', answer: 'We need small versions for phones. That is 2 seconds of work for each photo, but the upload should be confirmed within 2 seconds.', fact: 'Small versions take a worker 2 seconds, and nobody should wait for them' },
      { question: 'How much may it cost?', answer: '$2,400 a month to begin with.', fact: 'Budget: $2,400 a month' },
      { question: 'Which database product do you prefer?', answer: 'I do not mind. Tell me later what it needs to be able to do.' },
      { question: 'Should I split it into microservices?', answer: 'That is a solution. Let us first be clear about the problem.' },
      { question: 'Can photos have rounded corners in the app?', answer: 'That is up to our designers. It does not affect the system.' },
      { question: 'How many developers does your team have?', answer: 'Six. That will not change your drawing, though.' },
    ],
    estimates: [
      { prompt: '3 photos of 4 MB arrive each second. How many GB of new photos is that per day?', answer: 1037, unit: 'GB', why: '3 × 4 MB = 12 MB a second. A day has 86,400 seconds, so that is about 1,040 GB, or roughly 1 TB a day.' },
      { prompt: 'A CDN answers 95% of 20,000 photo requests a second. How many a second still reach your storage?', answer: 1000, unit: 'requests per second', why: '5% of 20,000. One file storage can deliver that easily.' },
    ],
    solution: [
      'Users to a CDN, and the CDN to the file storage. Users also to a load balancer with 7 web servers, which use a cache and a database, and put uploads in the file storage. The web servers leave a job in a queue, and 6 workers make the small versions after the upload.',
      '14 web servers and one follower for the database. The cache already protects the database from the additional visitors.',
    ],
    discuss: [
      {
        kind: 'one', topics: ['cdns'], prompt: '“A user deletes a photo, but the CDN still delivers it. What do you do?”',
        options: ['Delete the copy from the CDN, and give the photo a short lifetime there if it is private', 'Nothing, because a CDN asks the storage before each delivery and notices by itself that a file was deleted', 'Turn off the CDN for all users who delete photos', 'Overwrite the photo in the storage with an empty one, so that the CDN has nothing to show'],
        answer: 0, why: 'A CDN keeps its copy until the lifetime ends or somebody removes it. Changing the storage has no effect on copies that are already out there.',
      },
      {
        kind: 'one', topics: ['message-queues'], prompt: '“A worker crashes in the middle of a photo. What happens?”',
        options: ['The photo is lost, and the user has to upload it again', 'The web server notices and finishes the work', 'The job was not confirmed, so another worker gets it', 'The queue stops until the worker is repaired'],
        answer: 2, why: 'A job disappears from the queue only after the worker confirms it. Because it may then run twice, making the small versions a second time must do no harm.',
      },
      {
        kind: 'many', topics: ['caching'], prompt: '“What would you cache for the profile pages, and what not?”',
        options: ['The name and the description of a profile', 'The number of followers, up to a minute old', 'Whether the viewer may see a private profile, for one hour', 'The list of the latest photo addresses'],
        answers: [0, 1, 3], why: 'Things that are read often and may be slightly old are good candidates. Permissions are not: somebody who has just been blocked would keep access for an hour.',
      },
      {
        kind: 'one', topics: ['sharding', 'sql-and-nosql'], prompt: '“In two years, the list of photos no longer fits on one machine. By what do you split it?”',
        options: ['By date, so that the newest photos of all people are together on one machine', 'By owner, because a profile page needs the photos of one person', 'By file size, so that all shards are equally full', 'By country, because the law demands it everywhere'],
        answer: 1, why: 'One shard can answer the most common question. By date, today’s shard would get all the writes and most of the reads.',
      },
    ],
    explain: {
      prompt: '“Please sum up your design for somebody who has just joined us.”',
      points: ['Photos go through the CDN and never touch the web servers when they are viewed', 'The database holds facts about photos, and the storage holds the photos', 'Small versions are made in the background, so uploads stay quick', 'You named a weakness or a limit of your design'],
      sample: 'Viewing and uploading are two separate paths. Viewers get photos from a CDN, which asks our file storage only for the 5% it does not have. Uploads go to a web server, which saves the file and a row in the database, confirms, and leaves a job for the workers that make small versions. Profile pages come mostly from a cache. The weak point is the cache: if it is empty after a restart, the database gets ten times the reads for a while.',
    },
    lessons: ['cdns', 'message-queues', 'caching'],
  },
  {
    ...base, id: 'live-scores', title: 'Live scores', study: study(scores),
    about: 'One goal, and a million phones that want to know.',
    opening: 'Design the backend for an app that shows football results live.',
    asks: [
      { question: 'How many people have the app open at the same time?', answer: '500,000 on a normal match day.', fact: '500,000 fans with the app open' },
      { question: 'How quickly does a goal have to appear?', answer: 'Within a second. Nobody wants to hear the neighbors cheer first.', fact: 'Goals on the phone within a second' },
      { question: 'Where do the results come from, and how often?', answer: 'Reporters in the stadiums send about 20 events a second in total.', fact: '20 events a second from reporters' },
      { question: 'What else do people look at?', answer: '5,000 match pages a second with line-ups and statistics. They are the same for everyone. Altogether you have $2,300 a month.', fact: '5,000 match pages a second, the same for everyone. Budget: $2,300 a month' },
      { question: 'Should the app have a dark mode?', answer: 'We have one already. Let us stay with the backend.' },
      { question: 'May I use Kafka?', answer: 'Perhaps. First tell me what you would need it for.' },
      { question: 'Which football league is the most important?', answer: 'Ask three people here and you get four answers. It does not matter for the design.' },
      { question: 'How is the current system built?', answer: 'There is none. You start from zero.' },
    ],
    estimates: [
      { prompt: '500,000 phones could also ask for news every 5 seconds. How many requests a second would that be?', answer: 100_000, unit: 'requests per second', why: '500,000 ÷ 5. At 1,000 requests for each web server, that would take 100 servers, for answers that nearly always say “nothing new”.' },
      { prompt: 'One server holds 50,000 open connections. How many do you need for 500,000 fans, without a spare?', answer: 10, unit: 'servers', why: '500,000 ÷ 50,000. The number of goals does not matter for this, only the number of people.' },
    ],
    solution: [
      'Users to a load balancer, which leads to 10 chat servers and one web server. Reporters send events to the web server, which saves them in the database and gives them to a message bus. The bus passes them to all chat servers, and those to the phones. Match pages come from a CDN connected to the load balancer.',
      '31 chat servers, 6 web servers, a cache for the match pages and one follower for the database.',
    ],
    discuss: [
      {
        kind: 'one', topics: ['chat-app', 'handling-failure'], prompt: '“A server with 50,000 connections crashes during the match. What do the phones do?”',
        options: ['They all connect again in the same second, so that nobody misses any part of the match', 'They show an error until the user restarts the app', 'They keep their connection, because the load balancer holds it', 'They connect again after a short random wait, and ask what they missed'],
        answer: 3, why: 'Without the random wait, 50,000 phones hit the other servers in the same second. And without asking what they missed, a goal could be gone for good.',
      },
      {
        kind: 'one', topics: ['cdns', 'caching'], prompt: '“How long may the CDN keep a match page while the match is running?”',
        options: ['A day, since pages with statistics hardly change', 'A few seconds, which still removes nearly all requests', 'Not at all, because the pages change all the time', 'Until the end of the match, because then the result is final'],
        answer: 1, why: 'With 5,000 requests a second for a few hundred matches, even a copy that lives for 5 seconds answers most of them. “Changes often” does not mean “cannot be cached”.',
      },
      {
        kind: 'one', topics: ['message-queues'], prompt: '“Why a message bus here, and not a queue as for workers?”',
        options: ['Each event has to reach all servers, and a queue gives each job to only one', 'A queue is slower than a second', 'A queue can hold only a limited number of events per day, and a final has too many', 'With a bus, the database is no longer needed'],
        answer: 0, why: 'This is the difference between sharing out work and spreading news. With a queue, only one of the ten servers would hear about the goal.',
      },
      {
        kind: 'sort', topics: ['cap-theorem', 'http-and-apis'], prompt: '“A reporter’s connection is bad. How do you handle these cases?”',
        groups: ['Accept it', 'Recognize it and ignore it', 'Show it as a correction'],
        items: [['An event arrives 20 seconds late', 0], ['The same goal arrives twice with the same ID', 1], ['A goal is taken back by the referee', 2]],
        why: 'An ID for each event makes repetition harmless. A goal that was taken back should not just disappear, because people have already seen it.',
      },
    ],
    explain: {
      prompt: '“A goal is scored. Tell me what happens until I see it on my phone.”',
      points: ['The event is saved before it is spread', 'The bus passes it to every server that holds connections', 'The phones do not have to ask, because their connection is open', 'You said what happens to a phone that was offline at that moment'],
      sample: 'The reporter’s app sends the goal with an ID to a web server. The server saves it and puts it on the message bus. All ten connection servers are subscribed to it, and each sends the goal to its phones over the open connections. All of that takes well under a second. A phone without reception misses the message, so when it connects again it sends the number of the last event it knows and gets everything after that.',
    },
    lessons: ['chat-app', 'cdns', 'load-balancing'],
  },
  {
    ...base, id: 'smart-meters', title: 'Smart meters', study: study(meters),
    about: 'Millions of devices write all day, and hardly anybody reads.',
    opening: 'An electricity company wants to collect the readings of all its meters. Design the system behind it.',
    asks: [
      { question: 'How many meters are there, and how often do they report?', answer: '2 million, each every 5 minutes. That is about 6,700 readings a second.', fact: '2 million meters, 6,700 readings a second' },
      { question: 'Who reads the data, and how?', answer: 'Customers look at a chart of their own meter. 400 charts a second, and each takes 4 reads.', fact: '400 charts a second, each for a single meter, 4 reads each' },
      { question: 'Does a reading have to show up in the chart immediately?', answer: 'No, a minute later is fine. But a confirmed reading may not get lost, and the meter waits only a second for the confirmation.', fact: 'Charts may be a minute behind, but confirmed readings may not get lost' },
      { question: 'What are the limits of the budget?', answer: '$2,200 a month.', fact: 'Budget: $2,200 a month' },
      { question: 'Which color should the charts have?', answer: 'Green, I suppose. Let us talk about the system.' },
      { question: 'Is a NoSQL database allowed?', answer: 'Anything is allowed that you can give a reason for. We will come to that.' },
      { question: 'Who produces the meters?', answer: 'Three companies. They all send the same format.' },
      { question: 'Do you want to use the cloud?', answer: 'You may assume that you can rent whatever you need.' },
    ],
    estimates: [
      { prompt: 'A reading has 100 bytes. 6,700 arrive each second. How many GB is that per day?', answer: 58, unit: 'GB', why: '670,000 bytes a second × 86,400 seconds = 58 GB. In a year that is about 21 TB, so think about summarizing old data.' },
      { prompt: 'If every reading were a write of its own, how many shards with 1,000 writes a second would you need?', answer: 7, unit: 'shards', why: '6,700 ÷ 1,000, rounded up. Writing several readings at once is much cheaper than buying seven databases.' },
    ],
    solution: [
      'Users, here the meters and customers, to a load balancer with 8 web servers. The web servers put the readings in a queue, and 4 workers save them in batches to a database with 2 shards, split by meter. The web servers read the charts from the database.',
      '34 web servers, 17 workers and 8 shards. The structure stays the same, only the numbers change.',
    ],
    discuss: [
      {
        kind: 'one', topics: ['sharding'], prompt: '“Splitting by date would be practical, because old shards could simply be deleted. Why did you not do that?”',
        options: ['Dates cannot be used as a key', 'Old readings may never be deleted by law', 'All meters write today, so a single shard would get all the writes', 'Charts show only one day at a time'],
        answer: 2, why: 'It is a classic hot spot. You can combine both, though: split by meter first, and by month within each shard. Then old months are still easy to remove.',
      },
      {
        kind: 'one', topics: ['message-queues'], prompt: '“The database is down for ten minutes. What happens to the readings?”',
        options: ['They wait in the queue, and the workers catch up afterwards', 'The meters keep them and send them again the next day', 'They are lost, but the charts will show an average', 'The web servers hold them in memory until the database is back'],
        answer: 0, why: '6,700 a second for ten minutes are 4 million readings, or 400 MB. A queue that writes to disk holds that easily. Afterwards the workers need some spare capacity to catch up.',
      },
      {
        kind: 'many', topics: ['message-queues', 'http-and-apis'], prompt: '“A meter gets no confirmation and sends its reading again. What makes that harmless?”',
        options: ['Meter and time together identify a reading', 'Saving the same reading again overwrites it with the same value', 'The meter waits longer before the second attempt', 'The bill adds up everything that arrives'],
        answers: [0, 1], why: 'If a reading has a natural identity, writing it twice changes nothing. Adding up what arrives would charge the customer twice, and waiting only makes repetition rarer.',
      },
      {
        kind: 'one', topics: ['indexing', 'sql-and-nosql'], prompt: '“A chart for a whole year is slow. It reads 105,000 values. What do you suggest?”',
        options: ['Another index on the value of each reading', 'More followers, so that each reads a part', 'A longer timeout in the browser', 'Totals for each day, worked out in the background'],
        answer: 3, why: 'A chart is perhaps 1,000 pixels wide, so nobody can see 105,000 values. 365 daily totals look the same and are read at once.',
      },
    ],
    explain: {
      prompt: '“Why is this system different from a news website? Explain it to our manager.”',
      points: ['Here, writes are the main load, and not reads', 'A CDN or a cache would hardly help with that', 'The queue absorbs peaks and failures, and allows writing in batches', 'You said what you give up, such as charts that are a minute behind'],
      sample: 'On a news website, millions of people read the same few articles, so you make copies. Here, millions of devices each write something new, and nearly nobody reads it. Copies do not help with that. So we accept readings quickly, put them in a queue and save them many at a time, which is far cheaper than one by one. In return, a chart may be up to a minute behind. If the database fails, the readings wait in the queue and nothing is lost.',
    },
    lessons: ['sharding', 'message-queues', 'load-balancing'],
  },
  {
    ...base, id: 'online-shop', title: 'Online shop', study: study(shop),
    about: 'Quick to browse, and correct when somebody pays.',
    opening: 'Design an online shop. People browse products and order them.',
    asks: [
      { question: 'How many product pages and pictures are requested?', answer: '8,000 pages a second, which look the same for everyone, and 20,000 pictures that should appear within 60 ms.', fact: '8,000 product pages a second, the same for everyone, and 20,000 pictures within 60 ms' },
      { question: 'How many orders come in, and what may not go wrong?', answer: '100 orders a second, with 3 writes each. If one item is left, only one person can have it.', fact: '100 orders a second, 3 writes each, and no item is sold twice' },
      { question: 'What happens after an order?', answer: 'An e-mail and an invoice. A worker manages 20 orders a second. The customer should not wait for that longer than a second.', fact: 'E-mail and invoice: a worker handles 20 orders a second' },
      { question: 'What can you spend?', answer: '$1,500 a month.', fact: 'Budget: $1,500 a month' },
      { question: 'What do you sell?', answer: 'Lamps, mostly. The design would be the same for shoes.' },
      { question: 'Do you want recommendations with artificial intelligence?', answer: 'Maybe next year. Please start with what I asked for.' },
      { question: 'Which payment company do you work with?', answer: 'Assume that there is one, and that it is sometimes slow.' },
      { question: 'Should I draw the database tables first?', answer: 'You can, but I would like to see the whole picture first.' },
    ],
    estimates: [
      { prompt: 'A CDN answers 90% of 8,000 pages a second. In addition, there are 100 orders a second. How many requests a second reach your web servers?', answer: 900, unit: 'requests per second', why: '800 pages and 100 orders. One server is just enough, although you would not run a real shop on a single one.' },
      { prompt: '100 orders a second, and a worker handles 20. How many workers do you need?', answer: 5, unit: 'workers', why: '100 ÷ 20. With exactly five there is no reserve, so after a peak the e-mails arrive a little later.' },
    ],
    solution: [
      'Users to a CDN, which gets pictures from the file storage and pages from the web server. Users also to one web server for orders. It saves them in the database, takes items from the stock only if there are any, and leaves the e-mail and invoice in a queue for 5 workers.',
      'A load balancer with 7 web servers, a cache for the product pages, 2 shards with one follower each, and 15 workers.',
    ],
    discuss: [
      {
        kind: 'one', topics: ['ticket-sales'], prompt: '“The product page comes from the CDN and says ‘1 left’. The item was sold a moment ago. Is that a problem?”',
        options: ['Yes, so product pages may never be cached and must always come from the database', 'No, as long as the order itself checks the stock in the database', 'No, because the CDN checks the stock with each view', 'Yes, so each visitor needs a connection to the database'],
        answer: 1, why: 'The page is only information, and the order is the decision. The customer may be disappointed, but nothing wrong is sold. That is a price worth paying for a quick shop.',
      },
      {
        kind: 'one', topics: ['handling-failure'], prompt: '“The payment company answers after 30 seconds instead of one. What must not happen?”',
        options: ['That customers see a message about the delay', 'That orders are saved as “waiting for payment” and are checked again some minutes later', 'That somebody has to try again later', 'That all web servers wait for it, and even the product pages stop working'],
        answer: 3, why: 'A slow partner can block a whole system. Set a time limit, and stop asking for a while if it keeps failing. The rest of the shop then continues to work.',
      },
      {
        kind: 'sort', topics: ['replication', 'ticket-sales'], prompt: '“You have a leader and a follower. Who answers?”',
        groups: ['The follower may answer', 'The leader has to answer'],
        items: [['Products in the category “Lamps”', 0], ['Reviews of a product', 0], ['The stock during an order', 1], ['The list of my orders, right after I ordered', 1]],
        why: 'A follower can be a moment behind. For browsing, nobody minds. Somebody who has just ordered and cannot see the order will order again.',
      },
      {
        kind: 'one', topics: ['microservices'], prompt: '“Should we split the shop into ten services right away?”',
        options: ['Yes, since only services can be scaled', 'Yes, because then each developer has a service of their own and never has to talk to others', 'Not now: clear modules first, and separate what really needs it', 'No, because services cannot use a common load balancer'],
        answer: 2, why: 'Services cost network calls, monitoring and difficult errors. With clear modules you can separate a part later, when there is a reason, such as very different load.',
      },
    ],
    explain: {
      prompt: '“Which data in your design may be out of date, and which may not?”',
      points: ['Product pages and pictures may be a little old', 'The stock is decided in the database, in a single step', 'E-mails and invoices may come later, but must not get lost', 'You gave a reason that has to do with customers, and not only with technology'],
      sample: 'Everything people only look at may be a little old. If a price or a text changes, a minute does not matter, so pages come from a CDN. The order is different: it decides who gets the last lamp, so it goes to the database, which checks and reduces the stock in one step. The e-mail and the invoice can come a few seconds later. They wait in a queue, so that they survive a crash. That way customers get quick pages and never pay for something we do not have.',
    },
    lessons: ['cdns', 'ticket-sales', 'message-queues'],
  },
]
