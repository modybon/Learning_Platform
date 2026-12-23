import { Columns, Terms } from './parts'

export function RequirementsLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Build the right thing</h2>
          <p>A <strong>requirement</strong> says what the software has to do for someone. Mistakes here are the most expensive ones. The code can be perfect and still solve a problem that nobody has.</p>
          <p>People rarely tell you everything. What is obvious to them is news to you, such as half of the customers still calling by phone.</p>
        </section>
        <section>
          <h2>Ask about the past</h2>
          <p>“Would you use this?” gets a friendly yes. “What did you do the last time this happened?” gets a fact. Ask for real days, real examples and the workaround people use today.</p>
          <p>When someone asks for a solution, look for the problem behind it. “We need an export to Excel” may mean “I need the total every Monday”.</p>
        </section>
      </Columns>
      <h2>Tools for writing it down</h2>
      <Terms items={[
        ['User story', '“As a customer, I want to cancel online, so that I need not call.” It names who, what and why.'],
        ['Acceptance criteria', 'Concrete checks that show when the story is done, best agreed on before the work starts.'],
        ['Functional', 'What it does: book, cancel, remind.'],
        ['Non-functional', 'How well it does it: speed, safety, access for people with disabilities. Often forgotten, and hard to add later.'],
      ]} />
      <Columns>
        <section>
          <h2>Make it testable</h2>
          <p>“Fast” and “easy” are wishes. “Within 2 seconds, in 95 of 100 cases” is a requirement, because two people who check it will agree.</p>
          <p>Describe the need, not the solution. “Uses a red button” takes away better ideas, unless red is really the point.</p>
        </section>
        <section>
          <h2>Decide what not to build</h2>
          <p>There are always more wishes than time. One common way to sort them is <strong>MoSCoW</strong>: must have, should have, could have, won’t have this time. If everything is a must, nothing has been decided.</p>
          <p>Show something early. People notice what is missing much sooner in a rough sketch than in a long document.</p>
        </section>
      </Columns>
    </>
  )
}

export function EstimationLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>An estimate is not a promise</h2>
          <p>An <strong>estimate</strong> is an honest forecast, with uncertainty. A <strong>target</strong> is a date that someone would like. A <strong>commitment</strong> is a promise. Trouble starts when one of them is taken for another.</p>
          <p>So give a range or a probability: “three to five weeks”, or “by 1 June with 85% confidence”.</p>
        </section>
        <section>
          <h2>Why projects run late</h2>
          <p>A task of 5 days might take 3, but hardly 0. It can easily take 20, though. The possible surprises lie on one side, so the average is higher than the most likely value. Add up ten likely values, and you are almost certainly too low.</p>
        </section>
      </Columns>
      <h2>Ways to estimate</h2>
      <Terms items={[
        ['Compare', 'What did something similar really take? Your own past is better than any feeling.'],
        ['Split', 'Small tasks are easier to judge, and while splitting you find the ones you forgot.'],
        ['Three points', 'Best, likely and worst case. The distance between them shows how little you know.'],
        ['Planning poker', 'Everyone shows a number at the same time. If one says 2 and another 13, someone knows something the others do not.'],
      ]} />
      <Columns>
        <section>
          <h2>Learn before you promise</h2>
          <p>If one task is a complete unknown, try it out first. A <strong>spike</strong> is a short experiment with a fixed time limit. Its result is knowledge, not finished code.</p>
          <p>Start with what you know least about. If it goes wrong, it should go wrong while you can still change the plan.</p>
        </section>
        <section>
          <h2>When the estimate is too long</h2>
          <p>You can deliver less, deliver later, or change how the work is done. Asking for a smaller number changes only the number.</p>
          <p>Adding people late seldom helps. The new ones need explanations from exactly those who have no time. This is known as <strong>Brooks’s law</strong>.</p>
        </section>
      </Columns>
    </>
  )
}

export function AgileLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Plan for learning</h2>
          <p>With a full plan made at the start, you find out at the end whether it was right. <strong>Agile</strong> teams work in small steps instead. They finish something usable, show it to people and adapt the plan.</p>
          <p>That does not mean having no plan. It means planning the near future in detail and the far future only roughly.</p>
        </section>
        <section>
          <h2>Scrum in short</h2>
          <p><strong>Scrum</strong> is one way to do this. Work happens in <strong>sprints</strong> of up to a month, often two weeks. Each sprint has a goal and ends with a usable result.</p>
          <p>It suits work where you cannot know everything in advance. For work that is well known and never changes, a simple list may do.</p>
        </section>
      </Columns>
      <h2>Who and what</h2>
      <Terms items={[
        ['Product owner', 'One person who decides the order of the work, by value. Not a committee.'],
        ['Scrum master', 'Helps the team to work well and removes obstacles. Not a boss who hands out tasks.'],
        ['Product backlog', 'One ordered list of everything that might be done. The top is detailed, the bottom is vague.'],
        ['Increment', 'The usable result. It counts only if it meets the definition of done, tests included.'],
      ]} />
      <Columns>
        <section>
          <h2>The meetings</h2>
          <p><strong>Planning:</strong> what is our goal, and what do we take on? <strong>Daily scrum:</strong> 15 minutes in which the developers adjust their plan. <strong>Review:</strong> show the result, and learn from users. <strong>Retrospective:</strong> how can we work better next time?</p>
          <p>The review looks at the product, and the retrospective looks at the way of working.</p>
        </section>
        <section>
          <h2>Finish before you start</h2>
          <p>Five things that are 80% done are worth nothing to a user. Four finished ones are worth something today. <strong>Kanban</strong>, another agile method, makes this its main rule: only a limited number of things may be in progress.</p>
          <p>The speed of a team, its <strong>velocity</strong>, helps it to plan its next sprint. It is useless for comparing teams, because each one counts points in its own way.</p>
        </section>
      </Columns>
    </>
  )
}

export function DebtLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Borrowed time</h2>
          <p>A shortcut in the code lets you finish sooner today. In return, everything you build on it takes a little longer. That is why it is called <strong>technical debt</strong>: you borrowed time, and the extra work is the interest.</p>
          <p>Like a loan, it is not bad in itself. It becomes a problem if you forget it, or if you only ever borrow.</p>
        </section>
        <section>
          <h2>How it feels</h2>
          <p>Small changes take days. Nobody wants to touch a certain file. Each repair breaks something else. New people need months to find their way.</p>
          <p>Users do not see the reason. They only see that new features come more and more slowly.</p>
        </section>
      </Columns>
      <h2>Where it comes from</h2>
      <Terms items={[
        ['On purpose, with a plan', '“We copy this for the trade fair and clean it up the week after.” A sensible loan.'],
        ['On purpose, without one', '“We have no time for design.” This is just working badly.'],
        ['By accident', 'You did not know better. Reviews and learning help.'],
        ['By time', 'It was right once, and the world moved on: old libraries, new needs, more users.'],
      ]} />
      <Columns>
        <section>
          <h2>Pay where it hurts</h2>
          <p>Ugly code that nobody ever changes costs nothing. A messy file that you edit every week costs you every week. So look at how often a part changes, not only at how bad it looks.</p>
          <p>Clean up in small steps as you pass by. The boy scout rule says: leave the place a little tidier than you found it.</p>
        </section>
        <section>
          <h2>Talk about it</h2>
          <p>“The code is ugly” convinces nobody. “Every new payment method costs us two weeks instead of two days” does. Write debt down in the backlog, with its cost, so it can compete with features.</p>
          <p>A complete rewrite is tempting and risky. The old system holds years of small lessons, and customers wait in the meantime. Replacing it piece by piece is usually safer.</p>
        </section>
      </Columns>
    </>
  )
}
