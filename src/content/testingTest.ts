import type { TestQuestion } from './tests'

const unit = 'unit-tests'
const integration = 'integration-tests'
const doubles = 'test-doubles'
const tdd = 'test-driven-development'

export const testing: TestQuestion[] = [
  {
    kind: 'sort', topics: [unit, integration, doubles, tdd],
    prompt: 'Which idea does each sentence describe?',
    groups: ['Unit test', 'Integration test', 'Test double', 'TDD'],
    items: [
      ['One small piece of code, checked in milliseconds', 0],
      ['Your code and a real database work together', 1],
      ['Something that stands in for the bank', 2],
      ['An order of work: red, green, refactor', 3],
    ],
    why: 'The first two are kinds of tests, the third is a tool that tests use, and the last says when you write them. So all four can appear in the same afternoon.',
  },
  {
    kind: 'one', topics: [doubles, integration],
    prompt: 'You replace the database by a stub in every test. Which fault can no test notice any more?',
    options: ['A discount that is subtracted twice', 'A query with a misspelled column', 'A cart that accepts a negative quantity', 'An error message that appears although the order was accepted'],
    answer: 1,
    why: 'The stub answers whatever the query says. The other three are in your own code, which still runs. Doubles make tests quick by leaving out the connection, so something else must check it.',
  },
  {
    kind: 'one', topics: [tdd, unit],
    prompt: 'Two teams have the same tests. One wrote them first and the other afterwards. What does only the first team know for sure?',
    options: ['That every border case is covered', 'That the program has no bugs', 'That each test can fail', 'That the parts work together'],
    answer: 2,
    why: 'They saw each test red before the code existed. A test written afterwards is green from the start, and might be checking nothing. The other three depend on which cases were chosen.',
  },
  {
    kind: 'order', topics: [unit, integration],
    prompt: 'Sort the tests by how exactly they show the place of a fault, the most exact first.',
    steps: ['A unit test of the price rule', 'An integration test of orders and database', 'An end-to-end test of buying'],
    why: 'The more code takes part in a test, the more suspects there are when it fails. In return, a larger test sees faults that the small ones cannot.',
  },
  {
    kind: 'many', topics: [doubles, unit],
    prompt: 'A unit test of the checkout is slow and sometimes fails. Which changes help?',
    options: ['Pass a fixed time instead of asking the clock', 'Replace the bank by a stub', 'Give each test its own cart', 'Replace the price calculation by a stub as well', 'Run the test up to three times until it passes'],
    answers: [0, 1, 2],
    why: 'They remove the clock, the network and shared data. Your own calculation is quick and is what you want to test. Repeating hides real failures along with the false ones.',
  },
  {
    kind: 'number', topics: [unit, integration],
    prompt: 'You have 800 unit tests of 10 ms, 60 integration tests of 2 s and 4 end-to-end tests of 45 s. They run one after another. How many seconds does a full run take?',
    answer: 308, unit: 'seconds',
    why: '8 + 120 + 180. The four largest tests take more than half of the time, and the 800 small ones hardly any. That is the pyramid in numbers.',
  },
  {
    kind: 'one', topics: [tdd, doubles],
    prompt: 'While writing a test first, you notice that you would need four doubles for a simple rule. What is TDD telling you?',
    options: ['The rule should be separated from everything it is mixed with', 'The rule is too simple to be tested', 'The test should be written after the code in this case', 'You need a better tool that creates all four doubles for you'],
    answer: 0,
    why: 'The test is the first user of your design, and it complains early. A rule that gets its values as parameters needs no double at all.',
  },
  {
    kind: 'one', topics: [unit, tdd],
    prompt: 'What is the difference between 100% coverage and a program developed with TDD?',
    options: ['There is none, because TDD always aims at 100% coverage', 'Coverage counts lines that ran, and TDD starts from expected behavior', 'Coverage proves that a program is right, and TDD only that it runs', 'TDD needs fewer tests, because the code is written more carefully'],
    answer: 1,
    why: 'TDD often leads to high coverage as a side effect. The reverse does not work: tests without a single check can reach 100%.',
  },
  {
    kind: 'sort', topics: [unit, integration, doubles],
    prompt: 'For each fault, what would have caught it?',
    groups: ['A test at the border of a rule', 'A test with both real parts', 'A mock'],
    items: [
      ['17-year-olds pay the adult price', 0],
      ['The 50th letter of a name is cut off', 0],
      ['The page sends dates in another format than the server reads', 1],
      ['After an order, no confirmation is sent to the mailer', 2],
    ],
    why: 'The first two are slips by one. The third lies between two parts. In the last, an action is missing, and only something that waits for the call can notice.',
  },
  {
    kind: 'one', topics: [doubles, integration],
    prompt: 'A team wants quick tests, but is afraid that its stub of the weather service goes out of date. What is a good combination?',
    options: ['Use the real service in every test, and accept that some fail', 'Use only the stub, and update it once a year by hand', 'Write no tests for this part, because it belongs to someone else', 'Use the stub in most tests, and check the real service in a few'],
    answer: 3,
    why: 'The many tests stay quick and reliable, and the few compare your belief with reality. If one of the few fails, you know that the stub has to change as well.',
  },
  {
    kind: 'many', topics: [tdd, unit, integration],
    prompt: 'A bug from production was in the connection between two services. Which steps are sensible?',
    options: ['Write a test with both parts that shows the bug', 'See it fail before you repair anything', 'Keep the test after the repair', 'Add ten unit tests to each service instead', 'Delete the test once the bug is gone, to save time'],
    answers: [0, 1, 2],
    why: 'It is the TDD habit for bugs, on the level where the bug lives. Unit tests of either side would pass, because both sides are right on their own terms.',
  },
  {
    kind: 'one', topics: [unit],
    prompt: 'Which set of ages tests the rule “children under 12 and people from 60 on pay half” best?',
    options: ['5, 30, 70', '11, 12, 59, 60', '12, 60, 61, 62, 63', '0, 10, 20, 30, 40, 50, 60, 70'],
    answer: 1,
    why: 'It has both sides of both borders, and thus also an example of each group. The long list contains only one side of the border at 60, and misses the one at 12.',
  },
  {
    kind: 'one', topics: [doubles],
    prompt: 'Which of these is a fake, and neither a stub nor a mock?',
    options: ['A mail server that stores all messages in a list you can search', 'An object that says “accepted” to every payment', 'An object that fails the test if refund() is called twice', 'An object that always reports 3 May as the date'],
    answer: 0,
    why: 'It really does the job, only in a simpler way. Two of the others give fixed answers, which makes them stubs, and one insists on certain calls, which makes it a mock.',
  },
  {
    kind: 'order', topics: [tdd, unit, doubles],
    prompt: 'You develop “a refused card shows a message” with TDD. Put the steps in order.',
    steps: ['Create a stub of the bank that refuses the card', 'Write a check that the message appears', 'Run it and see it fail', 'Write the code that shows the message', 'Run all tests, and tidy up'],
    why: 'The stub is part of preparing the test. It puts the program into a situation that would be hard to arrange with the real bank.',
  },
  {
    kind: 'number', topics: [integration, unit],
    prompt: 'Of 40 faults, unit tests find 24. Integration tests find 10 of the remaining ones, and end-to-end tests find half of what is still left. How many faults reach the customers?',
    answer: 3, unit: 'faults',
    why: '40 − 24 − 10 = 6, and half of them make 3. Each layer catches what the one before let through, and none of them catches everything.',
  },
  {
    kind: 'one', topics: [integration],
    prompt: 'An end-to-end test fails about once a week for no clear reason. What is the best way to deal with it?',
    options: ['Start it again each time, since it usually passes', 'Delete all end-to-end tests, because they are never reliable', 'Take it out of the way, and repair or replace it soon', 'Make every step wait for 30 seconds, whether needed or not'],
    answer: 2,
    why: 'A test that nobody believes protects nothing, and it spoils the trust in the others. Fixed waiting times make every run slow and still do not guarantee anything.',
  },
  {
    kind: 'one', topics: [tdd],
    prompt: 'In the green phase, a colleague writes 200 lines, “because we will need them anyway”. What is the main objection?',
    options: ['200 lines can never be tested', 'The green phase may not take longer than one minute', 'Long code is always slower than short code', 'No test has asked for most of it'],
    answer: 3,
    why: 'Those lines are not checked, and perhaps never needed. The next test decides what comes next, and it keeps the steps so small that mistakes are easy to find.',
  },
  {
    kind: 'one', topics: [doubles, unit, tdd],
    prompt: 'You tidy up the checkout without changing what it does. 30 tests fail, all with “expected call to addTax”. What went wrong?',
    options: ['The tests use mocks to check how the work is done', 'The cleanup must have broken the tax', 'Refactoring is not allowed while tests use doubles', 'There are not enough integration tests to protect the checkout'],
    answer: 0,
    why: 'addTax is an inner step. Check the total instead, and keep mocks for effects outside, such as the email. Otherwise, the refactor phase becomes painful, and people stop doing it.',
  },
  {
    kind: 'sort', topics: [doubles, integration],
    prompt: 'You test the sending of invoices. What should be real?',
    groups: ['Keep it real', 'Replace it'],
    items: [
      ['The calculation of the total', 0],
      ['The template that turns an invoice into text', 0],
      ['The mail server', 1],
      ['Today’s date', 1],
    ],
    why: 'The first two are yours, quick and predictable. The mail server has effects outside, and the date changes the result every day.',
  },
  {
    kind: 'one', topics: [integration, tdd, unit],
    prompt: 'A team works strictly with TDD and only writes unit tests. Which surprise is still likely?',
    options: ['Simple rules turn out to be wrong in most cases', 'Nobody knows what a function is supposed to do', 'The parts pass all tests, but do not fit together', 'Every cleanup breaks something that nobody notices'],
    answer: 2,
    why: 'TDD says when tests are written, and not at which level. You can start with a failing integration test just as well, and for connections you should.',
  },
]
