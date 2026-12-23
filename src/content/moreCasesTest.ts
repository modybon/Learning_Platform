import type { TestQuestion } from './tests'

const rides = 'ride-sharing'
const tickets = 'ticket-sales'
const sync = 'file-sync'
const suggest = 'search-suggestions'

export const moreCases: TestQuestion[] = [
  {
    kind: 'sort', topics: [rides, tickets, sync, suggest],
    prompt: 'What is the main difficulty of each system?',
    groups: ['Ride sharing', 'Ticket sales', 'File sync', 'Search suggestions'],
    items: [['A flood of small updates that are soon worthless', 0], ['Many people want the very same thing at once', 1], ['Huge contents of which little changes', 2], ['An answer has to come before the next key is pressed', 3]],
    why: 'Name the main difficulty first, and the design follows: memory for the positions, a line for the buyers, blocks for the files, and prepared lists for the letters.',
  },
  {
    kind: 'one', topics: [rides, tickets],
    prompt: 'Assigning a driver and selling a seat have the same problem at heart. Which one?',
    options: ['Both need a new shard for every customer', 'Both must send the result to thousands of people', 'Two requests may both find it free before either has saved', 'Both have to work without a database'],
    answer: 2,
    why: 'In both cases, checking and assigning must be one step in one place. What differs is the pressure: thousands may want one seat, but only a few people want the same driver.',
  },
  {
    kind: 'one', topics: [rides, tickets],
    prompt: 'Driver positions live only in memory, but reservations do not. What decides this?',
    options: ['How large the data is', 'What happens if the latest value is lost', 'How often the data is read', 'Whether the data contains numbers or text'],
    answer: 1,
    why: 'A lost position is replaced within seconds. A lost reservation means two people with the same seat. Size and frequency affect how you store something, but not whether you may lose it.',
  },
  {
    kind: 'number', topics: [rides, suggest],
    prompt: '60,000 drivers send a position every 6 seconds. 30,000 letters a second are typed, of which a CDN answers 80%. A web server handles 1,000 requests a second. How many servers do both need together, without a spare?',
    answer: 16, unit: 'servers',
    why: '10,000 positions and 6,000 letters. The CDN cannot help with the positions, because each one is new and goes to you, not away from you.',
  },
  {
    kind: 'sort', topics: [rides, sync, suggest],
    prompt: 'How old may this information be?',
    groups: ['About a second', 'Some seconds to a minute', 'An hour'],
    items: [['The car you are waiting for, on the map', 0], ['“A colleague has changed this file”', 1], ['Which searches are popular', 2]],
    why: 'The answer decides the technique: open connections with frequent updates, a small message when something changes, or a job that runs once an hour.',
  },
  {
    kind: 'one', topics: [tickets, suggest],
    prompt: 'Why does a CDN help so much with suggestions, but not with reserving seats?',
    options: ['A CDN can only deliver pictures and lists', 'Seats are sold in one country, and searches are made everywhere', 'Reservations are too large for a CDN', 'Suggestions are read by many, while each reservation changes something'],
    answer: 3,
    why: 'Copies help with reading the same thing. Changing something needs the one place that knows the truth. The seat map could use a copy for a second, but the reservation could not.',
  },
  {
    kind: 'one', topics: [rides, sync],
    prompt: 'Both systems keep connections to phones open. In which one could you do without them more easily?',
    options: ['Ride sharing, because drivers have to look at the road', 'File sync, because a delay of a minute hardly bothers anyone', 'Ride sharing, because there are fewer passengers than files', 'Neither, because phones cannot ask by themselves'],
    answer: 1,
    why: 'Asking once a minute would be good enough for most files. A car that moves once a minute would be useless. The need decides, not the technique.',
  },
  {
    kind: 'many', topics: [tickets, sync, suggest],
    prompt: 'Which of these jobs should run in the background, after the user has an answer?',
    options: ['Counting finished searches', 'Removing blocks that no file uses anymore', 'Checking whether the chosen seat is still free', 'Sending the ticket by e-mail', 'Storing the blocks before saying “saved”'],
    answers: [0, 1, 3],
    why: 'The seat check and the safe storage are what the answer promises. Everything that can be a minute later goes in a queue.',
  },
  {
    kind: 'one', topics: [tickets, sync],
    prompt: 'Two people change the same thing at the same time. A ticket shop refuses one of them, and a sync service keeps both. Why the difference?',
    options: ['A seat can have one owner, but two texts can both be worth keeping', 'Files are larger than seats', 'The sync service has no database that could decide', 'Refusing a change would take longer than uploading it'],
    answer: 0,
    why: 'The rules come from real life. A second buyer can choose another seat, but work that was done offline cannot be done again so easily.',
  },
  {
    kind: 'sort', topics: [rides, tickets, sync],
    prompt: 'By which key would you split the data?',
    groups: ['Region', 'Event', 'Owner of the folder'],
    items: [['Positions of drivers', 0], ['Seats and reservations', 1], ['Lists of files and versions', 2]],
    why: 'Split by what a request asks for as a whole. Note the weakness of the second one: if everybody wants the same event, a single shard gets it all.',
  },
  {
    kind: 'order', topics: [tickets],
    prompt: 'A buyer goes through a big sale. Put the steps in order.',
    steps: ['Gets a place in the waiting room', 'Is let in and sees the seat map', 'Chooses a seat, which is held for 10 minutes', 'Pays', 'The seat is marked as sold', 'The ticket arrives by e-mail'],
    why: 'The seat is held before the payment, so nobody pays for a seat that is gone. The e-mail comes last and may take a minute.',
  },
  {
    kind: 'one', topics: [sync],
    prompt: 'A user renames a folder with 40,000 files. How much should be uploaded?',
    options: ['All files, because their path has changed', 'The first block of every file', 'Nothing but a short message about the new name', 'All files that have been opened recently'],
    answer: 2,
    why: 'The contents are the same, so their fingerprints are, too. Only the metadata changes. If files refer to the folder by an ID, it is even a single row.',
  },
  {
    kind: 'one', topics: [rides, suggest],
    prompt: 'Map squares and lists for beginnings follow the same idea. Which one?',
    options: ['Prepare the data in groups that match the question', 'Keep all data in the order in which it arrived', 'Send every question to all servers at once', 'Store each item only once, so that nothing is ever out of date'],
    answer: 0,
    why: 'Neither searches everything. A square answers “who is near here?”, and a beginning answers “what starts like this?”. The price is that the groups have to be kept up to date.',
  },
  {
    kind: 'number', topics: [sync, tickets],
    prompt: '500 files a second are saved, and each save writes 1 row. In a ticket sale on the same database, 400 reservations a second write 2 rows each. A shard takes 1,000 writes a second. How many shards do you need at least, if both are spread evenly?',
    answer: 2, unit: 'shards',
    why: '500 + 800 = 1,300 writes. The words “spread evenly” are important: if all the reservations are for one event, those 800 stay on one shard.',
  },
  {
    kind: 'one', topics: [suggest],
    prompt: 'Lists for common beginnings are kept in the CDN for an hour. A suggestion turns out to be an insult. What do you need?',
    options: ['A second CDN that holds the older lists', 'Patience, because copies cannot be removed before the hour is over', 'Shorter lists', 'A way to remove a copy from the CDN right away'],
    answer: 3,
    why: 'Long lifetimes are good for speed, as long as there is an emergency exit. Most CDNs can delete single copies within seconds, which is called purging.',
  },
  {
    kind: 'many', topics: [rides, tickets, sync],
    prompt: 'A request is sent twice, because the first answer got lost. In which cases does it do harm, if you take no precautions?',
    options: ['Paying for a ticket', 'Sending the current position of a driver', 'Uploading a block that is stored under its fingerprint', 'Booking a trip'],
    answers: [0, 3],
    why: 'A position or a block is simply written again with the same result. Paying and booking create something new each time, so each needs an ID that reveals the repetition.',
  },
  {
    kind: 'one', topics: [rides, tickets],
    prompt: 'On New Year’s Eve, a ride service has too few cars for everyone. Would a waiting line like in the ticket shop help?',
    options: ['Yes, because the cars drive faster if fewer people ask', 'No, because a line works only if all people are in the same city', 'It protects the servers and makes the wait clear, but adds no cars', 'It makes a database unnecessary'],
    answer: 2,
    why: 'A line handles load on the system and gives people certainty. It does not change how much there is to share out. Ticket shops have the same limit: no more seats appear.',
  },
  {
    kind: 'one', topics: [sync, suggest],
    prompt: 'Both systems have a step in the browser or the app that saves the servers a lot of work. Which?',
    options: ['Both encrypt the data twice', 'The app sends only new blocks, and the browser waits for a pause in typing', 'The app deletes old files, and the browser corrects the spelling', 'Both send each request to two servers and use the faster answer'],
    answer: 1,
    why: 'The cheapest request is one that is never sent. It is worth asking in every design what the client already knows.',
  },
  {
    kind: 'sort', topics: [rides, tickets, sync, suggest],
    prompt: 'The database is down for one minute. What do users notice?',
    groups: ['Hardly anything', 'It stops working'],
    items: [['Suggestions for common beginnings', 0], ['Cars moving on the map', 0], ['Reserving a seat', 1], ['Saving a new version of a file', 1]],
    why: 'The first two are answered from copies and memory. The others change the truth, so they have to wait or be refused. An app can hide this for a minute by saving the file on the device first.',
  },
  {
    kind: 'one', topics: [tickets, suggest],
    prompt: 'Your ticket shop gets a search box with suggestions. The big sale starts. What do you switch off first if the servers get too busy?',
    options: ['The waiting room, because it only costs time', 'The check whether a seat is still free', 'The follower of the database', 'The suggestions, because people can type the full name'],
    answer: 3,
    why: 'Decide in advance which features are nice to have. The other three protect exactly what a sale is about: that it is fair, correct and not lost.',
  },
]
