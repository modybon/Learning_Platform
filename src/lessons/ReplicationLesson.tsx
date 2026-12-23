import { Columns, Terms } from './parts'

export function ReplicationLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>The same data on several machines</h2>
          <p>With one database server, a broken disk stops everything. <strong>Replication</strong> keeps complete copies on other machines.</p>
          <p>In the most common setup, one server is the <strong>leader</strong> and accepts all writes. It sends each change to its <strong>followers</strong>, which can answer reads.</p>
        </section>
        <section>
          <h2>What it helps with</h2>
          <p>A follower can take over when the leader fails, reads can be shared between machines, and a copy can sit close to faraway users.</p>
          <p>It does not help with too many writes, because every copy has to carry out all of them. It is not a backup either. If someone deletes a table, the followers delete it too.</p>
        </section>
      </Columns>
      <h2>When is a write saved?</h2>
      <Terms items={[
        ['Asynchronous', 'The leader answers at once and copies later. Fast, but a crash can lose confirmed writes.'],
        ['Synchronous', 'The leader waits for all followers. Nothing is lost, but one slow or broken follower holds up every write.'],
        ['Semi-synchronous', 'The leader waits for one follower. A common middle way.'],
        ['Majority', 'More than half of the copies must confirm. With five copies, any two can fail.'],
      ]} />
      <Columns>
        <section>
          <h2>Replication lag</h2>
          <p>Followers are usually a few milliseconds behind, and sometimes many seconds. A user who saves a new profile picture and then reads from a follower may see the old one.</p>
          <p>The usual answer is <strong>read your own writes</strong>: for a short time after a change, send that user’s reads to the leader. Other people will not notice a small delay.</p>
        </section>
        <section>
          <h2>Failover</h2>
          <p>When the leader stops answering, a follower is promoted. This is harder than it sounds. A leader that is only slow looks the same as one that is dead.</p>
          <p>If the old leader comes back and still accepts writes, there are two leaders, and the data splits in two. This is known as <strong>split brain</strong>. Requiring a majority prevents it, since only one side can have more than half.</p>
        </section>
      </Columns>
    </>
  )
}
