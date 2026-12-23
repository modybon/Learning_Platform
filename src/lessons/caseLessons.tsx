import { Columns, Solution, Terms } from './parts'

export function ShortenerLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Start with questions</h2>
          <p>A URL shortener turns a long address into a short one, such as <code>sho.rt/x7Kp2q</code>, and sends visitors on to the original.</p>
          <p>Before drawing anything, ask what is needed. How many links are created, and how often are they opened? Do they expire? Does anyone want statistics? The answers decide the design.</p>
        </section>
        <section>
          <h2>Do the numbers</h2>
          <p>Say 100 million new links a month. A month has about 2.6 million seconds, so that is roughly 40 a second. If each link is opened 100 times, you get 4,000 redirects a second.</p>
          <p>At 500 bytes for each link, a year needs 600 GB. That is not much. The difficulty is reading, not storing.</p>
        </section>
      </Columns>
      <h2>Creating the short code</h2>
      <Terms items={[
        ['How long?', 'Letters and digits give 62 characters. Six of them make 57 billion codes, and seven make 3.5 trillion.'],
        ['Random', 'Pick a random code and check whether it is taken. Simple, and nobody can guess the next one.'],
        ['Counter', 'Number the links and write the number in base 62. Never a duplicate, but easy to guess.'],
        ['Hash', 'Shorten a hash of the address. The same address gives the same code, but two addresses can collide.'],
      ]} />
      <Columns>
        <section>
          <h2>Redirecting fast</h2>
          <p>A redirect looks up one key. Links hardly ever change, and a few popular ones get most of the visits. There is hardly a better case for a cache.</p>
          <p>If the data ever outgrows one database, it is easy to shard by the code, because every lookup knows it.</p>
        </section>
        <section>
          <h2>301 or 302</h2>
          <p>With <strong>301</strong>, a permanent redirect, browsers remember the target and skip you next time. That saves traffic. With <strong>302</strong>, every click comes to you first.</p>
          <p>If you sell statistics or want to change targets later, you need 302. It is a small number with large consequences, and typical of the choices you should explain in a design.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['Make it work', 'Users to one web server, web server to one database.'],
        ['Go viral', 'Add a load balancer, 10 web servers and a cache next to the database. Connect the users to the load balancer instead of the servers.'],
        ['Count every click', 'Switch to 302. The web servers leave clicks in a queue, and 4 workers write totals to the database.'],
        ['Survive a bad night', 'An 11th web server and one follower for the database.'],
      ]} />
    </>
  )
}

export function ChatLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>What is different here</h2>
          <p>On most websites, the browser asks and the server answers. In a chat, the server has something to say without being asked.</p>
          <p>The browser could ask every second whether there is news. With 400,000 people that is 400,000 requests a second, nearly all of them for nothing. A <strong>WebSocket</strong> stays open instead, and either side can send at any time.</p>
        </section>
        <section>
          <h2>Servers that remember</h2>
          <p>A chat server holds the open connections of its users, so it is no longer interchangeable with the others. The number of servers depends on how many people are online, even if nobody writes.</p>
          <p>If Ana is on server 2 and Ben on server 7, her message has to get from one to the other. A <strong>message bus</strong> does that: each server subscribes to the conversations of its own users.</p>
        </section>
      </Columns>
      <h2>The life of a message</h2>
      <Terms items={[
        ['Sent', 'Ana’s phone gives the message an ID of its own, so that sending it twice does no harm.'],
        ['Stored', 'The server saves it before confirming. Only then does Ana see the first tick.'],
        ['Delivered', 'If Ben is online, it goes over his connection. If not, he gets a push notification.'],
        ['Caught up', 'When Ben returns, his phone asks for everything after the last message it knows.'],
      ]} />
      <Columns>
        <section>
          <h2>Storing messages</h2>
          <p>There are many small writes, and people nearly always read the newest messages of one conversation. So split by <strong>conversation</strong> and sort by time within it. One shard then answers the whole request.</p>
          <p>Splitting by date sounds tidy, but everybody writes today. One shard would do all the work.</p>
        </section>
        <section>
          <h2>Order and groups</h2>
          <p>Clocks of phones differ, so do not sort by them. Let the server number the messages within each conversation. An order across all conversations is not needed.</p>
          <p>For a group of 50, a message is passed on to 50 people. For a channel with 100,000, that becomes a <strong>fan-out</strong> problem, as in the news feed.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['Say hello', 'Users to one chat server, chat server to one database.'],
        ['Ten times the people', 'A load balancer, 8 chat servers, a message bus and 5 shards. Split messages by conversation.'],
        ['Reach sleeping phones', 'Connect the chat servers to a queue and the queue to 8 workers.'],
        ['Lose a server', 'A ninth chat server and one follower for each shard.'],
      ]} />
    </>
  )
}

export function FeedLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>One question, two answers</h2>
          <p>A feed shows the newest posts of everyone you follow. You can put it together at two moments.</p>
          <p><strong>When it is opened</strong>, called pull or fan-out on read: look up everyone the person follows, fetch their posts and sort them. Posting is cheap, and opening is expensive.</p>
          <p><strong>When someone posts</strong>, called push or fan-out on write: write the post into the prepared feed of each follower. Opening is one quick read, and posting is expensive.</p>
        </section>
        <section>
          <h2>Do the numbers</h2>
          <p>With 5,000 feeds opened a second and 20 lookups for each, pull means 100,000 reads a second.</p>
          <p>With 50 posts a second and 300 followers each, push means 15,000 small writes a second, done in the background. Since people read far more than they write, push usually wins.</p>
          <p>Then a singer with 20 million followers posts something. At 10,000 feeds a second, one worker would need 33 minutes for that single post.</p>
        </section>
      </Columns>
      <h2>The mixed way</h2>
      <p>Most large networks combine both. Normal posts are pushed. Posts of the few biggest accounts are not. When you open your feed, the prepared list is merged with the latest posts of the stars you follow, and those are easy to cache because millions of people need the same ones.</p>
      <Terms items={[
        ['Store IDs only', 'The prepared feed holds post IDs. Texts and like counts are fetched on display, so an edit shows everywhere.'],
        ['Keep it short', 'Nobody scrolls through 10,000 posts. Keep a few hundred IDs for each person.'],
        ['Skip sleepers', 'Do not prepare feeds for people who have been away for months. Build theirs when they come back.'],
        ['Late is fine', 'If a post shows up five seconds later for some, nobody minds. Eventual consistency is enough.'],
      ]} />
      <Columns>
        <section>
          <h2>Pictures go elsewhere</h2>
          <p>The database holds the text of a post and the address of its image. The image itself is in file storage and reaches people through a CDN. The web servers never touch it.</p>
        </section>
        <section>
          <h2>Pages of a feed</h2>
          <p>“Give me posts 21 to 40” breaks when new posts arrive at the top: people see the same post twice. Ask for “20 posts older than this one” instead. That is called a <strong>cursor</strong>.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['A small circle', 'Users to one web server, web server to one database. Build feeds when they are opened.'],
        ['Add pictures', 'Users to a CDN, and the CDN to file storage.'],
        ['Everyone scrolls', 'Build feeds when someone posts. Add a load balancer, 6 web servers, a cache for the feeds, and a queue with 2 workers that write to the cache.'],
        ['A star joins', 'Choose “On post, except for stars”. Add one web server and one database follower.'],
      ]} />
    </>
  )
}

export function VideoLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Two systems in one</h2>
          <p>A video service has two sides that hardly touch. <strong>Uploading</strong> is rare and slow, and takes a lot of computing. <strong>Watching</strong> happens all the time and is about moving huge amounts of data.</p>
          <p>Titles, names and view counts are a third part: small, ordinary data in a database.</p>
        </section>
        <section>
          <h2>Do the numbers</h2>
          <p>A video at 5 megabits per second for a million viewers at once is 5 terabits per second. No single data centre wants to send that across oceans.</p>
          <p>A few videos get most of the views. A CDN keeps those close to the viewers, and the original storage is asked only for the rare ones.</p>
        </section>
      </Columns>
      <h2>From upload to playback</h2>
      <Terms items={[
        ['Upload', 'The file goes into storage in pieces, so that a lost connection does not mean starting again.'],
        ['Convert', 'Workers take the job from a queue and create versions in several sizes. This is called transcoding.'],
        ['Cut', 'Each version is cut into pieces of a few seconds, and a playlist says where they are.'],
        ['Play', 'The player loads piece after piece, a little ahead of what you are watching.'],
      ]} />
      <Columns>
        <section>
          <h2>Adapting to the connection</h2>
          <p>Because every piece exists in several qualities, the player can choose again every few seconds. In a tunnel it takes the small one, and afterwards it goes back to the large one. The picture gets blurry for a moment, but it does not stop.</p>
          <p>This is <strong>adaptive streaming</strong>. The price is more computing for each upload and more storage.</p>
        </section>
        <section>
          <h2>Converting faster</h2>
          <p>A two-hour film can be cut first, and hundreds of workers each convert one piece. If a worker crashes, only its piece is done again.</p>
          <p>The pieces never change once they exist. A CDN can keep them for as long as it likes, with no need to think about outdated copies.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['First videos', 'Users to a web server, and the web server to a database and to file storage.'],
        ['Any camera', 'Web server to a queue, queue to 6 workers, and workers to the file storage.'],
        ['The whole world', 'Users to a CDN, CDN to the file storage. Add a load balancer and a second web server.'],
        ['Watch on a train', 'Offer several qualities, with 18 workers. Add a third web server and one database follower.'],
      ]} />
    </>
  )
}
