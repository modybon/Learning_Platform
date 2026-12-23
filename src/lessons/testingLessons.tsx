import { Columns, Terms } from './parts'

export function UnitTestLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>What a unit test is</h2>
          <p>A <strong>unit test</strong> calls a small piece of code with a known input and compares the result with what you expect. It runs in milliseconds, so you can run thousands of them after every change.</p>
          <p>Its main value comes later. When someone changes the code next year, the test says at once whether the old promises still hold.</p>
        </section>
        <section>
          <h2>Three steps</h2>
          <p><strong>Arrange, act, assert:</strong> prepare the data, call the code, compare the result. If a test needs a long preparation, the code under test probably does too much.</p>
          <p>Give each test a name that says what should happen: “a cart with 10 items refuses another one” is more helpful than “test 7”.</p>
        </section>
      </Columns>
      <h2>Which cases to choose</h2>
      <Terms items={[
        ['Groups', 'Inputs that are treated the same way need only one example. Ages 30 and 40 teach you the same thing.'],
        ['Borders', 'The last value of one group and the first of the next. Mistakes like < instead of <= live here.'],
        ['Special values', 'Zero, empty, negative, very large. Ask what the program should do before you ask what it does.'],
        ['Errors', 'Wrong input should fail in the way you planned. That is behavior too, so test it.'],
      ]} />
      <Columns>
        <section>
          <h2>Coverage is not proof</h2>
          <p><strong>Coverage</strong> measures how much of the code ran during the tests. Low coverage tells you that something is untested. High coverage does not tell you that the results were checked, or that the right inputs were used.</p>
          <p>The lab shows a stronger idea: break the code on purpose and see whether a test notices. This is called <strong>mutation testing</strong>.</p>
        </section>
        <section>
          <h2>Test the promise, not the inside</h2>
          <p>Check what the code returns or changes, not how it gets there. A test that knows every inner step breaks with each cleanup, even though nothing is wrong.</p>
          <p>Tests should not depend on each other either. Each one has to pass alone and in any order.</p>
        </section>
      </Columns>
    </>
  )
}

export function IntegrationLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Good parts, broken whole</h2>
          <p>Each part of a program can do its job perfectly, and the program can still fail. One side sends dollars and the other expects cents. Both were tested, but against different ideas of the same promise.</p>
          <p>An <strong>integration test</strong> lets two or more real parts work together, such as your code and a real database.</p>
        </section>
        <section>
          <h2>Through the whole system</h2>
          <p>An <strong>end-to-end test</strong> behaves like a user: it opens the page, clicks Buy and waits for the confirmation. It is the only test that sees everything, including a cookie notice that covers the button.</p>
          <p>It is also slow, and when it fails, the cause could be anywhere.</p>
        </section>
      </Columns>
      <h2>What each kind is good at</h2>
      <Terms items={[
        ['Unit test', 'Rules and rare cases inside one part. Quick, and points to the exact place.'],
        ['Integration test', 'Connections: formats, units, queries, settings. Slower, but still quite exact.'],
        ['End-to-end test', 'The few paths that must never break, such as signing in and paying.'],
        ['Contract test', 'Checks that two services agree on the format of their messages, without starting both.'],
      ]} />
      <Columns>
        <section>
          <h2>The test pyramid</h2>
          <p>Many unit tests at the bottom, fewer integration tests in the middle, very few end-to-end tests at the top. The higher you go, the more a test covers, and the more it costs in time and care.</p>
          <p>The exact shape depends on the program. If most of your code only passes data between a page and a database, integration tests deserve a larger share.</p>
        </section>
        <section>
          <h2>Flaky tests</h2>
          <p>A <strong>flaky</strong> test sometimes passes and sometimes fails, with the same code. Typical reasons are waiting too briefly, shared data, or the order of the tests.</p>
          <p>People get used to running it again, and one day they run a real failure again too. Repair it soon, or take it out until someone does.</p>
        </section>
      </Columns>
    </>
  )
}

export function DoublesLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Why replace something?</h2>
          <p>A good test gives the same answer every time, and changes nothing in the real world. That is hard if the code asks the clock, charges a card or sends an email.</p>
          <p>A <strong>test double</strong> takes the place of such a helper during the test, like a stunt double in a film.</p>
        </section>
        <section>
          <h2>It needs a place to go in</h2>
          <p>You can only replace what is handed in from outside. If the checkout creates its own bank connection, no test can swap it. If it receives the bank as a parameter, a test can pass a stand-in.</p>
          <p>This is dependency inversion from the SOLID lesson. Code that is easy to test is usually loosely coupled as well.</p>
        </section>
      </Columns>
      <h2>Kinds of doubles</h2>
      <Terms items={[
        ['Stub', 'Gives a fixed answer: “it is Friday”, “the card was accepted”. Use it to steer the code into a situation.'],
        ['Mock', 'Knows which call it should receive, and fails the test if it does not come.'],
        ['Spy', 'Writes down every call. The test looks at the list afterwards.'],
        ['Fake', 'Really works, but in a simple way, such as a database that lives only in memory.'],
      ]} />
      <Columns>
        <section>
          <h2>Answers and actions</h2>
          <p>If the code <em>asks</em> a helper something, a stub is enough. Check the result, not the question. If the code tells a helper to <em>do</em> something, like sending an email, the call is the result. Then use a mock or a spy.</p>
        </section>
        <section>
          <h2>The danger</h2>
          <p>A double does what you believe the real thing does. If the bank changes its interface, your tests stay green and your customers cannot pay.</p>
          <p>So keep doubles for things that are slow, random or have effects outside. Leave your own quick code real, and have a few integration tests that talk to the real helper, or to its official test version.</p>
        </section>
      </Columns>
    </>
  )
}

export function TddLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>The test comes first</h2>
          <p>In <strong>test-driven development</strong>, or TDD, you write a small failing test, then the code that makes it pass, and then you clean up. One round takes a few minutes.</p>
          <p>That sounds backwards, but it makes you decide what the code should do before you think about how.</p>
        </section>
        <section>
          <h2>Why watch it fail?</h2>
          <p>A test that has never failed might not be able to. Perhaps it checks the wrong thing, or it is not even run. Seeing it red first proves that it can tell the difference.</p>
          <p>It should also fail for the reason you expect. “File not found” is not the red you wanted.</p>
        </section>
      </Columns>
      <h2>One round</h2>
      <Terms items={[
        ['Red', 'Write one test for the next small behavior. Run it and see it fail.'],
        ['Green', 'Write the simplest code that passes. It may look silly, since the next test will improve it.'],
        ['Refactor', 'Now make it tidy. All tests stay green while you do it.'],
        ['Repeat', 'Pick the next case. If a step feels too big, choose a smaller test.'],
      ]} />
      <Columns>
        <section>
          <h2>What you gain</h2>
          <p>Every line of code exists because a test asked for it. You always know when something broke, since it worked a few minutes ago. And you use your own function before it exists, so you notice early if it is awkward to call.</p>
          <p>The most useful habit for everyone: when a bug is reported, first write a test that shows it.</p>
        </section>
        <section>
          <h2>Where it fits less well</h2>
          <p>If you do not know yet what you want, for example while trying out a layout or a new library, tests first will slow you down. Explore, throw the experiment away, then build the real thing with tests.</p>
          <p>TDD does not find cases that you never thought of. You still have to look for borders and strange inputs.</p>
        </section>
      </Columns>
    </>
  )
}
