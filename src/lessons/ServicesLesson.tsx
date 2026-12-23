import { Columns, Terms } from './parts'

export function ServicesLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>One program or many</h2>
          <p>In a <strong>monolith</strong>, the whole application is one program. The parts call each other directly, which is fast and simple, and one database transaction can cover everything.</p>
          <p>With <strong>microservices</strong>, each part is a program of its own, with its own data. They talk over the network.</p>
        </section>
        <section>
          <h2>What splitting is good for</h2>
          <p>Teams can release their part without waiting for others. Each part can be scaled on its own. A crash can stay contained, if the others are written to cope with it.</p>
          <p>The first reason is usually the strongest. Microservices solve problems of large organisations more than problems of computers.</p>
        </section>
      </Columns>
      <h2>What it costs</h2>
      <Terms items={[
        ['Network calls', 'They are slower than function calls, and they can fail or get no answer at all.'],
        ['No shared transaction', 'An order touches several databases, so “all or nothing” has to be built by hand.'],
        ['Harder to follow', 'One click may pass through ten services. You need tracing to see where the time went.'],
        ['More to run', 'Each service needs deployment, monitoring and someone who feels responsible for it.'],
      ]} />
      <Columns>
        <section>
          <h2>Keep them independent</h2>
          <p>Each service owns its data, and others ask for it through an API. If two services share a table, neither can change it alone.</p>
          <p>If five services always have to be released together, you have a <strong>distributed monolith</strong>: all the costs of splitting and none of the freedom.</p>
          <p>Calls in a chain add up. So do their failures: ten services that each work 99.9% of the time give you about 99% together. Ask in parallel, use queues where nobody waits for the answer, and have a plan for missing parts.</p>
        </section>
        <section>
          <h2>Sagas</h2>
          <p>Suppose the stock is reserved and the customer is charged, and then the delivery cannot be booked. No database can roll that back for you, since three services were involved.</p>
          <p>A <strong>saga</strong> gives each step an opposite: refund the money, release the stock. If a step fails, the earlier ones are undone in reverse order.</p>
          <p>For a small team, start with a monolith that has clear inner borders. You can split off a part later, once you know where the borders really are.</p>
        </section>
      </Columns>
    </>
  )
}
