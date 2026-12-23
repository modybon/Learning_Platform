import { Columns, Terms } from './parts'

export function QueueLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Do it soon instead of now</h2>
          <p>When a customer places an order, some work has to happen right away. Other work, such as the confirmation email, can wait a moment.</p>
          <p>A <strong>message queue</strong> stores that work. One program, the <strong>producer</strong>, leaves a message and moves on. Another, the <strong>worker</strong> or consumer, picks it up when it has time.</p>
        </section>
        <section>
          <h2>What you gain</h2>
          <p>A short rush no longer overloads anything, because the extra work waits its turn. The worker can be offline for a while without anyone noticing. You can also add workers without touching the producer.</p>
          <p>A queue does not create capacity. If work arrives faster than it is done all day long, the queue grows until something breaks.</p>
        </section>
      </Columns>
      <h2>Words to know</h2>
      <Terms items={[
        ['Acknowledge', 'The worker confirms that a message is done. Only then does the queue delete it.'],
        ['At least once', 'The usual promise. No message is lost, but some may be delivered twice.'],
        ['Idempotent', 'Doing it twice has the same effect as doing it once.'],
        ['Dead letter queue', 'Where a message goes after failing several times, so that it stops blocking others.'],
      ]} />
      <Columns>
        <section>
          <h2>Why messages arrive twice</h2>
          <p>A worker finishes a job and crashes before it can confirm. The queue only sees that no confirmation came, so it hands the message to someone else.</p>
          <p>The other choice would be to delete messages before the work is done. Then a crash loses them. Most systems prefer duplicates and make the work <strong>idempotent</strong>, for example by remembering the IDs of finished orders.</p>
        </section>
        <section>
          <h2>Things to watch</h2>
          <p><strong>Order.</strong> With several workers, a later message can be finished first. If order matters, send all messages about one customer to the same worker.</p>
          <p><strong>Waiting time.</strong> The age of the oldest message tells you more than the length of the queue. A thousand messages may be one second of work or one day.</p>
          <p><strong>Several receivers.</strong> If email, stock and statistics all need to hear about an order, publish it once and let each of them have its own copy. This is called <strong>publish/subscribe</strong>.</p>
        </section>
      </Columns>
    </>
  )
}
