import { missionsOf, type Study } from './design'

interface ShortenerLoad { redirects: number; creates: number; count: boolean }
export const shortener: Study<ShortenerLoad> = {
  id: 'url-shortener',
  palette: ['balancer', 'server', 'cache', 'db', 'queue', 'worker', 'cdn', 'storage'],
  choice: { label: 'Kind of redirect', options: [{ value: '301', label: '301 permanent' }, { value: '302', label: '302 temporary' }] },
  stages: [
    {
      title: 'Make it work', facts: ['200 redirects a second', '5 new links a second'], budget: 500,
      task: 'Build the smallest system that can store links and redirect people.',
      learned: 'One web server and one database are plenty at the start. Add parts when the numbers ask for them.',
      load: { redirects: 200, creates: 5, count: false },
    },
    {
      title: 'Go viral', facts: ['10,000 redirects a second', '50 new links a second', '90% of redirects are for a few popular links'], budget: 1600,
      task: 'The links are everywhere now. Handle 50 times more redirects, each within 150 ms.',
      learned: 'Links almost never change and a few of them get most of the traffic, which is ideal for a cache.',
      load: { redirects: 10_000, creates: 50, count: false },
    },
    {
      title: 'Count every click', facts: ['10,000 redirects a second', 'Each click must be counted', 'A worker sums up 2,500 clicks a second'], budget: 2100,
      task: 'Customers want statistics. Count all clicks without slowing down the redirects.',
      learned: 'Browsers remember a permanent redirect and skip you the next time, so only a temporary one lets you count. Workers add up clicks and save totals, not single clicks.',
      load: { redirects: 10_000, creates: 50, count: true },
    },
    {
      title: 'Survive a bad night', facts: ['10,000 redirects a second', '50 new links a second', 'Each click must be counted', 'A web server and the database leader fail at the same moment'], budget: 2500, drill: ['server', 'db'],
      task: 'Keep everything running when a web server and the database leader crash.',
      learned: 'One spare server and one follower are enough. Being prepared cost less than a fifth more.',
      load: { redirects: 10_000, creates: 50, count: true },
    },
  ],
  run(b, load, choice) {
    // Browsers that remember a permanent redirect do not come back.
    const redirects = load.redirects * (choice === '301' ? 0.7 : 1)
    const go = b.flow('Redirects', 150)
    if (b.enter(go, 'server', redirects)) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(go, 'cache', redirects)
      b.data(go, 'server', { reads: redirects * (cached ? 0.1 : 1), ms: cached ? 1 : 10 })
      if (load.count) {
        if (b.link('server', 'queue') || b.link('server', 'worker')) {
          const job = b.job(go, 'server', { name: 'Click counting', workers: redirects / 2500, waitMs: 100, missing: 'Nobody takes the clicks out of the queue.' })
          if (job) b.data(job, 'worker', { writes: redirects / 1000 })
        } else b.data(go, 'server', { writes: redirects })
      }
    }
    const create = b.flow('New links', 300)
    if (b.enter(create, 'server', load.creates)) b.data(create, 'server', { writes: load.creates })
    if (load.count) b.need('Every click is seen', choice === '302', choice === '302' ? 'Each click comes to you first.' : 'Browsers remember the permanent redirect. About 30% of the clicks never reach you.')
  },
}

interface ChatLoad { online: number; messages: number; history: number; offline: number }
export const chat: Study<ChatLoad> = {
  id: 'chat-app',
  palette: ['balancer', 'socket', 'server', 'bus', 'db', 'queue', 'worker', 'cache'],
  choice: { label: 'Split messages by', options: [{ value: 'date', label: 'Date' }, { value: 'conversation', label: 'Conversation' }] },
  stages: [
    {
      title: 'Say hello', facts: ['40,000 people online', '300 messages a second'], budget: 500,
      task: 'Deliver messages within 250 ms and store them.',
      learned: 'A web server answers only when asked. For messages that arrive by themselves, each phone needs a connection that stays open.',
      load: { online: 40_000, messages: 300, history: 100, offline: 0 },
    },
    {
      title: 'Ten times the people', facts: ['400,000 people online', '4,000 messages a second', '1,000 old conversations opened a second'], budget: 2700,
      task: 'Two friends are now often on different chat servers, and one database cannot take all the writes.',
      learned: 'The bus carries messages between chat servers. Splitting by conversation spreads the writes and keeps each chat in one place.',
      load: { online: 400_000, messages: 4000, history: 1000, offline: 0 },
    },
    {
      title: 'Reach sleeping phones', facts: ['400,000 people online', '4,000 messages a second', '2,000 push notifications a second', 'A worker sends 250 a second'], budget: 3500,
      task: 'People who are offline should get a notification, without anyone waiting for it.',
      learned: 'Notifications go through services of phone makers, which can be slow. A queue keeps that away from the chat.',
      load: { online: 400_000, messages: 4000, history: 1000, offline: 2000 },
    },
    {
      title: 'Lose a server', facts: ['400,000 people online', '4,000 messages a second', 'A chat server and a database leader fail at the same moment'], budget: 5200, drill: ['socket', 'db'],
      task: 'Keep the messages flowing when a chat server and a database leader crash.',
      learned: 'The phones of a lost server connect again to the others, which need room for them. Every shard needs its own follower.',
      load: { online: 400_000, messages: 4000, history: 1000, offline: 2000 },
    },
  ],
  run(b, load, choice) {
    const send = b.flow('Messages', 250)
    if (!b.design.parts.socket && (b.link('users', 'server') || b.link('balancer', 'server'))) {
      b.fail(send, 'Web servers only answer when they are asked. New messages need a connection that stays open.')
    } else if (b.enter(send, 'socket', load.online)) {
      if ((b.design.parts.socket?.count ?? 0) > 1) {
        if (b.link('socket', 'bus')) b.use(send, 'bus', load.messages)
        else b.fail(send, 'People on different chat servers cannot reach each other.')
      }
      b.data(send, 'socket', choice === 'date' ? { hot: load.messages } : { writes: load.messages })
      if (load.offline) b.job(send, 'socket', { name: 'Push notifications', workers: load.offline / 250, waitMs: 2000, missing: 'Nobody sends the notifications.' })
    }
    const old = b.flow('Old conversations', 300)
    const via = b.link('server', 'db') && (b.link('users', 'server') || b.link('balancer', 'server')) ? 'server' : 'socket'
    if (b.enter(old, via, via === 'server' ? load.history : 0)) b.data(old, via, { reads: load.history })
  },
}

interface FeedLoad { opens: number; posts: number; images: number; star: boolean }
const FRIENDS = 300
export const feed: Study<FeedLoad> = {
  id: 'news-feed',
  palette: ['cdn', 'balancer', 'server', 'cache', 'db', 'storage', 'queue', 'worker', 'socket'],
  choice: { label: 'Build each feed', options: [{ value: 'pull', label: 'When it is opened' }, { value: 'push', label: 'When someone posts' }, { value: 'mixed', label: 'On post, except for stars' }] },
  stages: [
    {
      title: 'A small circle', facts: ['50 feeds opened a second', '2 posts a second', 'Collecting a feed takes 20 database reads'], budget: 500,
      task: 'Show each person the latest posts of the people they follow, within 400 ms.',
      learned: 'Collecting the posts when somebody opens the feed is simple, and fine while there are few readers.',
      load: { opens: 50, posts: 2, images: 0, star: false },
    },
    {
      title: 'Add pictures', facts: ['50 feeds opened a second', '4,000 images a second', 'Users on all continents'], budget: 800,
      task: 'Every post now has images. Each one should arrive within 60 ms.',
      learned: 'Images are large and the same for everyone. They belong in file storage, with a CDN in front.',
      load: { opens: 50, posts: 2, images: 4000, star: false },
    },
    {
      title: 'Everyone scrolls', facts: ['5,000 feeds opened a second', `50 posts a second, ${FRIENDS} followers each`, '40,000 images a second', 'A worker fills 10,000 feeds a second'], budget: 1900,
      task: 'Collecting each feed from the database no longer works. Prepare the feeds in advance.',
      learned: 'Feeds are read far more often than anyone posts. Doing the work once for each post is cheaper than for each reader.',
      load: { opens: 5000, posts: 50, images: 40_000, star: false },
    },
    {
      title: 'A star joins', facts: ['5,000 feeds opened a second', '50 posts a second', '40,000 images a second', 'A singer with 20 million followers posts', 'Followers should see it within a minute', 'A web server and the database leader fail'], budget: 2300, drill: ['server', 'db'],
      task: 'Deal with an account that has 20 million followers, and survive two crashes.',
      learned: 'Writing one post into 20 million feeds is too much work. Posts of the few biggest accounts are added when a feed is opened.',
      load: { opens: 5000, posts: 50, images: 40_000, star: true },
    },
  ],
  run(b, load, choice) {
    const open = b.flow('Opening the feed', 400)
    if (b.enter(open, 'server', load.opens)) {
      if (choice === 'pull') b.data(open, 'server', { reads: load.opens * 20, ms: 60 })
      else if (b.link('server', 'cache')) b.use(open, 'cache', load.opens, choice === 'mixed' ? 6 : 2)
      else b.fail(open, 'Prepared feeds need a cache that the web servers can read.')
    }
    const post = b.flow('Posting', 500)
    if (b.enter(post, 'server', load.posts)) {
      b.data(post, 'server', { writes: load.posts })
      if (choice !== 'pull') {
        const star = load.star && choice === 'push' ? 20_000_000 / 60 : 0
        const job = b.job(post, 'server', { name: 'Filling the feeds', workers: (load.posts * FRIENDS + star) / 10_000, waitMs: 3000, missing: 'Nobody writes new posts into the feeds.' })
        if (job) {
          if (b.link('worker', 'cache')) b.use(job, 'cache', load.posts * FRIENDS)
          else b.fail(job, 'The workers are not connected to the cache that holds the feeds.')
        }
      }
    }
    if (load.images) b.files(b.flow('Images', 60), load.images, 0.95)
  },
}

interface VideoLoad { watch: number; pages: number; uploads: number; convert: boolean; maxMs: number; trains: boolean }
export const video: Study<VideoLoad> = {
  id: 'video-streaming',
  palette: ['cdn', 'balancer', 'server', 'cache', 'db', 'storage', 'queue', 'worker', 'bus'],
  choice: { label: 'Offer each video in', options: [{ value: 'one', label: 'One quality' }, { value: 'adaptive', label: 'Several qualities' }] },
  stages: [
    {
      title: 'First videos', facts: ['500 pieces of video watched a second', '50 pages opened a second', 'A new video every 5 seconds'], budget: 500,
      task: 'Let people upload and watch videos. A piece holds a few seconds of video.',
      learned: 'The database holds titles and names. The videos themselves are files and belong in file storage.',
      load: { watch: 500, pages: 50, uploads: 0.2, convert: false, maxMs: 300, trains: false },
    },
    {
      title: 'Any camera', facts: ['500 pieces of video watched a second', 'A new video every 5 seconds', 'Converting a video keeps a worker busy for 30 seconds', 'An upload should be confirmed within 2 seconds'], budget: 1250,
      task: 'Convert every upload into a format that all devices can play, without making people wait.',
      learned: 'The upload is confirmed as soon as the file is safe. Converting it happens later, by as many workers as it takes.',
      load: { watch: 500, pages: 50, uploads: 0.2, convert: true, maxMs: 300, trains: false },
    },
    {
      title: 'The whole world', facts: ['100,000 pieces of video watched a second', '2,000 pages opened a second', 'Each piece within 60 ms'], budget: 1750,
      task: 'Your videos are watched on all continents. Stop them from pausing.',
      learned: 'The CDN delivers 97 of 100 pieces from nearby. Without it, the storage would need twenty times its capacity.',
      load: { watch: 100_000, pages: 2000, uploads: 0.2, convert: true, maxMs: 60, trains: false },
    },
    {
      title: 'Watch on a train', facts: ['100,000 pieces of video watched a second', 'A new video every 5 seconds', 'A quarter of the viewers have a slow connection', 'Converting to all qualities takes three times as long', 'A web server and the database leader fail'], budget: 3400, drill: ['server', 'db'],
      task: 'Videos should also play on slow connections, and survive two crashes.',
      learned: 'With several qualities, the player picks one that fits the connection for each piece. You pay for it with more converting and storage.',
      load: { watch: 100_000, pages: 2000, uploads: 0.2, convert: true, maxMs: 60, trains: true },
    },
  ],
  run(b, load, choice) {
    b.files(b.flow('Watching', load.maxMs), load.watch, 0.97)
    const page = b.flow('Video pages', 300)
    if (b.enter(page, 'server', load.pages)) {
      const cached = b.link('server', 'cache')
      if (cached) b.use(page, 'cache', load.pages)
      b.data(page, 'server', { reads: load.pages * (cached ? 0.1 : 1), ms: cached ? 1 : 10 })
    }
    const upload = b.flow('Uploads', 2000)
    if (b.enter(upload, 'server', load.uploads)) {
      b.data(upload, 'server', { writes: load.uploads })
      if (b.link('server', 'storage')) b.use(upload, 'storage', load.uploads, 500)
      else b.fail(upload, 'The web servers have nowhere to put the uploaded files. Connect them to the file storage.')
      if (load.convert) {
        const seconds = choice === 'adaptive' ? 90 : 30
        const job = b.job(upload, 'server', { name: 'Converting', workers: load.uploads * seconds, waitMs: seconds * 1000, missing: 'Nobody converts the uploaded videos.' })
        if (job && !b.link('worker', 'storage')) b.fail(job, 'The workers cannot reach the videos. Connect them to the file storage.')
      }
    }
    if (load.trains) b.need('Plays on slow connections', choice === 'adaptive', choice === 'adaptive' ? 'The player switches to a smaller version.' : 'A quarter of the viewers wait for the only version to load.')
  },
}

export const shortenerMissions = missionsOf(shortener)
export const chatMissions = missionsOf(chat)
export const feedMissions = missionsOf(feed)
export const videoMissions = missionsOf(video)
