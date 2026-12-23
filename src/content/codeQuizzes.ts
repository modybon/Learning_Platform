import type { Question } from './quiz'

export const cleanCodeQuiz: Question[] = [
  {
    kind: 'one', prompt: 'Which name tells the reader most about this value?',
    detail: 'const x = lastLogin.daysUntil(today)',
    options: ['days', 'loginDataValue', 'daysSinceLastLogin', 'numberOfDaysAsInteger'],
    answer: 2,
    why: 'It says what is counted and from when. The longest name is not the best: “as integer” adds nothing a reader wonders about, and “data” and “value” fit everything.',
  },
  {
    kind: 'sort', prompt: 'Should these comments stay?',
    groups: ['Keep it', 'Delete it'],
    items: [
      ['// The partner’s API counts months from 0', 0],
      ['// Must run before the invoice is sent, see law §14', 0],
      ['// loop over all users', 1],
      ['// end of function', 1],
      ['// changed by Tom on 3 May', 1],
    ],
    why: 'The first two tell you something the code cannot. The others repeat the code or record history, which version control does better.',
  },
  {
    kind: 'one', prompt: 'The tax rate and the staff discount are both 20%. A developer replaces both by one constant, TWENTY_PERCENT. What do you think of it?',
    options: [
      'Good, because every number should appear only once in a program',
      'Good, because constants are faster than bare numbers in the code',
      'Bad, because constants should be used only for text',
      'Bad, because the two will change for different reasons',
    ],
    answer: 3,
    why: 'When the tax changes, the staff discount would change with it. The name also only repeats the number. TAX_RATE and STAFF_DISCOUNT say what they mean.',
  },
  {
    kind: 'number', prompt: 'A rule is copied to 6 places. In each place, a developer who changes the rule remembers it with a probability of 90%. In what percentage of changes are all 6 updated? Round to a whole number.',
    answer: 53, unit: '%',
    why: '0.9 to the power of 6 is 0.53. Nearly every second change leaves a contradiction behind. With a single place, there is nothing to forget.',
  },
  {
    kind: 'one', prompt: 'What is the main problem with this function?',
    detail: 'function getUser(id) {\n  const user = db.find(id)\n  user.lastSeen = now()\n  db.save(user)\n  return user\n}',
    options: ['It should return only the name of the user', 'It changes data, although its name promises only reading', 'It uses the database, which functions like this one should never do', 'It has more than three lines and must be split'],
    answer: 1,
    why: 'Someone who calls getUser for a report would mark everyone as recently seen. Either split it in two or say so in the name.',
  },
  {
    kind: 'many', prompt: 'Which changes make this easier to read, without changing what it does?',
    detail: 'function f(u) {\n  if (u) {\n    if (u.active) {\n      if (u.age >= 18) { sendOffer(u) }\n    }\n  }\n}',
    options: ['Return early if there is no user', 'Give 18 a name such as ADULT_AGE', 'Rename f to sendOfferToAdult', 'Put everything on one line', 'Leave out the check for active users'],
    answers: [0, 1, 2],
    why: 'Shorter is not the same as clearer, so the single line does not help. Leaving out a check changes what the function does.',
  },
  {
    kind: 'order', prompt: 'You find a confusing line with a long comment that explains it. What is a sensible order of steps?',
    steps: ['Understand what the line does', 'Check that tests cover it', 'Rename or extract it, so that it explains itself', 'Run the tests again', 'Delete the comment, if it no longer adds anything'],
    why: 'The comment goes last, because it helps you until the code can speak for itself. If it also gives a reason, that part should stay.',
  },
  {
    kind: 'one', prompt: 'When is a function too long?',
    options: ['When you cannot describe what it does without “and then”', 'When it has more than 20 lines, since that is the official limit', 'When it is called from more than one place', 'When it contains a loop as well as a condition'],
    answer: 0,
    why: 'What counts is the number of jobs. Twenty plain lines that do one thing can be fine, and ten lines with three jobs are not. Counting lines is only a hint.',
  },
]

export const couplingQuiz: Question[] = [
  {
    kind: 'one', prompt: 'A module called “Helpers” contains date formatting, tax rules and image scaling. Half of the program uses it. How do you describe it?',
    options: ['High cohesion, because all helpers are in one place', 'Low cohesion, and many parts are coupled to it', 'Low coupling, because it uses no other module', 'High cohesion and low coupling, as it should be'],
    answer: 1,
    why: 'Its contents have nothing in common except that nobody knew where to put them. Since everyone depends on it, a change for the tax can disturb the images.',
  },
  {
    kind: 'number', prompt: 'If every one of 8 modules may depend on every other, how many pairs can influence each other?',
    answer: 28, unit: 'pairs',
    why: '8 × 7 / 2. With 16 modules it would be 120. This is why a program without clear borders becomes more than twice as hard to change when it doubles.',
  },
  {
    kind: 'sort', prompt: 'How tightly does this couple the caller to the other part?',
    groups: ['Loosely', 'Tightly'],
    items: [
      ['const total = cart.total()', 0],
      ['sendMail(address, text)', 0],
      ['cart.items[0].priceField = 5', 1],
      ['Reading the global variable currentUser', 1],
      ['save(data, true, false, true)', 1],
    ],
    why: 'The first two pass and receive plain values. The others reach into private data, depend on hidden state, or steer the inner workings of the other part with flags.',
  },
  {
    kind: 'one', prompt: 'Which change to a function affects its callers, even if they rely only on its interface?',
    options: ['It now finds the result with a faster method', 'Its inner variables have better names', 'It now returns cents instead of dollars', 'It is moved to a different line in the same file'],
    answer: 2,
    why: 'The unit is part of the promise. Hiding the inside protects callers from changes inside, but not from a changed promise. That needs a new name, or a careful move of all callers.',
  },
  {
    kind: 'one', prompt: 'Orders needs Customers, to print the address. Customers needs Orders, to show the last purchase. What is a clean way out?',
    options: [
      'Copy the code that each of them needs from the other, so that each has its own version',
      'Make all functions of both modules public',
      'Load both modules at the same time, in one step',
      'Let a third part, the customer page, ask both and combine the results',
    ],
    answer: 3,
    why: 'Neither module needs to know the other any more. Copying would put the same rule in two places, and making everything public ties them even closer together.',
  },
  {
    kind: 'many', prompt: 'What are signs of coupling that is too tight?',
    options: ['A small change regularly touches many files', 'You cannot test a class without starting the database', 'Two teams keep changing the same files', 'A module has several functions', 'Modules pass values to each other'],
    answers: [0, 1, 2],
    why: 'You notice coupling in your daily work: when changing, testing and working in parallel. Several functions in a module and values passed between modules are perfectly normal.',
  },
  {
    kind: 'one', prompt: 'A colleague puts all code into a single module: “now there is no coupling between modules”. What do you answer?',
    options: ['The coupling is still there, just no longer visible', 'That is right, and it is the best structure for large programs', 'That is right, but the program will run more slowly', 'It is not possible, since each module holds one class'],
    answer: 0,
    why: 'The functions depend on each other as before. What is lost are the borders that told you which of them do. The aim is a good balance, and not the number zero.',
  },
  {
    kind: 'order', prompt: 'You want to split a tangled module into two. What is a safe order?',
    steps: ['Note which functions work on the same data', 'Decide on the border and on what each side promises', 'Move one function and repair its callers', 'Run the tests', 'Repeat until the border is clean', 'Make everything private that nobody outside needs'],
    why: 'Look at what belongs together before you move anything. Going one function at a time keeps the program working all along.',
  },
]

export const solidQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Which principle does each example break?',
    groups: ['Single responsibility', 'Open/closed', 'Liskov substitution', 'Interface segregation', 'Dependency inversion'],
    items: [
      ['A User class also sends emails and draws charts', 0],
      ['Each new file type means another “else if” in five places', 1],
      ['Square extends Rectangle, but setting the width changes the height too', 2],
      ['A robot worker has to implement eat(), because the Worker interface demands it', 3],
      ['The report class creates its own database connection', 4],
    ],
    why: 'It helps to ask what hurts: too many jobs, editing old code for new cases, a subclass that surprises, methods nobody needs, or a detail that cannot be replaced.',
  },
  {
    kind: 'one', prompt: 'A test for the Checkout class should not send real emails. What does dependency injection change?',
    options: ['Checkout sends emails only on weekdays', 'Checkout finds out by itself whether a test is running at the moment', 'Checkout gets the mailer from outside, so a test can pass a fake', 'Checkout no longer needs a mailer at all'],
    answer: 2,
    why: 'The class says what it needs, and whoever creates it decides what it gets. An “if we are testing” inside the class would mix test code into the real program.',
  },
  {
    kind: 'one', prompt: 'Rectangle promises: “setting the width leaves the height alone”. Square extends Rectangle and always changes both. Where does this cause trouble?',
    options: ['In code that works with rectangles and is given a square', 'In code that creates squares and never changes them', 'Only when a square is drawn on the screen', 'Nowhere, because in mathematics a square really is a rectangle'],
    answer: 0,
    why: 'In mathematics a square is a rectangle. In code, what matters is behavior. Someone who sets the width to 5 and the height to 4 expects an area of 20 and gets 16.',
  },
  {
    kind: 'many', prompt: 'A shop has one class for each payment method, all with charge(amount). PayPal is added. What has to be done?',
    options: ['Write a PayPal class with charge(amount)', 'Register it where the methods are listed', 'Write tests for the new class', 'Edit the classes for card and invoice', 'Add an “if PayPal” to the checkout'],
    answers: [0, 1, 2],
    why: 'New behavior comes as new code. One place has to know that PayPal exists, usually a list or a factory, but the checkout and the other methods stay as they are.',
  },
  {
    kind: 'number', prompt: 'A program supports 4 payment methods. In 5 functions, an if chain tells them apart. A fifth method is added. How many existing functions have to be edited?',
    answer: 5, unit: 'functions',
    why: 'One for each chain. If you forget one, the mistake appears only when a customer uses it. With one class for each method, the answer would be close to zero.',
  },
  {
    kind: 'one', prompt: 'What does “one reason to change” mean?',
    options: ['A class may be changed only once a year', 'A class should have exactly one method that others can call', 'Only one developer may work on a class', 'Requests for changes come from one side, such as accounting'],
    answer: 3,
    why: 'If accounting and design both ask for changes in the same class, one can break what the other needs. The number of methods does not matter, as long as they serve one purpose.',
  },
  {
    kind: 'one', prompt: 'A small script renames photos. A colleague wants interfaces, a factory and dependency injection for it. What is a good reply?',
    options: ['Yes, since SOLID applies to all programs of any size', 'Not now, since nothing varies yet and it would only be harder to read', 'Yes, because the script will run faster with interfaces and without direct calls', 'No, because interfaces are allowed only in large companies'],
    answer: 1,
    why: 'The principles make change cheaper and reading a little more expensive. Without expected changes you only pay. They can still be added when a second case turns up.',
  },
  {
    kind: 'one', prompt: 'Which of these subclasses respects the Liskov principle?',
    detail: 'class Storage {\n  // Saves the text. Any length is allowed.\n  save(text) { ... }\n}',
    options: ['One that saves only texts of up to 100 characters', 'One that throws an error at the weekend', 'One that also writes a log entry when saving', 'One whose save() does nothing at all'],
    answer: 2,
    why: 'Doing more is fine, as long as everything promised still happens. Allowing less, refusing or silently doing nothing breaks code that relied on Storage.',
  },
]

export const patternsQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Which pattern solves which problem?',
    groups: ['Strategy', 'Decorator', 'Observer', 'Adapter'],
    items: [
      ['Customers choose between three ways to calculate a discount', 0],
      ['Every call to a service should be logged, without editing the service', 1],
      ['Several parts of a screen should update when the temperature changes', 2],
      ['A library expects XML, but your program produces JSON', 3],
      ['A map offers routes for cars, bicycles and walking', 0],
    ],
    why: 'Look for the kind of problem: exchange a method, add behavior, tell others, or translate.',
  },
  {
    kind: 'one', prompt: 'What is the difference between a Decorator and an Adapter? Both wrap an object.',
    options: [
      'A Decorator wraps one object, and an Adapter always wraps several',
      'A Decorator is for user interfaces, and an Adapter is for databases',
      'A Decorator is created first, and an Adapter is added at the end',
      'A Decorator keeps the interface, and an Adapter changes it',
    ],
    answer: 3,
    why: 'Because the interface stays the same, decorators can be stacked. An adapter is there precisely because the interface does not fit.',
  },
  {
    kind: 'one', prompt: 'A text goes through this object. What reaches the disk?',
    detail: 'const file = new Encrypted(new Compressed(new File("a.txt")))\nfile.save(text)   // the outermost layer works first',
    options: ['A small, encrypted file', 'An encrypted file of nearly full size', 'A small file that everyone can read', 'An error, because only one layer is allowed'],
    answer: 1,
    why: 'The text is encrypted first and then looks random, so compressing achieves nothing. The other order, Compressed(Encrypted(File)), gives a small and secret file.',
  },
  {
    kind: 'one', prompt: 'With the Observer pattern, placing an order suddenly takes 5 seconds. What is a likely cause?',
    options: ['One of the listeners is slow, and the order waits for each of them', 'The order has to look up all possible listeners in the database', 'Observers always run only every five seconds', 'The Order class contains one if too many for each of its listeners'],
    answer: 0,
    why: 'In the simple form, the listeners are called one after the other. You no longer see in the Order class who is listening, and that is the price of loose coupling. Slow work belongs in a queue.',
  },
  {
    kind: 'many', prompt: 'What are good reasons to be careful with a Singleton?',
    options: ['Tests influence each other through its state', 'Classes depend on it without showing it from outside', 'It is hard to replace by a fake', 'It uses twice as much memory', 'It can never be changed again'],
    answers: [0, 1, 2],
    why: 'It is a global variable. If only one object should exist, you can also create it once and hand it to whoever needs it.',
  },
  {
    kind: 'number', prompt: 'A coffee can have milk, sugar, cream and syrup, each once or not at all. With one subclass for each possible combination, including the plain coffee, how many classes would you need?',
    answer: 16, unit: 'classes',
    why: '2 × 2 × 2 × 2. With decorators you need one class for coffee and one for each extra, five in all, and you combine them while the program runs.',
  },
  {
    kind: 'one', prompt: 'A colleague has just read about patterns and wants a Strategy for an if with two cases that has not changed for years. What do you advise?',
    options: ['Use it, because patterns are always better than an if', 'Use an Observer instead, which has fewer classes', 'Keep the if, because it is easy to read and nothing varies', 'Remove the if, because conditions are bad style'],
    answer: 2,
    why: 'A pattern pays off when it removes a real difficulty. Here it would replace two readable lines by an interface and two classes.',
  },
  {
    kind: 'order', prompt: 'The shop moves to a new payment service with a different interface. Put the steps in a sensible order.',
    steps: ['Write down which interface the shop already uses', 'Write an adapter that offers it and calls the new service', 'Test the adapter alone', 'Hand the adapter to the shop instead of the old service', 'Remove the old service'],
    why: 'The interface of the shop leads, and not that of the new service. The rest of the program does not notice the change, and you can go back until the last step.',
  },
]

export const refactoringQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Is this refactoring?',
    groups: ['Refactoring', 'Something else'],
    items: [
      ['Renaming a variable everywhere', 0],
      ['Splitting a long function in two', 0],
      ['Correcting a wrong discount', 1],
      ['Adding a button for exports', 1],
      ['Showing a clearer error message to users', 1],
    ],
    why: 'Ask whether anybody could notice it from outside. A better error message is an improvement, but it changes what users see.',
  },
  {
    kind: 'one', prompt: 'You must refactor old code that has no tests. What comes first?',
    options: ['Rewrite it from scratch, since old code cannot be saved', 'Write tests for what it should ideally do', 'Refactor carefully and add the tests at the end', 'Write tests that record what it does today'],
    answer: 3,
    why: 'These characterization tests show you whether you have changed anything. Some odd behavior may be a bug, but someone may also rely on it. Decide about that separately.',
  },
  {
    kind: 'number', prompt: 'You take 16 steps without testing, and then the tests fail. One step is to blame. You check by halving: go to the middle and test. How many test runs do you need at most to find the step?',
    answer: 4, unit: 'test runs',
    why: '16, 8, 4, 2, 1. Halving helps a lot, and version control can even do it for you. With a test after every step, you would have known at once.',
  },
  {
    kind: 'one', prompt: 'A pull request contains a new feature, 40 renamed files and a bug fix. What is the best request to its author?',
    options: ['Split it into three, with the renaming on its own', 'Add a longer description of all the changes', 'Undo the renaming, because names do not matter', 'Merge it quickly, before others change the same files'],
    answer: 0,
    why: 'The few interesting lines are hidden among hundreds of harmless ones. Apart, the renaming can be checked in a minute and the rest with full attention.',
  },
  {
    kind: 'one', prompt: 'Which code should you refactor first?',
    options: ['The ugliest file, even if nobody has touched it for years', 'The newest file, because you still remember it', 'Messy code that you have to change again and again', 'The longest file, because it holds the most lines'],
    answer: 2,
    why: 'Cleaning pays off each time somebody works with the code. Ugly code that runs and rests costs nothing.',
  },
  {
    kind: 'many', prompt: 'Which of these are code smells?',
    options: ['The same five lines appear in four files', 'A function takes nine parameters', 'A method uses mostly the data of another class', 'A function has only three lines', 'A class has a test'],
    answers: [0, 1, 2],
    why: 'A smell is a hint and not a proof. It tells you where to look. Short functions and tests are usually good signs.',
  },
  {
    kind: 'order', prompt: 'A feature does not fit into the current structure. Put the steps in order.',
    steps: ['Make sure that the existing tests pass', 'Refactor in small steps until the feature fits in', 'Save this as a separate commit', 'Add the feature with its own tests', 'Save the feature as another commit'],
    why: 'Make the change easy, then make the easy change. If something goes wrong later, you can undo the feature and keep the cleaner structure.',
  },
  {
    kind: 'one', prompt: 'A team wants to rewrite its ten-year-old program completely, in twelve months. What is the greatest risk?',
    options: ['The new program will need more memory than the old one', 'Many special cases in the old code are known to nobody, and get lost', 'Developers will forget how the old programming language works before they finish', 'The old program will stop working on the day the rewrite begins'],
    answer: 1,
    why: 'Strange lines are often repairs for real problems. Meanwhile the old version must be maintained too. Replacing one part at a time brings the benefits sooner and with less risk.',
  },
]
