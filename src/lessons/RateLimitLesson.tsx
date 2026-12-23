import { Columns, Terms } from './parts'

export function RateLimitLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Why say no</h2>
          <p>A server treats all requests alike. If one client sends a hundred times more than the others, it gets a hundred times more attention, and everyone else waits.</p>
          <p>A <strong>rate limit</strong> caps how much each client may send. It protects against faulty scripts, password guessing and surprising bills, and it keeps things fair.</p>
        </section>
        <section>
          <h2>How to say no</h2>
          <p>The reply is <code>429 Too Many Requests</code>, ideally with a <code>Retry-After</code> header that tells the client how long to wait. Good clients respect it.</p>
          <p>Refuse early and cheaply. A limit that is checked after the expensive work protects nothing. The usual place is the load balancer or an <strong>API gateway</strong> in front of your services.</p>
        </section>
      </Columns>
      <h2>Ways to count</h2>
      <Terms items={[
        ['Token bucket', 'Tokens drip in at a steady rate, and each request takes one. A full bucket allows a short burst.'],
        ['Leaky bucket', 'Requests wait in line and leave at a steady rate. The output is smooth, but bursts have to wait.'],
        ['Fixed window', 'Count per minute and start again at zero. Simple, but twice the limit can slip through around the change.'],
        ['Sliding window', 'Looks at the last 60 seconds at any time. Fairer, and needs more memory or some estimation.'],
      ]} />
      <Columns>
        <section>
          <h2>Who is a client?</h2>
          <p>Use the account or API key if there is one. An IP address is a rough stand-in: a whole university may share one, and an attacker may have thousands.</p>
          <p>Limits often come in layers, such as 10 a second for each user, 1,000 for each company, and a stricter one for logging in.</p>
        </section>
        <section>
          <h2>Several servers, one limit</h2>
          <p>If four servers each count for themselves, a client can get four times the limit. A shared counter, often in Redis, fixes that at the cost of an extra call for every request.</p>
          <p>Decide what happens if the counter is unreachable. Letting requests through keeps the site up. Refusing them is safer for things like logins.</p>
        </section>
      </Columns>
    </>
  )
}
