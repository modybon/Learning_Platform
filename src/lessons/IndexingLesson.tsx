import { Columns, Terms } from './parts'

export function IndexingLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Finding a row without reading them all</h2>
          <p>Without help, a database answers “who has this email?” by checking every row. That is a <strong>full table scan</strong>, and it gets slower as the table grows.</p>
          <p>An <strong>index</strong> is a separate, sorted copy of one or more columns, with a pointer to each row. Like the index of a book, it tells you where to look.</p>
        </section>
        <section>
          <h2>Why it stays fast</h2>
          <p>Most indexes are <strong>B-trees</strong>. Each page points to hundreds of pages below it, so every step rules out almost everything.</p>
          <p>If each page has 100 entries, three steps cover a million rows and four cover a hundred million. A hundred times more data costs one extra step.</p>
        </section>
      </Columns>
      <h2>Words to know</h2>
      <Terms items={[
        ['Composite index', 'Covers several columns in a fixed order, such as country and then date.'],
        ['Leftmost rule', 'An index on (country, date) helps with country, or country and date. It does not help with date alone.'],
        ['Covering index', 'Contains every column a query needs, so the table is not read at all.'],
        ['Selectivity', 'How much a condition narrows things down. An email is very selective, “is active” is not.'],
      ]} />
      <Columns>
        <section>
          <h2>Order matters</h2>
          <p>Think of a phone book, sorted by last name and then first name. Finding all people called Silva is easy. Finding everyone called Ana means reading the whole book.</p>
          <p>For a composite index, put the columns you compare with “=” first, and the column you sort or select a range by after them.</p>
        </section>
        <section>
          <h2>Indexes are not free</h2>
          <p>Every insert has to update every index, and so does each change to an indexed column. Indexes also take up space and memory.</p>
          <p>The database may ignore an index. If a condition matches most of the table, reading everything in order is faster than jumping around. It also cannot use an index on <code>email</code> for <code>LOWER(email)</code>, because the index is sorted by something else.</p>
          <p>Use <code>EXPLAIN</code> to see how a query is really carried out before you add anything.</p>
        </section>
      </Columns>
    </>
  )
}
