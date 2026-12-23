import { Columns, Terms } from './parts'

export function CleanCodeLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Code is read more than it is written</h2>
          <p>You write a line once. You and others read it again for every bug and every new feature. Clean code is code that a colleague understands quickly and can change without fear.</p>
          <p>It is not about beauty. Unclear code makes every later change slower and riskier.</p>
        </section>
        <section>
          <h2>Names</h2>
          <p>A good name says what something is or does, so you need not look inside. <code>daysUntilExpiry</code> beats <code>d</code>, and <code>sendReminder()</code> beats <code>process()</code>.</p>
          <p>If you cannot find a good name, the thing may be doing too much. “loadAndCheckAndSave” is three functions.</p>
        </section>
      </Columns>
      <h2>Habits that help</h2>
      <Terms items={[
        ['Small functions', 'Each does one thing on one level. The main function then reads like a summary.'],
        ['Named values', 'A bare 86400 is a riddle. SECONDS_PER_DAY is an answer, and there is one place to change it.'],
        ['Leave early', 'Handle special cases first and return. The normal case stays free of nested ifs.'],
        ['No surprises', 'A function called getUser should not also send an email. Side effects belong in the name.'],
      ]} />
      <Columns>
        <section>
          <h2>Do not repeat knowledge</h2>
          <p>If the tax rate stands in five places, one of them will be forgotten. Every rule should live in exactly one place. This is known as <strong>DRY</strong>, “don’t repeat yourself”.</p>
          <p>It is about knowledge, not about characters. Two lines that look alike by chance, such as a tax of 20% and packaging of 20%, should stay apart, because they will change for different reasons.</p>
        </section>
        <section>
          <h2>Comments</h2>
          <p>Explain <em>why</em>, not <em>what</em>. The code already shows what happens. It cannot show that the bank insists on rounding down.</p>
          <p>Comments are not checked by anyone, so they go out of date. If a comment explains a confusing line, try to make the line clear first.</p>
        </section>
      </Columns>
    </>
  )
}

export function CouplingLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Coupling</h2>
          <p><strong>Coupling</strong> is how much one part depends on another. If you change the cart and have to check payment, stock and email as well, they are tightly coupled.</p>
          <p>Some coupling is needed, or the parts could not work together. The goal is little of it, and only where you can see it.</p>
        </section>
        <section>
          <h2>Cohesion</h2>
          <p><strong>Cohesion</strong> is how well the contents of one part belong together. A module with everything about the cart has high cohesion. One called “Utils” with dates, colors and tax rules has none.</p>
          <p>A good test: things that change together should live together.</p>
        </section>
      </Columns>
      <h2>Forms of coupling, from bad to good</h2>
      <Terms items={[
        ['Inner details', 'One part reads or changes the private data of another. Every change inside can break it.'],
        ['Shared state', 'Several parts use the same global variable. Nobody knows who changed it last.'],
        ['Control', 'You pass a flag that tells the other part how to work, such as save(true).'],
        ['Data', 'You pass exactly the values that are needed and get a result back. This is the best kind.'],
      ]} />
      <Columns>
        <section>
          <h2>Hide what may change</h2>
          <p>An <strong>interface</strong> is a promise: “give me a cart, and I will tell you the total”. How the total is found is private. Hiding it is called <strong>encapsulation</strong>.</p>
          <p>As long as callers rely only on the promise, you can rewrite the inside at any time. Change the promise itself, and all callers are affected again.</p>
        </section>
        <section>
          <h2>Avoid circles</h2>
          <p>If A needs B and B needs A, neither can be understood, tested or reused alone. They are really one module in two files.</p>
          <p>Often a third part solves it: move what both need into C. The same ideas return on a larger scale with microservices, where a wrong border also costs network calls.</p>
        </section>
      </Columns>
    </>
  )
}

export function SolidLesson() {
  return (
    <>
      <h2>Five principles for classes</h2>
      <p>SOLID collects five pieces of advice for object-oriented code. All of them have the same aim: a change should stay small.</p>
      <Columns>
        <section>
          <h2>S: Single responsibility</h2>
          <p>A class should have one reason to change. If the accountants, the database team and the designers all ask for changes in <code>Invoice</code>, it has three jobs.</p>
          <h2>O: Open/closed</h2>
          <p>Open for extension, closed for modification. New behavior should come from new code, without editing code that already works. A chain of ifs that grows with every payment method breaks this rule.</p>
          <h2>L: Liskov substitution</h2>
          <p>Wherever a class is expected, each of its subclasses must work too. A subclass may do more than its parent promised, but never less. Throwing “not supported” breaks the promise.</p>
        </section>
        <section>
          <h2>I: Interface segregation</h2>
          <p>Nobody should depend on methods they do not use. If a simple printer must implement <code>scan()</code> and <code>fax()</code>, split the interface into <code>Printer</code>, <code>Scanner</code> and <code>Fax</code>.</p>
          <h2>D: Dependency inversion</h2>
          <p>Important code should not depend on details. <code>Checkout</code> needs something that can send a message. Whether that is Gmail is a detail, and it is handed in from outside. The handing in is called <strong>dependency injection</strong>.</p>
          <p>It makes testing easy, because a test can hand in a fake.</p>
        </section>
      </Columns>
      <h2>Use them with care</h2>
      <Terms items={[
        ['Not laws', 'They describe solutions to pain. No pain, no need. A small script can stay simple.'],
        ['Not too early', 'An interface with a single implementation is often just one more file to read.'],
        ['Wait for the second case', 'Once a second kind of payment appears, you know which part really varies.'],
        ['Related ideas', 'S is about cohesion. D and I reduce coupling. O and L make extension safe.'],
      ]} />
    </>
  )
}

export function PatternsLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Known answers to common problems</h2>
          <p>A <strong>design pattern</strong> is a solution that has proved itself in many programs. It is not a library you install, but an idea you adapt.</p>
          <p>The names are half the value. “Put an adapter in front of it” tells a colleague in one sentence what would otherwise need a drawing.</p>
        </section>
        <section>
          <h2>Three families</h2>
          <p><strong>Creating</strong> objects: Factory, Builder, Singleton.</p>
          <p><strong>Combining</strong> objects: Adapter, Decorator, Facade.</p>
          <p><strong>Working together</strong>: Strategy, Observer, Command, State.</p>
        </section>
      </Columns>
      <h2>The four from the lab</h2>
      <Terms items={[
        ['Strategy', 'Several ways to do one job, exchangeable at any time. Shipping methods, sorting orders, discounts.'],
        ['Decorator', 'Adds behavior by wrapping, without changing the wrapped object. Compression, logging, caching.'],
        ['Observer', 'Others sign up to be told when something happens. Buttons in user interfaces work this way.'],
        ['Adapter', 'Translates one interface into another. Useful for libraries and services you cannot change.'],
      ]} />
      <Columns>
        <section>
          <h2>Easy to confuse</h2>
          <p>Adapter, Decorator and Facade all wrap something. An <strong>Adapter</strong> changes the interface. A <strong>Decorator</strong> keeps the interface and adds behavior. A <strong>Facade</strong> puts one simple entrance in front of many complicated parts.</p>
          <p>A <strong>Factory</strong> decides which object to create, so that the rest of the code does not need to know the class.</p>
        </section>
        <section>
          <h2>When to leave them out</h2>
          <p>Patterns add layers, and each layer has to be understood. Start with the problem and not with the pattern. An <code>if</code> with two cases needs no Strategy.</p>
          <p>Be careful with <strong>Singleton</strong>. A single object that everyone can reach is a global variable with a nicer name. It couples everything to it and makes testing hard.</p>
        </section>
      </Columns>
    </>
  )
}

export function RefactoringLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Change the shape, keep the behavior</h2>
          <p><strong>Refactoring</strong> means improving the structure of code without changing what it does. Users notice nothing. The next developer does.</p>
          <p>If behavior changes too, it is not refactoring but a rewrite, a bug fix or a feature.</p>
        </section>
        <section>
          <h2>Small steps and a safety net</h2>
          <p>Take one small step, run the tests, save. If something breaks, only that step can be the reason, and going back costs a minute.</p>
          <p>No tests yet? Write some first that record what the code does today, including its oddities. They are called <strong>characterization tests</strong>.</p>
        </section>
      </Columns>
      <h2>Code smells and what to do</h2>
      <Terms items={[
        ['Long function', 'Extract parts of it into functions with good names.'],
        ['Repeated code', 'Move it into one function, if it really expresses the same rule.'],
        ['Many parameters', 'Values that always travel together, such as street and city, want to be one object.'],
        ['Envy', 'A method that mostly uses the data of another class probably belongs there.'],
      ]} />
      <Columns>
        <section>
          <h2>Two hats</h2>
          <p>Either you refactor or you add a feature, but never both in the same step. First make the change easy, then make the easy change.</p>
          <p>Keep them apart in version control as well. A reviewer can check “only renamed” in a minute. Hidden among new features, the same renaming costs an hour.</p>
        </section>
        <section>
          <h2>When, and when not</h2>
          <p>The best time is when you have to touch the code anyway. Leave it a little cleaner than you found it.</p>
          <p>Leave ugly code alone if it works and nobody has to change it. And be wary of the big rewrite: for months you build what already exists, while the old version keeps moving.</p>
        </section>
      </Columns>
    </>
  )
}
