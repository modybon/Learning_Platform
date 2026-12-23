import type { TestQuestion } from './tests'

const clean = 'clean-code'
const coupling = 'coupling'
const solid = 'solid'
const patterns = 'design-patterns'
const refactoring = 'refactoring'

export const codeQuality: TestQuestion[] = [
  {
    kind: 'sort', topics: [clean, coupling, solid, patterns, refactoring],
    prompt: 'Which idea does each sentence describe?',
    groups: ['Clean naming', 'High cohesion', 'Dependency inversion', 'Adapter', 'Refactoring'],
    items: [
      ['You know what it does without looking inside', 0],
      ['Everything about the cart is in one place', 1],
      ['The class is given its database and does not create it', 2],
      ['A small class translates between your code and a library', 3],
      ['Only the structure changes, and all tests still pass', 4],
    ],
    why: 'All five serve the same goal, which is to make changes cheap. They work on different levels: names, modules, classes, connections and the way you work.',
  },
  {
    kind: 'one', topics: [solid, patterns],
    prompt: 'A chain of ifs picks one of five export formats, and new ones keep coming. Which pattern brings this in line with the open/closed principle?',
    options: ['Singleton, so that there is only one export at a time', 'Adapter, so that all formats look like the first one', 'Strategy, with one class for each format', 'Observer, so that each format hears about the export'],
    answer: 2,
    why: 'Each format becomes an object with the same method. A new one is new code, and the export itself stays closed. Observers would all react, although only one format is wanted.',
  },
  {
    kind: 'one', topics: [solid, coupling],
    prompt: 'What does the single responsibility principle have to do with cohesion?',
    options: ['It asks for high cohesion within a class', 'It asks for low cohesion within a class', 'It replaces cohesion in modern languages', 'It applies to functions, and cohesion applies to files'],
    answer: 0,
    why: 'One reason to change means that the contents belong together. The principle says it for classes, and cohesion says it for parts of any size.',
  },
  {
    kind: 'many', topics: [clean, coupling, refactoring],
    prompt: 'The discount rule is copied into the cart, the invoice and the email. Which statements are right?',
    options: ['The three places are coupled, although none calls another', 'A search for callers will not show the connection', 'Moving the rule into one function is a refactoring', 'The copies are harmless as long as they are identical', 'Copies lower the coupling, so they should stay'],
    answers: [0, 1, 2],
    why: 'They have to change together, and that is coupling, even if it is invisible. Identical copies are exactly the state just before one of them is forgotten.',
  },
  {
    kind: 'order', topics: [refactoring, patterns, solid],
    prompt: 'A class creates its own GmailMailer. You want to be able to swap the mailer. Put the steps in order.',
    steps: ['Make sure tests cover the class', 'Describe what the class needs in an interface with send()', 'Let the constructor accept any object with that interface', 'Hand in the GmailMailer from outside, and run the tests', 'Add a second mailer'],
    why: 'The first four steps change only the structure, and everything works as before. The new mailer is a feature, so it comes last and on its own.',
  },
  {
    kind: 'one', topics: [patterns, coupling],
    prompt: 'How does the Observer pattern change the coupling between an order and the email?',
    options: ['It removes any connection, so that the email never arrives', 'It couples them more tightly, because both must be in one class', 'It changes nothing, because the order still names the email class in its code', 'The order no longer knows the email, but the email knows the order'],
    answer: 3,
    why: 'The dependency is turned around. The stable part, the order, no longer depends on the parts that come and go.',
  },
  {
    kind: 'number', topics: [coupling, refactoring],
    prompt: 'A change to a function means checking all modules that use it, at 15 minutes each. Before refactoring there were 12 of them, and now there are 3. There are 20 such changes a year. How many hours are saved in a year?',
    answer: 45, unit: 'hours',
    why: '9 modules × 15 minutes × 20 = 2,700 minutes. If the refactoring takes two days, it pays off within months, provided that the code really is changed that often.',
  },
  {
    kind: 'sort', topics: [clean, refactoring],
    prompt: 'What is the best cure for each smell?',
    groups: ['Rename', 'Extract a function', 'Delete'],
    items: [['A variable is called data2', 0], ['A function called check() also saves', 0], ['A function has five sections, each with a heading as a comment', 1], ['The same calculation appears in two places', 1], ['A block of code has been commented out for a year', 2]],
    why: 'For check(), an honest name is the least you can do, and splitting it would be better still. Comments used as headings often name the functions that want to be extracted.',
  },
  {
    kind: 'one', topics: [solid, refactoring],
    prompt: 'You extract an interface from a class that has only one implementation and no tests, “for later”. What is the honest assessment?',
    options: ['It is always right, because every class needs an interface', 'It adds something to read, with no benefit so far', 'It is a mistake, since interfaces slow the program down', 'It is a feature, because users can now choose'],
    answer: 1,
    why: 'Interfaces pay off with a second implementation, which may be a fake for a test. If that day comes, modern tools extract one in seconds.',
  },
  {
    kind: 'one', topics: [patterns, clean],
    prompt: 'What is the greatest benefit of calling a class RetryDecorator rather than SmartServiceHelper?',
    options: ['Programs recognize the word Decorator and run such a class faster', 'Longer names are always clearer than shorter ones', 'Readers who know the pattern see how it works and where it fits', 'The name prevents others from changing the class'],
    answer: 2,
    why: 'It tells you two things: it repeats failed calls, and it can be used in place of the wrapped service. “Smart” and “Helper” tell you nothing.',
  },
  {
    kind: 'one', topics: [coupling, solid],
    prompt: 'Two classes use each other. You introduce an interface that one of them defines and the other one implements. What is gained?',
    options: ['The dependency now points in one direction only', 'Both classes can now read each other’s private data', 'The two classes are merged into one by the compiler', 'Neither of the classes needs tests any more'],
    answer: 0,
    why: 'The first class now knows only its own interface, and the circle is broken. Dependency inversion is often used for exactly this.',
  },
  {
    kind: 'many', topics: [solid, clean],
    prompt: 'What does the call createReport(data, true, false, true) suggest?',
    options: ['Nobody can tell what the flags mean without looking it up', 'The function probably does several different jobs', 'Each new variant will add another flag', 'The function is fast, because it can skip parts', 'It follows the open/closed principle'],
    answers: [0, 1, 2],
    why: 'Each flag means an if inside. Several functions with clear names, or an object with named options, would be easier to read and to extend.',
  },
  {
    kind: 'one', topics: [patterns, solid],
    prompt: 'A CachedShop wraps a Shop and remembers prices. For it to be a proper decorator, which principle must hold above all?',
    options: ['Single responsibility, so it may contain only one variable', 'Open/closed, so it must be written before the Shop', 'Interface segregation, so it must leave out some methods', 'Liskov substitution, so it works wherever a Shop is expected'],
    answer: 3,
    why: 'Users of the shop should not notice the wrapper. If prices were suddenly missing or hours old against the promise, it could not take the place of a Shop.',
  },
  {
    kind: 'number', topics: [patterns, coupling],
    prompt: 'A program works with 4 data sources and 5 formats. A separate class for each combination would be 20. How many classes do you need if you separate sources and formats and combine them freely?',
    answer: 9, unit: 'classes',
    why: '4 + 5. If two things vary independently, keep them apart. A sixth format then means one new class instead of four.',
  },
  {
    kind: 'order', topics: [refactoring, clean, coupling],
    prompt: 'You inherit a file with 3,000 lines and have to add a feature. What is a sensible order?',
    steps: ['Find the part that the feature touches', 'Write tests that record what this part does today', 'Clean up names and extract functions in this part', 'Move the part behind a small, clear interface', 'Add the feature there'],
    why: 'You clean only what you need, and leave the other 2,800 lines alone for now. The next feature continues where this one stopped.',
  },
  {
    kind: 'one', topics: [clean, coupling],
    prompt: 'Two functions for delivery and returns share 6 identical lines. The rules come from two different contracts. Should you merge them?',
    options: ['Yes, since identical code must never appear twice', 'Rather not, since they are alike only by chance', 'Yes, with a flag for delivery or returns', 'Yes, but only if both functions are in the same file'],
    answer: 1,
    why: 'DRY is about knowledge. If one contract changes, a merged function would need a flag, then two. Wrongly shared code couples things that have nothing to do with each other.',
  },
  {
    kind: 'one', topics: [refactoring, solid],
    prompt: 'After a refactoring, a subclass throws “not supported” for one method. All tests pass. Why is it still a problem?',
    options: ['Exceptions are slower than normal return values', 'Tests that pass after a refactoring are always wrong', 'Code that expects the parent class may now crash', 'Subclasses must never have methods of their own'],
    answer: 2,
    why: 'No test has called this method through the parent class yet. Passing tests show only what they check. The broken promise remains, waiting for the first caller.',
  },
  {
    kind: 'sort', topics: [patterns],
    prompt: 'All of these wrap something. Which pattern is it?',
    groups: ['Adapter', 'Decorator', 'Facade'],
    items: [['It turns pay(cents) into charge(dollars)', 0], ['It adds a log entry to every call and passes it on', 1], ['It can be stacked several times', 1], ['One method, bookTrip(), controls flight, hotel and car', 2]],
    why: 'Ask what happens to the interface. An Adapter exchanges it, a Decorator keeps it, and a Facade simplifies many into one.',
  },
  {
    kind: 'one', topics: [coupling, patterns, clean],
    prompt: 'The global Config singleton is read in 200 places. Which first step reduces the coupling with little risk?',
    options: ['Hand new or changed classes the values they need', 'Rename the singleton to something friendlier', 'Create a second singleton, so that each serves 100 places', 'Rewrite all 200 places in a single evening'],
    answer: 0,
    why: 'The number then shrinks with each change you make anyway. A new name or a second singleton leaves the hidden dependency as it is.',
  },
  {
    kind: 'many', topics: [clean, coupling, solid, patterns, refactoring],
    prompt: 'A review praises a change. Which reasons are really about code quality?',
    options: ['The next payment method will need no edits to old code', 'The class can be tested without a network', 'The names made the comments unnecessary', 'It uses more patterns than any other file', 'It has the fewest lines in the project'],
    answers: [0, 1, 2],
    why: 'Quality shows in how easily code can be understood, tested and changed. The number of patterns or lines is not a goal in itself.',
  },
]
