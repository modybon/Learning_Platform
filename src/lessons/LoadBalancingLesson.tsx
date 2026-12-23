const algorithms = [
  ['Round robin', 'Sends each request to the next server in line.', 'Servers are alike and requests cost about the same.'],
  ['Least connections', 'Picks the server with the fewest unfinished requests.', 'Request times vary, or some servers are slower.'],
  ['Weighted', 'Gives bigger servers a larger share.', 'You know the servers differ in size.'],
  ['IP hash', 'Uses the client address to pick a server.', 'The same client should keep reaching the same server.'],
]

export function LoadBalancingLesson() {
  return (
    <>
      <div className="grid gap-x-16 lg:grid-cols-2">
        <section>
          <h2>One server always has a limit</h2>
          <p>A server can only do so much work each second. Below that limit, responses are quick. Above it, requests wait in a queue, so everyone sees slower pages. When the queue is full or users stop waiting, requests fail.</p>
          <p>You can buy a bigger machine, which is <strong>vertical scaling</strong>. It is simple, but there is a largest machine you can buy, and it can still crash. Adding more machines is <strong>horizontal scaling</strong>, and it needs something to share out the work.</p>
        </section>
        <section>
          <h2>Health checks find dead servers</h2>
          <p>The balancer regularly asks each server whether it is well, often by requesting a page such as <code>/health</code>. After a few failures it stops sending traffic there. When the checks pass again, the server rejoins.</p>
          <p>Detection takes time, which is why errors spike for a moment after a crash. Checking more often finds problems sooner, but one brief hiccup could then remove a healthy server.</p>
        </section>
      </div>

      <h2>Choosing a server</h2>
      <p>The algorithm is the rule for picking who gets the next request. The first two are in the simulation above.</p>
      <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {algorithms.map(([name, how, when]) => (
          <div key={name} className="border-t-2 border-ink pt-3">
            <dt className="font-display text-lg font-semibold">{name}</dt>
            <dd className="mt-1">{how}</dd>
            <dd className="mt-2 text-muted"><strong>Use when:</strong> {when}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-x-16 lg:grid-cols-2">
        <section>
          <h2>Layer 4 or layer 7</h2>
          <p>A <strong>layer 4</strong> balancer looks only at addresses and ports. It is fast and works for any TCP or UDP traffic.</p>
          <p>A <strong>layer 7</strong> balancer reads the HTTP request, so it can send <code>/images</code> to one group of servers and <code>/api</code> to another. That flexibility costs some extra processing.</p>
        </section>
        <section>
          <h2>What to watch for</h2>
          <p><strong>The balancer can fail too.</strong> Run at least two, so a standby can take over. Managed cloud balancers usually do this for you.</p>
          <p><strong>Servers should not remember users.</strong> If a login lives in one server’s memory, the next request may land somewhere else. Keep sessions in a shared store instead.</p>
          <p><strong>The bottleneck can move.</strong> Ten web servers sharing one database may simply overload the database.</p>
        </section>
      </div>
    </>
  )
}
