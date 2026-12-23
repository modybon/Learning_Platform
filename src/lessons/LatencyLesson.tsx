import { Columns, Terms } from './parts'

export function LatencyLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Two different questions</h2>
          <p><strong>Latency</strong> asks how long one request takes. <strong>Throughput</strong> asks how many requests are finished each second.</p>
          <p>Think of a motorway. The speed limit sets how long your trip takes. The number of lanes sets how many cars arrive each hour. Extra lanes do not make an empty road any faster.</p>
        </section>
        <section>
          <h2>They affect each other under load</h2>
          <p>While there is spare capacity, the two are mostly independent. Close to the limit, requests start to queue, and waiting time is added to every one of them.</p>
          <p>This is why teams leave headroom. A system that runs at 100% has no room for a busy minute.</p>
        </section>
      </Columns>
      <h2>Rough numbers worth remembering</h2>
      <Terms items={[
        ['Read from memory', 'About 100 nanoseconds. Practically free.'],
        ['Read from an SSD', 'About 0.1 milliseconds. Around a thousand times slower than memory.'],
        ['Within a data center', 'About 0.5 milliseconds for a round trip.'],
        ['Across an ocean', 'Around 100 milliseconds for a round trip. The speed of light sets a floor.'],
      ]} />
      <Columns>
        <section>
          <h2>Averages hide problems</h2>
          <p>If 95 users wait 0.1 seconds and 5 wait 2 seconds, the average is about 0.2 seconds. Nobody had that experience.</p>
          <p><strong>Percentiles</strong> are clearer. A p99 of 2 seconds means that 99% of requests finished within 2 seconds. One page often needs dozens of requests, so many users will meet a slow one.</p>
        </section>
        <section>
          <h2>What to change</h2>
          <p><strong>To cut latency:</strong> move closer to users, make fewer trips, send less data, or keep ready answers in a cache.</p>
          <p><strong>To raise throughput:</strong> add workers or servers, make each request cheaper, or handle work in batches. Batches can add latency, because the first item has to wait for the others.</p>
          <p><strong>Measure first.</strong> Speeding up a small part barely changes the total.</p>
        </section>
      </Columns>
    </>
  )
}
