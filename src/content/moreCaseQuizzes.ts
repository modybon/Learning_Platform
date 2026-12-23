import type { Question } from './quiz'

export const ridesQuiz: Question[] = [
  {
    kind: 'number', prompt: '90,000 drivers are on the road, and each sends a position every 5 seconds. 200 trips start each second. How many writes a second is that in total?',
    answer: 18200, unit: 'writes per second',
    why: '90,000 ÷ 5 = 18,000 positions, plus 200 trips. The positions are 99% of the writes, although nobody would miss a single one.',
  },
  {
    kind: 'one', prompt: 'The memory that holds all driver positions loses its content. Everything else works. What is the best reaction?',
    options: ['Restore the positions from last night’s backup', 'Stop all running trips until the positions have been checked by hand', 'Wait some seconds for the drivers to send new ones', 'Read the old positions from the trips in the database'],
    answer: 2,
    why: 'The memory fills up again by itself with the next round of positions. A backup would bring back places where the drivers were hours ago.',
  },
  {
    kind: 'one', prompt: 'You search only the map square of the passenger. What goes wrong?',
    options: ['A driver just across the border of the square is missed', 'Drivers in the square are found twice', 'The search takes longer, because each square has to be created first', 'Passengers in the same square see each other'],
    answer: 0,
    why: 'If you stand near the edge, the closest car may be in the next square. Checking the eight neighbors as well solves this at little cost.',
  },
  {
    kind: 'sort', prompt: 'Where does each piece of data belong?',
    groups: ['Fast memory', 'Database with a follower'],
    items: [['Where a driver is right now', 0], ['Which drivers are in a map square', 0], ['The price of a finished trip', 1], ['Which driver has accepted which passenger', 1]],
    why: 'Ask what happens if it is lost. The first two come back within seconds. The others are agreements between people, and nobody can work them out again.',
  },
  {
    kind: 'one', prompt: 'Two passengers are offered the same driver in the same instant, and both accept. What prevents a double booking?',
    options: ['A cache that remembers the last search of each passenger', 'A step that assigns the driver only if they are still free', 'Sending positions twice as often', 'Smaller map squares, so that two passengers never share one'],
    answer: 1,
    why: 'Checking and assigning have to be one step, so that only one request can win. Smaller squares make the conflict rarer, but not impossible.',
  },
  {
    kind: 'one', prompt: 'You cut the interval between positions from 4 to 2 seconds. What does this do?',
    options: ['It doubles the searches, because passengers see more cars', 'It halves the time to find a driver', 'It changes nothing as long as the number of trips stays the same', 'It doubles the main load, for slightly fresher positions'],
    answer: 3,
    why: 'Positions are nearly all of the traffic. A better trade is to send often during a trip and rarely while a car is parked.',
  },
  {
    kind: 'order', prompt: 'A passenger books a ride. Put the events in order.',
    steps: ['The app sends the passenger’s position', 'The system collects drivers in the squares around it', 'It ranks them by travel time', 'The best one is reserved for a few seconds and asked', 'The driver accepts', 'The trip is saved in the database', 'The passenger sees the car moving on the map'],
    why: 'The rough choice by square comes first, because working out travel times is expensive. The trip is saved before the passenger is told about it.',
  },
  {
    kind: 'many', prompt: 'Why is one worldwide list of drivers, split by driver ID, a poor choice for searching?',
    options: ['Drivers who are close to each other are on different shards', 'Each search has to ask every shard', 'Driver IDs are too long to store', 'Two drivers can have the same ID', 'Searches in one city slow down those in all others'],
    answers: [0, 1, 4],
    why: 'Splitting by region keeps together what is searched together. A search in Lisbon then never bothers the shard for Oslo.',
  },
]

export const ticketsQuiz: Question[] = [
  {
    kind: 'order', prompt: 'Seat 12 is sold twice, because the program looks first and saves later. Put the events in the order that causes the trouble.',
    steps: ['Ana’s request sees that the seat is free', 'Ben’s request sees that the seat is free', 'Ana’s request saves her name', 'Ben’s request saves his name over hers'],
    why: 'Ben looked before Ana had saved. If the database checks and saves in a single step, the second request finds the seat taken.',
  },
  {
    kind: 'one', prompt: 'You have 8 shards, split by concert. The biggest concert of the year goes on sale, and one shard is overloaded. What does going to 16 shards change?',
    options: ['The load on that shard is cut in half', 'Nothing, because the concert is still on one shard', 'The other concerts become slower', 'It fails, because a database can never have more than 8 shards'],
    answer: 1,
    why: 'Splitting helps when the load is spread over many keys. Here it is all on one key, so you have to reduce or smooth the load itself.',
  },
  {
    kind: 'number', prompt: '180,000 people are in the waiting room. You let in 600 a second. How many minutes does the last one wait?',
    answer: 5, unit: 'minutes',
    why: '180,000 ÷ 600 = 300 seconds. If there are only 20,000 seats, though, you could tell most of them much sooner that they have no chance.',
  },
  {
    kind: 'one', prompt: 'A customer reserves a seat and closes the laptop without paying. What is a robust way to free the seat?',
    options: ['The browser sends a message when the page is closed', 'An employee looks through unpaid seats each evening', 'The seat stays reserved, since the customer might come back some day', 'The reservation carries an end time, after which the seat counts as free'],
    answer: 3,
    why: 'It works without any help from the customer’s computer, which may be off or offline. The page may still send a message, but you cannot rely on it.',
  },
  {
    kind: 'one', prompt: 'The payment service does not answer within 10 seconds. What do you know?',
    options: ['The customer may or may not have paid', 'The customer has not paid', 'The customer has paid', 'The payment will be made later, as soon as the service is back'],
    answer: 0,
    why: 'Only the answer is missing. Ask again with the same order ID: a good payment service recognizes it and tells you what happened, without charging twice.',
  },
  {
    kind: 'sort', prompt: 'May this information be a few seconds old?',
    groups: ['Yes', 'No'],
    items: [['The seat map on the overview page', 0], ['“About 300 seats left”', 0], ['Whether the seat is free at the moment of saving', 1], ['Whether this order has already been paid', 1]],
    why: 'Showing may be out of date, but deciding may not. That is why the maps can come from a cache while the reservation always goes to the leader.',
  },
  {
    kind: 'many', prompt: 'What does a waiting room achieve?',
    options: ['The database gets a steady load', 'People see their place and stop reloading the page', 'More seats can be sold', 'Two people can no longer want the same seat', 'The order of arrival can be respected'],
    answers: [0, 1, 4],
    why: 'It smooths the rush, but many people are still inside at the same time. You still need the safe reservation in one step.',
  },
  {
    kind: 'one', prompt: 'A developer locks the row of a seat while the customer enters the card number. Why is that a bad idea?',
    options: ['Locks work only for tables without any reserved seats', 'A lock makes the seat visible to everyone', 'The database holds connections and locks for minutes, for people who may never pay', 'The card number would be saved in the lock'],
    answer: 2,
    why: 'Locks are meant for milliseconds. For minutes, write “held until 10:12” in the row and let go of the lock at once.',
  },
]

export const syncQuiz: Question[] = [
  {
    kind: 'number', prompt: 'A file has 120 MB and is cut into blocks of 4 MB. You change a few words in two different places, far apart. How many MB are uploaded at most?',
    answer: 8, unit: 'MB',
    why: 'Two blocks of 4 MB. The other 28 have the same fingerprint as before. This assumes that the change does not move the rest of the file.',
  },
  {
    kind: 'one', prompt: 'You insert one word at the very beginning of a file, and suddenly every block is new. Why?',
    options: ['The hash of a block always depends on all the other blocks', 'The server has deleted the old blocks', 'Everything after it has moved, so each block has a different content', 'The first block holds the password of the file'],
    answer: 2,
    why: 'With fixed borders, each block now begins one word earlier. Good sync tools choose the borders by the content, so that they move along with it.',
  },
  {
    kind: 'order', prompt: 'A new version of a file is saved. Put the steps in a safe order.',
    steps: ['The app calculates the fingerprints of all blocks', 'It asks the server which ones are missing', 'It uploads the missing blocks to the storage', 'The new version is written to the database', 'Other devices are told about it', 'They download the blocks they do not have'],
    why: 'The version appears only when all its blocks are there. Otherwise somebody could open a file with holes in it.',
  },
  {
    kind: 'one', prompt: 'What does the message to the other devices need to contain?',
    options: ['Only that something has changed, so that the devices fetch the rest', 'The complete new file, so that no device has to ask', 'All blocks that have changed, in the right order', 'A list of all the devices that are currently online'],
    answer: 0,
    why: 'A small message is cheap and does no harm if it arrives twice. Devices that were offline ask for changes when they come back, so nothing depends on the message alone.',
  },
  {
    kind: 'sort', prompt: 'File storage or database?',
    groups: ['File storage', 'Database'],
    items: [['The blocks of a video', 0], ['Which blocks form version 12', 1], ['Who may open the folder “Taxes”', 1], ['The blocks of an old version', 0], ['That a file has been renamed', 1]],
    why: 'Renaming a file of 2 GB changes one row and moves no data at all. That is the benefit of keeping contents and facts apart.',
  },
  {
    kind: 'one', prompt: 'Ana and Ben change the same file while both are offline. Then both come back online. What should the service do?',
    options: ['Keep the version with the later clock time, and delete the other one', 'Refuse both changes', 'Mix the blocks of both versions into a single new file', 'Keep both, and let the people decide'],
    answer: 3,
    why: 'Deleting loses work, and clocks can be wrong. Mixed blocks would break most files. Tools for editing text together can merge, because they know what the content means.',
  },
  {
    kind: 'many', prompt: 'Devices upload straight to the storage with a signed link. What remains the job of the web servers?',
    options: ['Checking who may write to the folder', 'Passing on every block', 'Recording the new version', 'Calculating the fingerprint of each file', 'Limiting how long the link is valid'],
    answers: [0, 2, 4],
    why: 'The servers decide and record, and the storage carries the weight. The fingerprints come from the device, because otherwise the whole file would have to travel first.',
  },
  {
    kind: 'one', prompt: 'A block is used by three files. One of them is deleted. What happens to the block?',
    options: ['It is deleted, and the other two files are repaired later', 'It stays until no version of any file refers to it', 'It is copied twice before it is deleted', 'It can never be deleted, because blocks are shared'],
    answer: 1,
    why: 'Shared data has to be cleaned up with care. A background job looks for blocks that nobody refers to anymore, and removes them after some time.',
  },
]

export const suggestionsQuiz: Question[] = [
  {
    kind: 'number', prompt: '2,000 searches a second, each with 12 letters. The browser waits for short pauses and skips half of the requests. The CDN answers 75% of the rest. How many requests a second reach your servers?',
    answer: 3000, unit: 'requests per second',
    why: '2,000 × 12 = 24,000 letters, 12,000 requests, and a quarter of them get through. Two simple measures have removed seven of eight requests.',
  },
  {
    kind: 'one', prompt: 'Someone types “new” quickly. The list for “ne” arrives after the one for “new”. What should the browser do?',
    options: ['Show it, because it is the most recent answer', 'Show both lists below each other', 'Ignore it, because it belongs to an older text', 'Ask the server again for both of them'],
    answer: 2,
    why: 'Answers can overtake each other on the network. What counts is which text they belong to, not when they arrive.',
  },
  {
    kind: 'one', prompt: 'Why are the lists for each beginning made in advance?',
    options: ['Because the same few questions are asked again and again, and must be answered quickly', 'Because a database cannot search for the beginning of a word', 'Because the lists can then never be out of date', 'Because this takes less storage than the searches themselves'],
    answer: 0,
    why: 'You spend storage and some freshness, and get speed. A database can search for beginnings, but sorting all the matches by popularity after every letter takes too long.',
  },
  {
    kind: 'many', prompt: 'Which of these make the CDN answer more requests by itself?',
    options: ['The lists stay valid for an hour instead of a minute', 'Everybody gets the same list for the same letters', 'Each list is adapted to the person', 'Capital and small letters are treated the same', 'The database gets another follower'],
    answers: [0, 1, 3],
    why: 'A copy helps if many people can use it, for a long time. With personal lists, every copy would be useful to one person only.',
  },
  {
    kind: 'one', prompt: 'Each finished search is written to the database one by one, and the database is overloaded. The suggestions are renewed every hour. What fits best?',
    options: ['A faster database, because each search has to be saved the moment it happens', 'Counting only every hour, and ignoring all searches in between', 'Letting the browser count for all users', 'Adding up in the background, and writing one total for each search text'],
    answer: 3,
    why: 'If the lists change hourly, nobody needs the exact count each second. For very common searches it is even enough to count one in a hundred.',
  },
  {
    kind: 'sort', prompt: 'Which layer answers?',
    groups: ['Browser', 'CDN', 'Cache or database'],
    items: [['You delete a letter and see the last list again', 0], ['“w”, typed for the first time today on your computer', 1], ['“wermelskirchen zoo op”, typed by nobody else today', 2]],
    why: 'The rarer the question, the further it has to travel. That is fine, because rare questions are few.',
  },
  {
    kind: 'one', prompt: 'You store ten endings for every beginning. Why not only for beginnings with three letters or more?',
    options: ['Because short beginnings are asked for most, and have the most matches to sort', 'Because a trie cannot begin with the third letter', 'Because beginnings with one letter take up most of the storage', 'Because a CDN accepts only short texts'],
    answer: 0,
    why: 'There are only a few dozen beginnings with one letter, but everybody types them. They are the most expensive to work out live and the cheapest to store.',
  },
  {
    kind: 'one', prompt: 'A search that only one person has ever typed contains a phone number. How do you keep it out of the suggestions?',
    options: ['Encrypt the lists in the CDN', 'Suggest only what many different people have searched for', 'Show such suggestions only during the night', 'Delete the list once somebody complains'],
    answer: 1,
    why: 'A minimum number of different people keeps out private data and makes the lists better, too. A filter for known patterns is a useful addition.',
  },
]
