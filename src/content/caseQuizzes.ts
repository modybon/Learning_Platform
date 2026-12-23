import type { Question } from './quiz'

export const shortenerQuiz: Question[] = [
  {
    kind: 'number', prompt: 'A code has 3 characters, each a digit from 0 to 9 or one of the letters a to f. How many different codes are there?',
    answer: 4096, unit: 'codes',
    why: '16 choices for each of 3 places: 16 × 16 × 16. The same calculation with 62 characters and 6 places gives 57 billion, so a few more characters go a long way.',
  },
  {
    kind: 'number', prompt: 'You store 1,000 new links a second at 500 bytes each. How many gigabytes is that in a day? Take 86,400 seconds, and 1 GB as a billion bytes. Round to a whole number.',
    answer: 43, unit: 'GB',
    why: '1,000 × 500 = 500,000 bytes a second, times 86,400 is 43.2 billion bytes. One machine can hold years of that, so storage is not the main problem here.',
  },
  {
    kind: 'one', prompt: 'A customer changes the target of a short link that was sent out with a 301 redirect. Many visitors still land on the old page. Why?',
    options: ['The database follower has not received the change yet', 'Their browsers remember the old target and never ask you again', 'The cache in front of your database never drops old links by itself', 'A 301 redirect copies the old page to the visitor'],
    answer: 1,
    why: 'Permanent means permanent: the request never reaches you, so nothing you change on your side can help. Clearing your own cache would fix only the visitors who still come to you.',
  },
  {
    kind: 'one', prompt: 'Codes are made by counting up: 1, 2, 3, written in base 62. Two web servers each count in their own memory. What happens?',
    options: ['The codes become twice as long as they need to be', 'Both servers slow down, because each waits for the other one to count', 'Nothing, because the load balancer keeps the counts apart', 'Both hand out the same code for different links'],
    answer: 3,
    why: 'Each server knows only its own count. A common solution is to give each server a range, such as 1 to 1,000 and 1,001 to 2,000, so that they rarely need to coordinate.',
  },
  {
    kind: 'sort', prompt: 'Which way of making codes does each statement describe?',
    groups: ['Counter', 'Random code', 'Shortened hash of the address'],
    items: [['Visitors can guess the next link', 0], ['Duplicates are impossible, if there is a single count', 0], ['You need to check whether the code is taken, and nobody can guess it', 1], ['The same address always leads to the same code', 2]],
    why: 'None of them is simply best. If private links are common, being easy to guess rules out the plain counter. Hashes save space when the same address is shortened often.',
  },
  {
    kind: 'one', prompt: 'You want to split the links over several databases. By which key?',
    options: ['By the short code', 'By the date of creation', 'By the customer’s country', 'By the length of the address'],
    answer: 0,
    why: 'Each redirect arrives with the code and nothing else, so the right shard is known at once. With any of the others, you would have to ask all shards, or most of the traffic would land on one.',
  },
  {
    kind: 'many', prompt: 'Why is a cache so effective for redirects?',
    options: ['Links almost never change', 'A few links get most of the visits', 'Each entry is small', 'Every click has to be counted', 'Short codes are random'],
    answers: [0, 1, 2],
    why: 'Popular, small and unchanging is the ideal mix. Counting clicks is separate work and gains nothing from the cache, and the form of the code makes no difference.',
  },
  {
    kind: 'one', prompt: 'Workers take clicks from the queue at 10,000 a second. The database accepts 1,000 writes a second. What is the cheapest fix?',
    options: ['Ten times as many workers, so that each has less to write', 'A longer queue, so that no click is ever lost', 'Let each worker add up clicks and write one total per link every few seconds', 'Ten followers for the database, so that the writes are shared between eleven machines'],
    answer: 2,
    why: 'A thousand clicks on one link become a single write. More workers would only push harder on the database, a longer queue delays the problem, and followers have to repeat every write.',
  },
]

export const chatQuiz: Question[] = [
  {
    kind: 'number', prompt: '600,000 people are online, and one chat server holds 50,000 connections. One server may fail at any time. How many servers do you need?',
    answer: 13, unit: 'servers',
    why: '12 are needed for the connections, plus one spare. How many messages are sent does not matter for this number, because silent users need a connection too.',
  },
  {
    kind: 'one', prompt: '100,000 phones ask every 2 seconds whether there is a new message. On average, each person gets one an hour. What is wrong with this?',
    options: ['Messages would arrive in the wrong order on many of the phones', 'Phones can send only one request per minute', 'The answers would be too large for a phone', 'Nearly all of 50,000 requests a second return nothing'],
    answer: 3,
    why: 'Per person that is 1,800 questions for one message. An open connection costs a little memory, and otherwise only does something when there is something to say.',
  },
  {
    kind: 'order', prompt: 'Ana writes to Ben, who is online on another server. Put the events in order.',
    steps: ['Ana’s phone sends the message over its open connection', 'Her chat server stores it in the database', 'Ana sees that it was sent', 'The bus passes it to Ben’s chat server', 'Ben’s phone receives it', 'Ana sees that it was delivered'],
    why: 'Store first, confirm second. If the server confirmed first and crashed, Ana would believe in a message that no longer exists.',
  },
  {
    kind: 'one', prompt: 'Ana is in a tunnel. Her phone sends a message, gets no confirmation and sends it again. Ben should see it once. What do you need?',
    options: ['A unique ID that Ana’s phone gives the message', 'A longer timeout on Ana’s phone', 'A second database that compares the texts of all messages', 'A rule that nobody may send the same text twice'],
    answer: 0,
    why: 'The server sees that it already has this ID and only confirms again. Comparing texts would block somebody who really wants to write “ok” twice.',
  },
  {
    kind: 'one', prompt: 'How should messages in a conversation be put in order?',
    options: ['By the clock of the sender’s phone', 'By the time at which each of the readers’ phones receives them', 'By a number that the server gives them within the conversation', 'By a single number for all messages in the world'],
    answer: 2,
    why: 'Phone clocks can be minutes off, and arrival times differ between readers. A single worldwide counter would work but would be a bottleneck, for an order that nobody needs.',
  },
  {
    kind: 'sort', prompt: 'What decides how many of each part you need?',
    groups: ['People online', 'Messages per second', 'People offline who get messages'],
    items: [['Chat servers that hold connections', 0], ['Database shards for writing', 1], ['Work for the message bus', 1], ['Workers for push notifications', 2]],
    why: 'Each part has its own driver. If you know them, you can say what happens when, for example, twice as many people are online but write no more than before.',
  },
  {
    kind: 'many', prompt: 'A chat server crashes. What has to happen so that its 50,000 users notice almost nothing?',
    options: ['Their phones connect to another server', 'Phones ask for all messages after the last one they have', 'The phones wait a random moment before connecting', 'All other users are disconnected too', 'The database is restored from a backup'],
    answers: [0, 1, 2],
    why: 'The messages are safe in the database, so catching up is enough. The random wait prevents 50,000 phones from arriving in the same instant.',
  },
  {
    kind: 'one', prompt: 'Messages are split over 5 shards by the sender’s ID. What gets slow?',
    options: ['Writing a new message', 'Opening a conversation between several people', 'Checking which of your contacts are online right now', 'Sending push notifications'],
    answer: 1,
    why: 'The messages of one conversation are now spread over the shards of all who take part. Splitting by conversation keeps them together, and writes are still spread well.',
  },
]

export const feedQuiz: Question[] = [
  {
    kind: 'number', prompt: 'There are 20 posts a second, and each author has 500 followers on average. With push, how many feed entries are written per second?',
    answer: 10000, unit: 'entries per second',
    why: '20 × 500. This is the number to compare with the reads that pull would cause.',
  },
  {
    kind: 'one', prompt: 'In a company’s internal network, 2,000 people post all day, but most open their feed once a week. Which way fits best?',
    options: ['Push, because opening a prepared feed is always the faster way', 'Push, because there are so many posts', 'Pull, because most prepared feeds would never be read', 'Pull, because it needs no database'],
    answer: 2,
    why: 'Push pays off when feeds are read much more often than posts are written. Here it is the other way round, and most of the prepared work would be thrown away.',
  },
  {
    kind: 'sort', prompt: 'Pull builds the feed when it is opened, and push when someone posts. Which one does each statement describe?',
    groups: ['Pull', 'Push'],
    items: [['Opening the feed is one quick read', 1], ['One post can cause millions of writes', 1], ['A new post is visible at the next opening, with no work in between', 0], ['Following 5,000 people makes your feed slow to open', 0], ['Work is wasted on people who never come back', 1]],
    why: 'Pull puts the work on the reader’s side, and push on the author’s. The hard cases are therefore people who follow many, and people who are followed by many.',
  },
  {
    kind: 'one', prompt: 'How does the mixed way treat the post of a singer with 20 million followers?',
    options: ['It is stored once and merged in when a follower opens the feed', 'It is pushed to all followers, but only at night', 'It is pushed to one half of the followers and pulled by the other half', 'It is written to all feeds, with more workers than for other posts'],
    answer: 0,
    why: 'Each person follows only a few stars, so the merge is quick. And since millions need the same few posts, those come straight from a cache.',
  },
  {
    kind: 'one', prompt: 'A feed loads posts 1 to 20 and then “posts 21 to 40”. Meanwhile, 5 new posts have arrived at the top. What does the reader see?',
    options: ['Five posts are missing in the second part', 'An error, because the feed has changed', 'The five new posts at the start of the second part', 'Five posts for the second time'],
    answer: 3,
    why: 'Everything has moved down by five places, so the old numbers 16 to 20 are now 21 to 25. Asking for “20 posts older than this one” avoids the problem.',
  },
  {
    kind: 'many', prompt: 'A prepared feed stores only the IDs of posts, not their text. What are the advantages?',
    options: ['An edited post is up to date in every feed', 'The feeds take up much less memory', 'A deleted post can be left out everywhere at once', 'Opening a feed needs fewer lookups', 'Posts no longer need a database'],
    answers: [0, 1, 2],
    why: 'Each post exists once, and the feeds only point to it. The price is an extra lookup for the texts, usually answered by a cache.',
  },
  {
    kind: 'order', prompt: 'Somebody posts a photo in a network that uses push. Put the steps in order.',
    steps: ['The photo is saved in file storage', 'The post is saved in the database, with the photo’s address', 'A job is left in the queue', 'The author sees “posted”', 'A worker looks up the followers', 'The worker writes the post’s ID into their feeds'],
    why: 'The author waits only for what must be safe. Telling 300 followers can take a few more seconds without anyone noticing.',
  },
  {
    kind: 'one', prompt: 'The cache with all prepared feeds loses its data. What is the consequence, if the system is well designed?',
    options: ['All posts are lost, and people have to write them again from memory', 'Feeds are slow for a while, as they are rebuilt from the database', 'Feeds stay empty until each author posts something new', 'Nothing, because a cache never holds anything of use'],
    answer: 1,
    why: 'The prepared feed is a copy that can be worked out again from posts and followers. It should be rebuilt step by step, though, so that the database is not flooded.',
  },
]

export const videoQuiz: Question[] = [
  {
    kind: 'number', prompt: '6 videos a minute are uploaded. Converting one keeps a worker busy for 5 minutes. How many workers are needed at least?',
    answer: 30, unit: 'workers',
    why: '6 × 5 = 30 minutes of work arrive every minute. With exactly 30 workers there is no reserve, so peaks have to wait in the queue.',
  },
  {
    kind: 'number', prompt: 'Viewers ask for 200,000 pieces of video a second. The CDN answers 97% by itself. How many a second still reach your storage?',
    answer: 6000, unit: 'pieces per second',
    why: '3% of 200,000. Going from 97% to 98% would cut your own load by a third, so the last few percent are worth the effort.',
  },
  {
    kind: 'one', prompt: 'Why is a video cut into pieces of a few seconds?',
    options: ['Small files are safer from being copied', 'File storage cannot hold large files', 'The player can switch quality between two pieces', 'The database can then sort the pieces by how popular they are'],
    answer: 2,
    why: 'Each piece can be loaded in the quality that fits right now. It also means that somebody who stops after ten seconds has not loaded the whole film.',
  },
  {
    kind: 'order', prompt: 'Follow a new video from the camera to the first viewer.',
    steps: ['The original file is uploaded to storage', 'A job is put in the queue', 'Workers convert it into several qualities', 'The finished pieces are saved in storage', 'The video is marked as ready', 'A viewer’s player loads the playlist', 'The CDN delivers the first piece'],
    why: 'The video is marked as ready only when all pieces are there. Otherwise early viewers would find gaps.',
  },
  {
    kind: 'one', prompt: 'A developer wants to store the videos in the database, “so that everything is in one place”. What is the best objection?',
    options: ['Large files fill the memory and connections it needs for small, quick queries', 'Databases can store only text and numbers', 'Videos in a database can no longer be deleted, because other rows refer to them', 'A database makes the videos blurry'],
    answer: 0,
    why: 'It is possible, but expensive, and slows down everything else. Keep the address of the file in the database and the file in storage, where a CDN can also reach it.',
  },
  {
    kind: 'sort', prompt: 'Where does each thing belong?',
    groups: ['Database', 'File storage', 'Queue'],
    items: [['Title and description', 0], ['Who has subscribed to a channel', 0], ['The pieces of a film in high quality', 1], ['The uploaded original', 1], ['“Convert video 712”', 2]],
    why: 'Small, structured data you search through goes in the database. Large files that are read as a whole go in storage. Work to be done goes in the queue.',
  },
  {
    kind: 'one', prompt: 'After a big football match, the queue for converting grows from 10 to 9,000 videos. Watching works as usual. What does this show?',
    options: ['The CDN has failed, because it should have converted the videos', 'The queue is broken, because a healthy one should never hold that many videos', 'Uploads are being lost, because workers are too slow', 'The queue does its job: uploading and watching do not disturb each other'],
    answer: 3,
    why: 'New videos appear later than usual, and that is all. You can add workers for a few hours and remove them again afterwards.',
  },
  {
    kind: 'many', prompt: 'Why are pieces of video ideal for a CDN?',
    options: ['They never change once they exist', 'Many people watch the same ones', 'They are large, so a short way matters', 'Each viewer gets a different version made just for them', 'They must be deleted after each viewing'],
    answers: [0, 1, 2],
    why: 'They can stay in the CDN for as long as there is room. If each viewer needed a file of their own, copies would help nobody.',
  },
]
