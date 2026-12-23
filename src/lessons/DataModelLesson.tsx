import { Columns, Terms } from './parts'

export function DataModelLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Tables: store each fact once</h2>
          <p>A relational database keeps data in tables and is queried with <strong>SQL</strong>. An order does not contain the customer’s email, only the customer’s ID. This is called <strong>normalised</strong> data.</p>
          <p>Changing a fact means changing one row. In return, a page often needs a <strong>join</strong>, which puts related rows back together. You can also ask questions nobody planned for, because the tables can be combined in new ways.</p>
        </section>
        <section>
          <h2>Documents: store what you read together</h2>
          <p>A document database keeps an order as one record with everything the page needs. One read is enough, and all of it sits in one place.</p>
          <p>The price is <strong>duplicated</strong> data. If an email is copied into 500 orders, changing it takes 500 writes. Copies are fine when they should not change. A price paid last year belongs in the order.</p>
        </section>
      </Columns>
      <h2>NoSQL is several things</h2>
      <Terms items={[
        ['Key-value', 'Finds a value by its key and little else. Very fast. For sessions and counters. Example: Redis.'],
        ['Document', 'Flexible records with nested data. For catalogs and profiles. Example: MongoDB.'],
        ['Wide-column', 'Spreads huge amounts of writes over many machines. For events and messages. Example: Cassandra.'],
        ['Graph', 'Stores connections as data. For questions such as “friends of friends”. Example: Neo4j.'],
      ]} />
      <Columns>
        <section>
          <h2>Transactions</h2>
          <p>Some changes only make sense together, such as taking an item from the stock and creating the order. A <strong>transaction</strong> makes them happen completely or not at all, even if the server crashes in between.</p>
          <p>Relational databases have always offered this. Several NoSQL databases do now as well, sometimes with limits or at a cost in speed. Check it for the product you choose.</p>
        </section>
        <section>
          <h2>How to choose</h2>
          <p>List the questions your application asks most often. If the data has many relations, or you do not know the questions yet, a relational database is a safe start.</p>
          <p>Pick something else for a reason you can name: one dominant way to read, more writes than one machine can take, or data that is all about connections. Large systems often use more than one kind.</p>
          <p>“No schema” does not mean no structure. It means that your code has to cope with every shape the data ever had.</p>
        </section>
      </Columns>
    </>
  )
}
