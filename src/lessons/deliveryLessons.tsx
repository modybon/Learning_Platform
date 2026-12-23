import { Columns, Terms } from './parts'

export function GitLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>A memory for your code</h2>
          <p><strong>Version control</strong> keeps every saved state of a project, with who changed what, when and why. The most common tool is Git. You can compare any two states, find the change that caused a bug, and go back.</p>
          <p>Each saved state is a <strong>commit</strong>. It knows its parent, so commits form a chain.</p>
        </section>
        <section>
          <h2>Good commits</h2>
          <p>A commit should contain one idea and say why in its message. “Round prices like the bank does” will help someone in two years. “Fixes” will not.</p>
          <p>Small commits are easier to review, and one of them can be undone without losing the rest.</p>
        </section>
      </Columns>
      <h2>Words you need</h2>
      <Terms items={[
        ['Branch', 'A name for a line of commits. Creating one costs almost nothing, and the others are not disturbed.'],
        ['Merge', 'Brings two lines together in a commit with two parents.'],
        ['Conflict', 'Both sides changed the same place in different ways. A person has to decide.'],
        ['Revert', 'A new commit that does the opposite of an old one. The history stays complete.'],
      ]} />
      <Columns>
        <section>
          <h2>How a merge decides</h2>
          <p>Git looks at three states: both ends, and the commit where they parted. If only one side changed a line, that change wins. If both changed it differently, you get a conflict.</p>
          <p>A merge without conflicts can still be wrong. If you rename a function and I add a new call to the old name, no line clashes, and the program is broken. Only tests notice that.</p>
        </section>
        <section>
          <h2>Do not rewrite shared history</h2>
          <p>You can also change or remove old commits, for example with rebase or reset. On your own branch that is a good way to tidy up. Once others have your commits, their copy no longer fits yours, so use revert instead.</p>
          <p>One thing must never be committed: passwords and keys. A later commit removes them from the files, but not from the history. Replace such a key at once.</p>
        </section>
      </Columns>
    </>
  )
}

export function ReviewLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Four eyes</h2>
          <p>In a <strong>code review</strong>, a colleague reads your change before it becomes part of the program. This usually happens in a <strong>pull request</strong>, which shows the difference and has room for comments.</p>
          <p>It finds mistakes that tests miss, such as a misunderstood goal. It also spreads knowledge: after the review, two people know this code.</p>
        </section>
        <section>
          <h2>Keep it small</h2>
          <p>In a change of 50 lines, reviewers find problems. In one of 1,500 lines, they find a reason to click “Approve”. Attention does not grow with the size of the change.</p>
          <p>Split large work into steps that make sense alone. Keep refactoring and new behavior apart, so that each can be checked with one question in mind.</p>
        </section>
      </Columns>
      <h2>What to look at, in this order</h2>
      <Terms items={[
        ['Purpose', 'Does it solve the right problem? Compare it with the request first, before the details.'],
        ['Correctness and safety', 'Borders, errors, input from strangers, secrets in logs. What happens on a bad day?'],
        ['Design and tests', 'Does it fit the rest? Would a test fail if this broke again?'],
        ['Clarity', 'Could you change this in half a year? Names count here, spaces do not. Tools handle those.'],
      ]} />
      <Columns>
        <section>
          <h2>As the reviewer</h2>
          <p>Talk about the code, not about the person. Say what you noticed, why it matters and what might help. Mark what is only a suggestion, so the author knows what has to be done.</p>
          <p>Answer soon. A change that waits for three days blocks the author and collects conflicts.</p>
        </section>
        <section>
          <h2>As the author</h2>
          <p>Read your own change first, and explain what it does, why, and how you tested it. That often shows you the first mistake.</p>
          <p>If a reviewer does not understand a line, do not explain it only in the comments. Improve the code, because the next reader will ask the same.</p>
        </section>
      </Columns>
    </>
  )
}

export function CiLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Put it together all the time</h2>
          <p>If five people work alone for two weeks, putting their work together can take days. <strong>Continuous integration</strong>, or CI, turns this around: everyone merges into the main branch at least once a day, and a machine checks every change.</p>
          <p>The name is about the habit. A server that runs tests on branches which live for a month is useful, but it is not continuous integration.</p>
        </section>
        <section>
          <h2>The pipeline</h2>
          <p>A <strong>pipeline</strong> is the list of checks that run after each push. It starts from a clean machine every time, so “it works on my computer” no longer counts.</p>
          <p>If one step fails, the change does not get in, and the author hears about it at once.</p>
        </section>
      </Columns>
      <h2>A good pipeline</h2>
      <Terms items={[
        ['Fast', 'After ten or fifteen minutes, people have started something else and must find their way back.'],
        ['Cheap checks first', 'A typing mistake should be reported after one minute, not after the browser tests.'],
        ['Side by side', 'Jobs that do not need each other run at the same time. The slowest chain sets the total time.'],
        ['Trustworthy', 'Red must mean broken. Every false alarm teaches people to ignore the next one.'],
      ]} />
      <Columns>
        <section>
          <h2>If main is broken</h2>
          <p>Everybody builds on main, so repairing it comes before all other work. Often the quickest way is to revert the change and look for the cause in peace.</p>
        </section>
        <section>
          <h2>Merge unfinished work?</h2>
          <p>Yes, as long as nothing breaks. A <strong>feature flag</strong> is a switch in the program that keeps the new part hidden until it is ready. The code is merged daily, and users see it when you decide.</p>
          <p><strong>Continuous delivery</strong> goes one step further: every version that passes could be released at any time. With continuous <em>deployment</em>, it is released automatically.</p>
        </section>
      </Columns>
    </>
  )
}

export function ReleaseLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Something will go wrong</h2>
          <p>Tests find many mistakes, but not all. Real users have old phones, strange data and more traffic than your test system. So a safe release does not assume that the version is perfect. It keeps the damage small if it is not.</p>
          <p>The damage depends on three things: how many people are affected, how soon you notice, and how quickly you can go back.</p>
        </section>
        <section>
          <h2>Release often</h2>
          <p>It sounds safer to release rarely, but the opposite is true. If 200 changes go out at once and something breaks, any of them could be the reason. If it is one change, you know where to look.</p>
        </section>
      </Columns>
      <h2>Ways to release</h2>
      <Terms items={[
        ['Rolling', 'Servers are updated one after another. Old and new versions run at the same time for a while.'],
        ['Blue-green', 'Two complete copies. Traffic is switched from the old to the new one, and back if needed.'],
        ['Canary', 'A small share of users gets the new version first. If their error rate stays normal, the share grows.'],
        ['Feature flag', 'The code is already there but switched off. Turning it on or off needs no new release.'],
      ]} />
      <Columns>
        <section>
          <h2>Watch the right numbers</h2>
          <p>“The servers are running” is not enough. Watch what users feel: failed requests, waiting times and orders per minute. Compare the new version with the old one at the same moment, since a quiet night looks different from a busy noon.</p>
          <p>Let the system go back by itself when a limit is passed. It is faster than any person at three in the morning.</p>
        </section>
        <section>
          <h2>The database cannot simply go back</h2>
          <p>Old and new code share one database. If the new version renames a column, the old one stops working, and your way back is gone.</p>
          <p>So do it in steps, known as <strong>expand and contract</strong>. Add the new column, write to both, copy the old data, switch the reading, and remove the old column only when nobody uses it. Every step can be undone.</p>
        </section>
      </Columns>
    </>
  )
}
