import { Columns, Terms } from './parts'

export function FailureLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Something is always broken</h2>
          <p>With hundreds of machines, some disk, cable or program is failing at any moment. The goal is not to prevent every failure, but to stop a small one from becoming a big one.</p>
          <p>Slow is often worse than dead. A dead service refuses at once. A hanging one keeps your requests waiting until every place in your own service is taken. Then you hang too, and so does whoever calls you. This is a <strong>cascading failure</strong>.</p>
        </section>
        <section>
          <h2>Always set a timeout</h2>
          <p>Decide how long an answer is worth waiting for. Look at how long calls normally take and stay somewhat above the slow ones. If 99% finish within 200 ms, half a second is reasonable and 30 seconds is not.</p>
          <p>A timeout does not tell you whether the work was done. The request may have been lost, or only the reply.</p>
        </section>
      </Columns>
      <h2>The toolbox</h2>
      <Terms items={[
        ['Retry', 'Try again after errors that may pass quickly. Limit the number, and never retry a mistake in the request itself.'],
        ['Backoff and jitter', 'Wait longer after each attempt, plus a random bit, so that clients do not all return together.'],
        ['Circuit breaker', 'After many failures, stop calling for a while. Then let a single call test whether it works again.'],
        ['Fallback', 'Show something simpler: older data, popular items, or the page without that part.'],
      ]} />
      <Columns>
        <section>
          <h2>Retries can hurt</h2>
          <p>A service that is struggling gets even more calls when everybody tries again. If three layers each make three attempts, one click becomes 27 calls at the bottom. Retry in one layer only.</p>
          <p>Repeating a payment is dangerous, because the first attempt may have worked. Send an <strong>idempotency key</strong>, a unique ID for the purchase. The payment service then recognises the repetition and returns the first result.</p>
        </section>
        <section>
          <h2>Contain it</h2>
          <p>Give each dependency its own small share of connections, so that a hanging one cannot use them all. Ships are built the same way, with separate compartments, which is why this is called a <strong>bulkhead</strong>.</p>
          <p>When you are overloaded, refuse some requests quickly rather than answer all of them too late.</p>
          <p>Practise as well. Some teams switch off servers on purpose, during working hours, to see whether all of this really works.</p>
        </section>
      </Columns>
    </>
  )
}
