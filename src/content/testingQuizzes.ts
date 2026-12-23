import type { Question } from './quiz'

export const unitQuiz: Question[] = [
  {
    kind: 'many', prompt: 'Delivery is free from $50 on. Which amounts are the most useful to test?',
    options: ['$49.99', '$50.00', '$0', '$73', '$81', '$120'],
    answers: [0, 1, 2],
    why: 'The first two stand on both sides of the border, and an empty cart is a special case. 73, 81 and 120 are all treated alike, so they tell you nothing that $50 does not.',
  },
  {
    kind: 'one', prompt: 'What can this test find out?',
    detail: 'test("total", () => {\n  const cart = new Cart([shoes, socks])\n  cart.total()\n})',
    options: ['Whether the total is right for two items', 'Whether total() crashes, and nothing else', 'Whether the cart accepts shoes and socks at the right prices', 'Whether total() is quick enough for a cart of two'],
    answer: 1,
    why: 'Nothing compares the result with an expected value. The line counts as covered, although any wrong number would pass.',
  },
  {
    kind: 'number', prompt: 'A form has three rules with a border each: age from 18, name up to 50 letters, and quantity up to 10. You test both sides of each border. How many border values is that?',
    answer: 6, unit: 'values',
    why: '17 and 18, 50 and 51 letters, 10 and 11. Often one test can check valid values of several rules together, but check invalid ones one at a time, or you will not know which rule refused.',
  },
  {
    kind: 'one', prompt: 'A team has 95% coverage, and still a bug in a covered line reached the customers. How is that possible?',
    options: ['The tool for measuring coverage must be broken', 'Bugs can only be in the 5% that no test runs, so it was one of those', 'The line ran, but not with the input that breaks it', 'Unit tests cannot find bugs in lines with conditions'],
    answer: 2,
    why: 'Coverage counts lines that ran, not cases that were checked. In the lab, one test with age 30 ran much of the program and caught none of the six slips.',
  },
  {
    kind: 'sort', prompt: 'You clean up a function without changing its results. What happens to each test?',
    groups: ['Stays green', 'Breaks for no good reason'],
    items: [
      ['Checks that a cart with 2 items costs $30', 0],
      ['Checks that an empty cart costs $0', 0],
      ['Checks that the private method addTax was called once', 1],
      ['Checks that the inner list is named rows', 1],
    ],
    why: 'The first two test the promise, and the others test how it is kept. Tests of the second kind punish exactly the cleanups they should make safe.',
  },
  {
    kind: 'one', prompt: 'Test B passes only if test A ran before it. What is the best repair?',
    options: ['Let test B prepare its own data', 'Fix the order of the tests in the settings of the test runner', 'Join A and B into one long test', 'Run test B twice, and count the second result'],
    answer: 0,
    why: 'Then B passes alone, in any order and side by side with others. A fixed order or a joined test hides the dependency, and one failure in A would still take B down.',
  },
  {
    kind: 'order', prompt: 'Put the parts of a good unit test in order.',
    steps: ['Decide which behavior to check, and name the test after it', 'Create a cart with 10 items', 'Add one more item', 'Compare the answer with “cart is full”'],
    why: 'After the decision, it is arrange, act, assert. If you cannot name the behavior, you are about to test a method and not a promise.',
  },
  {
    kind: 'one', prompt: 'A tool changes + to − in your code, and all tests still pass. What does that tell you?',
    options: ['The changed line is not needed and can be deleted safely', 'The tests are good, since they do not break easily', 'The program is so stable that small mistakes do no harm', 'No test checks a result that depends on this line'],
    answer: 3,
    why: 'This is mutation testing, as in the lab. A surviving change shows a gap in the tests. The line may well matter to customers, although no test looks at it.',
  },
]

export const integrationQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Which is the cheapest kind of test that reliably finds each fault?',
    groups: ['Unit test', 'Integration test', 'End-to-end test'],
    items: [
      ['29 February is refused as a birthday', 0],
      ['A discount of 100% leads to a negative price', 0],
      ['The query uses a column that no longer exists', 1],
      ['One service sends grams, the other reads kilograms', 1],
      ['On the finished page, a banner covers the pay button', 2],
    ],
    why: 'Rules belong to unit tests, and connections to integration tests. Only a test that really looks at the page can notice the banner.',
  },
  {
    kind: 'one', prompt: 'All unit tests pass on both sides, but payments are 100 times too high. Why did no unit test notice?',
    options: ['Each side was tested against its own idea of the unit', 'Unit tests cannot work with money', 'The unit tests were probably not run before the release', 'There were too few unit tests to reach the payment code'],
    answer: 0,
    why: 'One side was right about dollars and the other about cents. More unit tests of the same kind would only confirm both views. The mistake is between them.',
  },
  {
    kind: 'number', prompt: 'A browser test passes 98% of the time although the code is correct. You have 50 such tests. In what percentage of runs do all of them pass? Round to a whole number.',
    answer: 36, unit: '%',
    why: '0.98 to the power of 50 is 0.36. Nearly two of three runs are red for no reason. A little flakiness in each test makes a large set useless.',
  },
  {
    kind: 'one', prompt: 'A team has 600 end-to-end tests and hardly any others. What will bother them most?',
    options: ['The tests do not notice if the parts fit together badly', 'Runs take hours, and failures do not say where to look', 'They can no longer change the design of any page at all', 'Customers notice that the tests are running'],
    answer: 1,
    why: 'End-to-end tests are good at noticing bad connections. They are slow and vague, though. That is why there should be few, on top of many quick ones.',
  },
  {
    kind: 'many', prompt: 'Which are common reasons for a flaky test?',
    options: ['It waits a fixed 100 ms for a page to load', 'Two tests use the same user in the same database', 'It relies on the current date', 'It compares the result with a fixed value', 'It creates its own data before it starts'],
    answers: [0, 1, 2],
    why: 'Timing, shared data and the clock change from run to run. A fixed expected value and data of its own make a test more reliable.',
  },
  {
    kind: 'one', prompt: 'Your code contains almost only database queries, with few rules of its own. Where should most of the tests be?',
    options: ['In unit tests with a pretend database, since the pyramid says so', 'In end-to-end tests, because users see only the result', 'In integration tests with a real database', 'Nowhere, because databases are tested by their makers'],
    answer: 2,
    why: 'The risk lies in the queries, so test them where they really run. The pyramid is a rule of thumb for programs with many rules. A pretend database would not notice a wrong query.',
  },
  {
    kind: 'one', prompt: 'Your service calls the service of another team. You want to notice early if they change the format, without starting their service for every test. What fits?',
    options: ['An end-to-end test through both services every night', 'A unit test of your own code with an invented answer', 'A phone call with the other team once a month', 'A contract test that both teams run'],
    answer: 3,
    why: 'Both sides check themselves against the same written agreement, quickly and alone. An invented answer stays the same, even when the real one changes.',
  },
  {
    kind: 'order', prompt: 'An end-to-end test reports “buying failed”. Put the steps in a sensible order.',
    steps: ['Run it again to see whether it fails reliably', 'Find the part or connection that causes it', 'Write a smaller test that shows the fault', 'Repair the code until the small test passes', 'Run the end-to-end test again'],
    why: 'The smaller test points to the exact place and is quick enough to use while repairing. It also keeps the fault away in the future, and the large test confirms the whole path.',
  },
]

export const doublesQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Which double is described?',
    groups: ['Stub', 'Mock', 'Fake'],
    items: [
      ['Always answers “it is 12 degrees”', 0],
      ['Answers “card refused”, to test the error message', 0],
      ['Fails the test if send() is not called exactly once', 1],
      ['A database that keeps its rows in memory', 2],
      ['A file system made of a simple map of names and texts', 2],
    ],
    why: 'A stub answers, a mock insists on being called, and a fake really works in a simpler way.',
  },
  {
    kind: 'one', prompt: 'What does this test prove?',
    detail: 'const prices = stub({ total: () => 42 })\nexpect(prices.total(cart)).toBe(42)',
    options: ['That the cart is worth 42', 'That total() can be called with any kind of cart', 'That the price calculation works for at least one cart', 'That the stub returns what it was told to return'],
    answer: 3,
    why: 'None of your own code runs. This happens more often than you would think, hidden in longer tests with many doubles.',
  },
  {
    kind: 'one', prompt: 'A function returns “Good morning” or “Good evening” depending on the time. How do you make it testable?',
    options: ['Run the tests once in the morning and once in the evening', 'Pass the current time to it as a parameter', 'Let the test accept both answers as correct', 'Change the clock of the computer while the test is running'],
    answer: 1,
    why: 'Then the test decides what time it is. Accepting both answers would let a mix-up pass, and changing the clock disturbs everything else on the machine.',
  },
  {
    kind: 'many', prompt: 'Which of these are good candidates for a double in a unit test?',
    options: ['A weather service on the internet', 'A random number generator', 'A service that sends text messages', 'Your own function that adds up prices', 'A small class for dates without side effects'],
    answers: [0, 1, 2],
    why: 'The first is slow and can be offline, the second is unpredictable, and the third has effects outside. The other two are quick and predictable, so the test gains by keeping them real.',
  },
  {
    kind: 'one', prompt: 'The bank renames a field in its answer. All your tests are green, and no customer can pay. What was missing?',
    options: ['More unit tests with the same stub of the bank', 'A mock in place of the stub', 'A test against the real bank or its test system', 'A higher coverage of the payment code'],
    answer: 2,
    why: 'Every double repeats what you believed about the bank. A mock would have been wrong in the same way. Something has to compare your belief with the real thing.',
  },
  {
    kind: 'one', prompt: 'You test that a cancelled order gives the money back. Which check fits?',
    options: ['The bank double was told to refund $30', 'The bank double was asked for its name', 'The order called exactly four methods in the right sequence', 'The order object is not empty'],
    answer: 0,
    why: 'The refund is an action, so the call is the result that matters. Checking all four calls in sequence would tie the test to the inside and break it with each cleanup.',
  },
  {
    kind: 'number', prompt: 'A test with the real bank takes 2 seconds, and with a stub 5 milliseconds. You have 300 such tests and run them 20 times a day. How many minutes a day does the stub save? Round to a whole number.',
    answer: 200, unit: 'minutes',
    why: '300 tests take 600 seconds with the bank and 1.5 seconds with the stub. The difference is about 10 minutes for each run, 20 times a day. Slow tests are run less often, and that is the real cost.',
  },
  {
    kind: 'one', prompt: 'A test needs seven doubles before it can call one method. What is the most likely message?',
    options: ['The tool for doubles is too weak, so look for another one', 'The class depends on too many things', 'This method does not need a test', 'Seven doubles is a normal number for a careful unit test'],
    answer: 1,
    why: 'The test shows how tightly the class is coupled. Splitting the class helps the test and everyone who uses it. Hiding the preparation in a helper would only hide the message.',
  },
]

export const tddQuiz: Question[] = [
  {
    kind: 'order', prompt: 'A customer reports that orders with two vouchers get the wrong price. Handle it in the spirit of TDD.',
    steps: ['Write a test with two vouchers and the right price', 'See it fail', 'Change the code until it passes', 'Tidy up while everything is green'],
    why: 'The red test proves that you have found this bug and not another one. Without it, you would only hope that the repair works.',
  },
  {
    kind: 'one', prompt: 'You write a new test, and it passes at once, although you have not written any code for it. What should you do first?',
    options: ['Be glad, and go on with the next test', 'Delete the test, because it adds nothing', 'Find out why, for example by breaking the code for a moment', 'Write the code anyway, because the rhythm of red and green demands it'],
    answer: 2,
    why: 'Either the behavior already exists, which is fine, or the test cannot fail, which is not. You only know once you have seen it red.',
  },
  {
    kind: 'one', prompt: 'The only test so far expects add(2, 3) to be 5. A colleague writes “return 5”. What do you say?',
    options: ['That is fine for now, and the next test should rule it out', 'That is cheating, and the code has to be complete at once', 'The test is wrong, because it can be passed so easily', 'TDD has failed here, because adding is too simple for tests'],
    answer: 0,
    why: 'It shows that one example is not enough. A second test, such as add(4, 4), forces the general solution. Then you know that your tests really describe adding.',
  },
  {
    kind: 'sort', prompt: 'Is this allowed in the refactor phase?',
    groups: ['Yes', 'No, that comes in another phase'],
    items: [
      ['Give a variable a better name', 0],
      ['Move repeated lines into a function', 0],
      ['Handle a new kind of voucher', 1],
      ['Write a test for negative amounts', 1],
    ],
    why: 'Refactoring changes the structure and not the behavior. New behavior starts with a red test, so finish tidying first.',
  },
  {
    kind: 'many', prompt: 'Which effects does TDD usually have?',
    options: ['You notice early if a function is awkward to call', 'After a mistake, only the last few minutes are suspicious', 'Code that nobody asked for is written less often', 'You no longer have to think about border cases', 'No other kind of test is needed'],
    answers: [0, 1, 2],
    why: 'You only test what you think of, so borders are still up to you. And small tests do not show whether the parts work together.',
  },
  {
    kind: 'one', prompt: 'One test is red. You also see an ugly loop that you would like to rewrite. Why should you wait?',
    options: ['Loops may not be changed while tests exist', 'If something fails afterwards, you will not know which change did it', 'Red tests are deleted as soon as the structure changes', 'Rewriting loops never improves a program, so it is not worth the time'],
    answer: 1,
    why: 'Tests are your safety net for changing the structure, and a net with a hole is not one. Get to green first. It should take only a few minutes.',
  },
  {
    kind: 'one', prompt: 'For which task are tests first the least helpful?',
    options: ['Calculating interest by rules that the bank has written down', 'Repairing a bug that can be repeated', 'Trying five looks for a page to see which one feels right', 'Reading a file format with a published description'],
    answer: 2,
    why: 'You do not know the expected result yet, because finding it is the task. Try things out quickly, and build the chosen one properly. The other three have clear right answers.',
  },
  {
    kind: 'number', prompt: 'You work in rounds of 5 minutes and test after each one. A colleague tests every 2 hours. If a test turns red, how many times as much recent work does your colleague have to search?',
    answer: 24, unit: 'times',
    why: '120 minutes divided by 5 is 24. In reality it is worse, because the changes of two hours also influence each other. Small steps are quick because you search so little.',
  },
]
