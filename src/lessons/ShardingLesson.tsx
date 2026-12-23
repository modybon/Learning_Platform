import { Columns, Terms } from './parts'

export function ShardingLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Different data on each machine</h2>
          <p>Replication copies everything everywhere, so each machine still has to store all the data and carry out all the writes. When that is too much for one machine, you split the data.</p>
          <p>Each part is a <strong>shard</strong>. With four shards, each holds about a quarter of the rows and takes about a quarter of the writes. In practice every shard is also replicated.</p>
        </section>
        <section>
          <h2>The shard key decides everything</h2>
          <p>The <strong>shard key</strong> is the column that determines where a row lives. A good one spreads both data and traffic evenly, and appears in your most common queries.</p>
          <p>It is hard to change later, because almost every row would have to move. Take your time with it.</p>
        </section>
      </Columns>
      <h2>Ways to split</h2>
      <Terms items={[
        ['By range', 'January to March here, April to June there. Good for reading ranges, but the newest shard can get all the traffic.'],
        ['By hash', 'A hash of the key picks the shard. Spreads the load evenly, but neighbouring values end up far apart.'],
        ['By directory', 'A table lists where everything is. Flexible, but each lookup depends on it.'],
        ['By region', 'Users are stored near where they live. Fast for them and useful for privacy laws, but regions differ in size.'],
      ]} />
      <Columns>
        <section>
          <h2>What gets harder</h2>
          <p>A query without the shard key has to ask every shard and wait for the slowest one. Joins and transactions across shards are slow or not supported. Even “every email must be unique” becomes a problem, because no shard sees all the emails.</p>
          <p>Keep data together that is used together. If a customer’s orders have the customer’s ID as their shard key, they all sit on one shard.</p>
        </section>
        <section>
          <h2>Hot keys and growing</h2>
          <p>A hash spreads keys, not the traffic of a single key. One celebrity’s posts still live on one shard. Caching them or splitting that one key helps.</p>
          <p>If the shard is the hash divided by the number of shards, with the remainder as the answer, then adding a shard moves most of the data. Consistent hashing solves this, and has its own lesson later on.</p>
          <p>Sharding makes a system much more complex. Try indexes, caching, read replicas and a bigger machine first.</p>
        </section>
      </Columns>
    </>
  )
}
