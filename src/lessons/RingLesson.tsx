import { Columns, Terms } from './parts'

export function RingLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>The trouble with modulo</h2>
          <p>To spread keys over servers, you can hash the key, divide by the number of servers and use the remainder. It is quick, and everyone can work it out without asking.</p>
          <p>It breaks when the number of servers changes. Going from 4 to 5, about 80% of the keys get a new home. For a cache, that means most of it is suddenly useless and the database gets the traffic.</p>
        </section>
        <section>
          <h2>The ring</h2>
          <p><strong>Consistent hashing</strong> places both the servers and the keys on a circle, using a hash. A key belongs to the first server you meet going clockwise.</p>
          <p>A new server lands somewhere on the circle and takes over only the stretch that leads up to it. With 4 servers becoming 5, about a fifth of the keys move, and all of them go to the new server. No scheme can move fewer and still be even.</p>
        </section>
      </Columns>
      <h2>Virtual nodes</h2>
      <p>With one point for each server, the stretches differ a lot in length. The solution is to give each server many points, called <strong>virtual nodes</strong>.</p>
      <Terms items={[
        ['Even load', 'Long and short stretches average out. With 100 or more points, the differences become small.'],
        ['Gentle failures', 'The keys of a lost server are spread over all the others, not dumped on one neighbour.'],
        ['Different sizes', 'A machine that is twice as strong can get twice as many points.'],
        ['The price', 'A longer list to store and search. For a few thousand points, that is nothing.'],
      ]} />
      <Columns>
        <section>
          <h2>Where it is used</h2>
          <p>In distributed caches, in databases such as Cassandra and DynamoDB, and in load balancers that want to send the same user to the same server.</p>
          <p>For stored data, the next few servers along the ring often keep the extra copies. If one fails, its neighbour already has the data.</p>
        </section>
        <section>
          <h2>What it does not solve</h2>
          <p>One very popular key still lives on one server. Neither a ring nor virtual nodes can split it.</p>
          <p>Neighbouring values are scattered, so reading a range, such as all users from A to C, means asking everyone. Data on disk also still has to be copied when it moves. There is just much less of it.</p>
        </section>
      </Columns>
    </>
  )
}
