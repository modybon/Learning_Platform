import { Columns, Terms } from './parts'

export function CachingLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Remember instead of repeating</h2>
          <p>Reading from a database takes work: finding rows, joining tables, sending the result. If thousands of people want the same answer, doing that work each time is a waste.</p>
          <p>A <strong>cache</strong> keeps the answer in fast memory. A request that finds its answer there is a <strong>hit</strong>. One that does not is a <strong>miss</strong>, and goes to the database.</p>
        </section>
        <section>
          <h2>Look at the misses</h2>
          <p>The <strong>hit rate</strong> is the share of requests that are hits. For the database, only the rest matters. Going from 98% to 96% sounds harmless, but it doubles the misses, and with them the load.</p>
          <p>Caches work so well because demand is uneven. In most systems a small part of the data gets most of the requests.</p>
        </section>
      </Columns>
      <h2>How data gets in and out</h2>
      <Terms items={[
        ['Cache-aside', 'The application checks the cache first. After a miss it reads the database and stores the result. This is the most common pattern.'],
        ['Write-through', 'Each write goes to the cache and the database before it is confirmed. Safe, but writes are slower.'],
        ['Write-back', 'A write is confirmed once the cache has it, and saved to the database later. Fast, but a crash can lose it.'],
        ['Eviction', 'A full cache must drop something. LRU drops the item that has gone unused for the longest time.'],
      ]} />
      <Columns>
        <section>
          <h2>Keeping copies correct</h2>
          <p>A copy can become outdated, or <strong>stale</strong>. A <strong>TTL</strong> limits for how long. Deleting the copy when the data changes, called <strong>invalidation</strong>, is quicker but must happen everywhere the data is changed.</p>
          <p>Delete the copy rather than overwrite it. If two updates overlap, overwriting can leave the older value behind. Many teams use both: invalidation for speed and a TTL as a safety net.</p>
          <p>Before you cache something, ask what happens if it is a few minutes old. For a bank balance at the moment of a withdrawal, the answer is no cache.</p>
        </section>
        <section>
          <h2>When caches cause trouble</h2>
          <p><strong>Stampede.</strong> A popular item expires and a thousand requests fetch it at once. Let one request refresh it while the others wait or use the old copy.</p>
          <p><strong>Expiring together.</strong> Items stored at the same time with the same TTL also leave at the same time. Add a little randomness to each TTL.</p>
          <p><strong>Cold start.</strong> A cache that restarts is empty, and the database suddenly gets every request. Fill it with popular items first, or let traffic in slowly.</p>
        </section>
      </Columns>
    </>
  )
}
