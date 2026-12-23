import { Columns, Terms } from './parts'

export function CapLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>When copies cannot talk</h2>
          <p>Two data centers hold copies of the same data. The cable between them breaks, but both keep running and users keep sending requests. This is a <strong>network partition</strong>.</p>
          <p>Each side now has to choose. It can answer with what it knows, which may be outdated. Or it can refuse, because it cannot be sure.</p>
        </section>
        <section>
          <h2>The theorem</h2>
          <p>The <strong>CAP theorem</strong> says that during a partition, a system cannot be both consistent and available.</p>
          <p>You may have heard “choose two of three”. That is misleading. Networks do fail, so partitions are not something you can choose to avoid. The real question is what you give up while one lasts.</p>
        </section>
      </Columns>
      <h2>The three letters</h2>
      <Terms items={[
        ['Consistency', 'Every read returns the latest write, as if there were only one copy.'],
        ['Availability', 'Every server that is running gives a real answer, not an error.'],
        ['Partition tolerance', 'The system keeps going when messages between its parts are lost.'],
        ['Eventual consistency', 'Copies may differ for a while, and agree again once messages get through.'],
      ]} />
      <Columns>
        <section>
          <h2>Choosing a side</h2>
          <p><strong>Consistency first (CP).</strong> Usually the side with a majority carries on and the other returns errors. For money, bookings and anything where a wrong answer costs more than no answer.</p>
          <p><strong>Availability first (AP).</strong> Everyone gets an answer, and differences are resolved later. For likes, carts and feeds.</p>
          <p>You do not have to decide once for everything. A shop can always accept items into the cart and still be strict at the checkout.</p>
        </section>
        <section>
          <h2>After the partition</h2>
          <p>If both sides accepted writes, they have to be merged. Keeping the latest write is simple, but silently drops the other. Combining both carts loses nothing, though a deleted item may come back. Sometimes a person has to decide.</p>
          <p>There is a trade-off on normal days as well. Waiting for faraway copies gives fresher data and slower replies. Partitions are rare, but you pay this price on each request.</p>
        </section>
      </Columns>
    </>
  )
}
