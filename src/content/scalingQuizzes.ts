import type { Question } from './quiz'

export const cachingQuiz: Question[] = [
  {
    kind: 'number',
    prompt: 'A shop gets 5,000 reads a second. Its cache hit rate falls from 98% to 96%. How many more reads reach the database each second?',
    answer: 100, unit: 'more reads a second',
    why: 'Misses rise from 2% (100 a second) to 4% (200 a second). A small change in hit rate has doubled the load on the database.',
  },
  {
    kind: 'number',
    prompt: 'A cache hit takes 2 ms and a miss takes 52 ms in total. The hit rate is 90%. What is the average?',
    answer: 7, unit: 'ms',
    why: '0.9 × 2 + 0.1 × 52 = 1.8 + 5.2 = 7. The rare misses still make up most of the average.',
  },
  {
    kind: 'one',
    prompt: 'An LRU cache has room for 3 items and starts empty. Which item is removed at the end?',
    detail: 'requests:  A  B  C  A  D',
    options: ['A', 'B', 'C', 'D'],
    answer: 1,
    why: 'LRU removes the least recently used item. A was the first one in, but it was used again after B and C, so B has waited longest when D needs a place.',
  },
  {
    kind: 'sort',
    prompt: 'Which strategy does each statement describe?',
    groups: ['Cache-aside', 'Write-through', 'Write-back'],
    items: [
      ['After a miss, the application reads the database and fills the cache', 0],
      ['Data that nobody reads never enters the cache', 0],
      ['A write is confirmed only after both cache and database have it', 1],
      ['A write is confirmed at once and reaches the database later', 2],
      ['A crash of the cache can lose confirmed writes', 2],
    ],
    why: 'Cache-aside fills on reads. Write-through is safe but makes writes wait for both. Write-back is the fastest for writes, and pays for it with the risk of losing them.',
  },
  {
    kind: 'one',
    prompt: 'When a price changes, the application updates the database and then deletes the cached copy. Why delete it instead of writing the new price into the cache?',
    options: [
      'Caches cannot replace an item that they already hold',
      'Deleting it makes the next read of that price faster',
      'Two updates at once could leave the older price in the cache',
      'The database refuses updates while a cached copy exists',
    ],
    answer: 2,
    why: 'If two changes overlap, their cache writes can arrive in the wrong order and the wrong price stays. After a delete, the next read fetches whatever the database holds.',
  },
  {
    kind: 'one',
    prompt: 'A very popular item expires. In the next 50 ms, 1,000 requests miss it and all of them query the database. Which change fixes the cause?',
    options: [
      'Let one request refresh it while the others wait or get the old copy',
      'Shorten the TTL, so that the item is refreshed more often than now',
      'Add web servers, so that the 1,000 requests are spread out better',
      'Raise the cache size, so that the item is not pushed out by others',
    ],
    answer: 0,
    why: 'This is a cache stampede. One refresh is enough for everyone. A shorter TTL would cause it more often, and the item left because it expired, not because of a lack of space.',
  },
  {
    kind: 'one',
    prompt: 'Every night at 00:00 a job loads 10,000 products into the cache, each with a TTL of 1 hour. The database is hit by a spike every hour. What is the simplest fix?',
    options: ['Run the job at 03:00 instead', 'Use a TTL of exactly 2 hours for all', 'Give all products to one web server', 'Add a few random minutes to each TTL'],
    answer: 3,
    why: 'Items that are stored together with the same TTL also expire together. A little randomness spreads the refreshes out. The other choices only move the spike.',
  },
  {
    kind: 'sort',
    prompt: 'Is a copy that may be a few minutes old acceptable?',
    groups: ['Fine', 'Not acceptable'],
    items: [
      ['A product description', 0],
      ['The headlines on a news site', 0],
      ['The number of likes on a post', 0],
      ['The balance checked before a withdrawal', 1],
      ['Whether a seat is free at the moment of booking', 1],
    ],
    why: 'Ask what happens if the copy is wrong. A late headline harms nobody, but an old balance or seat map leads to a wrong decision. For those, ask the database.',
  },
]

export const cdnQuiz: Question[] = [
  {
    kind: 'number',
    prompt: 'A user is a 200 ms round trip from the origin and 10 ms from an edge. A file needs one round trip to connect and one for the request. The edge has a copy. How much time does the edge save?',
    answer: 380, unit: 'ms',
    why: 'From the origin it takes 2 × 200 = 400 ms, and from the edge 2 × 10 = 20 ms. Each trip benefits, so more trips mean a larger saving.',
  },
  {
    kind: 'number',
    prompt: 'A site gets 40,000 requests a second, and its CDN answers 95% of them. How many reach the origin each second?',
    answer: 2000, unit: 'requests a second',
    why: '5% of 40,000 is 2,000. A CDN does more than shorten the distance. It also removes most of the load.',
  },
  {
    kind: 'one',
    prompt: 'The first visitor in Tokyo waits 600 ms for a photo. A minute later, another visitor there waits 40 ms. What explains this?',
    options: ['The origin moved closer to Tokyo', 'The edge had to fetch the photo the first time', 'The second visitor’s browser had stored it', 'DNS was slower for the first visitor only'],
    answer: 1,
    why: 'An edge usually stores a file when somebody first asks for it. The second visitor is a different person with a different browser, so the shared copy at the edge is what helped.',
  },
  {
    kind: 'many',
    prompt: 'Which of these may an edge store and give to everyone?',
    options: ['The site’s logo', 'A public product photo', 'A script named app.4f2a.js', 'The page “Your orders”', 'The reply to a login'],
    answers: [0, 1, 2],
    why: 'The first three are the same for every visitor. The other two belong to one person, and sharing them would show private data to strangers.',
  },
  {
    kind: 'sort',
    prompt: 'Who should be allowed to store each of these?',
    groups: ['public: any cache', 'private: only the user’s browser', 'no-store: nobody'],
    items: [
      ['A script whose file name changes with each version', 0],
      ['A public photo', 0],
      ['The user’s own profile page, for one minute', 1],
      ['A one-time security code', 2],
    ],
    why: 'These are values of the Cache-Control header. “private” still lets a personal page be reused by its owner, while “no-store” is for things that should not be kept anywhere.',
  },
  {
    kind: 'one',
    prompt: 'You publish a new style.css under the same name, with a max-age of one day. You purge the CDN, but some regular visitors still see a broken page. What is the lasting solution?',
    options: [
      'Purge the CDN several more times during the day',
      'Ask the visitors to use a different browser',
      'Turn off caching for every file on the site',
      'Give each version of the file its own name',
    ],
    answer: 3,
    why: 'You can purge edges, but not the copies in people’s browsers. With a new name such as style.8c1d.css, no old copy matches, and files can safely be cached for a very long time.',
  },
  {
    kind: 'one',
    prompt: 'A developer adds this header to the account page. What is the worst that can happen?',
    detail: 'Cache-Control: public, max-age=3600',
    options: [
      'Other people are shown one user’s account page',
      'The page takes up to an hour to load for its owner',
      'The CDN refuses to deliver the page to anyone',
      'Users have to sign in again after every hour',
    ],
    answer: 0,
    why: '“public” tells the edge that anyone may have the stored copy. The first visitor’s page is then handed out for an hour. This mistake has caused real data leaks.',
  },
  {
    kind: 'one',
    prompt: 'The origin goes down for ten minutes. Which requests can the CDN still answer?',
    options: ['All of them, because it is a full copy of the site', 'None, because each request is checked with the origin', 'Those for files that the edge already has stored', 'Only those from users who are signed in'],
    answer: 2,
    why: 'An edge has only what was requested before and may still be used. Many CDNs can be told to serve expired copies during an outage, but pages that need the origin will fail.',
  },
]
