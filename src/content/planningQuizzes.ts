import type { Question } from './quiz'

export const requirementsQuiz: Question[] = [
  {
    kind: 'one', prompt: 'A manager says: “We need a button that exports everything to Excel.” What do you ask first?',
    options: ['“Which color should the button have?”', '“Should it be the old or the new Excel format?”', '“What do you do with the file afterwards?”', '“Would you like an export to PDF as well, since we are at it?”'],
    answer: 2,
    why: 'The button is a solution, and you do not know the problem yet. Perhaps the manager only needs one total every Monday, and an email would be better than any button.',
  },
  {
    kind: 'sort', prompt: 'Could two people test this and always agree?',
    groups: ['Yes, it can be tested', 'No, it is too vague'],
    items: [
      ['After three wrong passwords, the account is locked for 10 minutes', 0],
      ['The page can be used with the keyboard alone', 0],
      ['The search is user-friendly', 1],
      ['The system is as secure as possible', 1],
      ['Reports are created in a reasonable time', 1],
    ],
    why: 'Look for words such as friendly, possible or reasonable. Everyone nods, and everyone imagines something different.',
  },
  {
    kind: 'one', prompt: 'Which question tells you most about whether people need a reminder?',
    options: ['“When did you last forget an appointment, and what happened then?”', '“Would you find a reminder useful?”', '“How much do you like reminders, from 1 to 10?”', '“Don’t you agree that everybody forgets an appointment now and then?”'],
    answer: 0,
    why: 'It asks for something that happened. The others invite a friendly yes, which costs nothing and proves nothing.',
  },
  {
    kind: 'sort', prompt: 'Is the requirement functional or non-functional?',
    groups: ['Functional', 'Non-functional'],
    items: [
      ['Customers can cancel up to 24 hours before', 0],
      ['The owner gets a list of all bookings', 0],
      ['The page opens in 2 seconds on a slow connection', 1],
      ['Customer data is stored encrypted', 1],
      ['The service is available 99.9% of the time', 1],
    ],
    why: 'Functional is what the system does, and non-functional is how well. The second kind often decides the architecture, so it should not come up at the end.',
  },
  {
    kind: 'one', prompt: 'You ask the client to sort 40 features. All 40 come back as “must have”. What now?',
    options: ['Build all 40, because the client has decided', 'Choose 20 yourself, and tell nobody', 'Refuse the project, because the client does not understand it', 'Ask what they would launch with if only ten could be ready'],
    answer: 3,
    why: 'Sorting means giving something up, and a limit makes that real. The client knows the business better than you do, so help them to decide and do not decide in secret.',
  },
  {
    kind: 'many', prompt: 'Which of these belong in a good user story?',
    options: ['Who needs it', 'What they want to do', 'Why it helps them', 'The name of the database table', 'The name of the developer who will build it'],
    answers: [0, 1, 2],
    why: 'The reason is what gets left out most often, and it is what lets the team find a simpler solution. Tables and names are decided later.',
  },
  {
    kind: 'one', prompt: 'When is the best time to agree on acceptance criteria for a story?',
    options: ['After the release, once users have tried it', 'Before anybody starts to build it', 'While testing, when you see what was built', 'At the start of the project, for every story that might ever come up'],
    answer: 1,
    why: 'Talking about concrete examples reveals misunderstandings while they are cheap. Doing it for all stories at the start would waste work on many that change or are never built.',
  },
  {
    kind: 'number', prompt: 'Correcting a misunderstanding takes 1 hour in an interview, 10 hours in development and 60 hours after the release. A project has 8 of them. Interviews find 6 early, development finds 1, and 1 gets through. How many hours do the corrections take?',
    answer: 76, unit: 'hours',
    why: '6 × 1 + 1 × 10 + 1 × 60. The single one that got through costs more than all the others together. If all eight got through, it would be 480 hours.',
  },
]

export const estimationQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'Is it an estimate, a target or a commitment?',
    groups: ['Estimate', 'Target', 'Commitment'],
    items: [
      ['“Probably between 4 and 7 weeks”', 0],
      ['“It would be great to have it for the trade fair”', 1],
      ['“You will have it on 1 May, and we have signed for it”', 2],
    ],
    why: 'All three are useful, as long as nobody mixes them up. A wish does not become more likely because someone writes it into the plan.',
  },
  {
    kind: 'one', prompt: 'Ten tasks most likely take 3 days each. Why is 30 days probably too low?',
    options: ['Because developers always guess too low on purpose', 'Because ten tasks need nine breaks in between', 'Because 3 days is the average, and averages cannot be added up', 'Because tasks can run over by far more than they can finish early'],
    answer: 3,
    why: 'A task of 3 days can save at most 3, but it can lose 10. So the average is above the most likely value. Averages, by the way, may be added up. Most likely values may not.',
  },
  {
    kind: 'number', prompt: 'Three-point estimate: 2 days at best, 4 days most likely and 12 days at worst. A common formula is (best + 4 × likely + worst) ÷ 6. What does it give?',
    answer: 5, unit: 'days',
    why: '(2 + 16 + 12) ÷ 6 = 5. It is higher than the most likely value, because the bad case is much further away than the good one.',
  },
  {
    kind: 'one', prompt: 'In planning poker, four people show 3, 3, 2 and 13. What is the best next step?',
    options: ['Take the average, which is about 5', 'Take the 3, because most people chose it', 'Ask the person with 13 what they have in mind', 'Take the 13, because it is always safer to be careful'],
    answer: 2,
    why: 'Maybe they know that the old payment system is involved, or maybe they misunderstood the task. Both are worth more than any number. The talk is the point of the game.',
  },
  {
    kind: 'one', prompt: 'Your estimate is 12 weeks. The manager says: “Make it 8.” Which answer is professional?',
    options: ['“Fine, then 8 weeks. We will manage somehow.”', '“In 8 weeks, you can have search and payment, without the reports.”', '“Estimates are facts, so there is nothing we could discuss here.”', '“Then I will say 16 next time, so that we end up with 12.”'],
    answer: 1,
    why: 'The work stays the same, but its scope can change. The first answer only moves the bad news to week 8, and the last one ruins the trust in every later number.',
  },
  {
    kind: 'many', prompt: 'Which steps really make an estimate more reliable?',
    options: ['Compare it with what similar tasks took', 'Split large tasks into small ones', 'Try out the unknown part for a day', 'Write it with two decimal places', 'Ask for it again, more firmly'],
    answers: [0, 1, 2],
    why: 'The first three add knowledge. “17.25 days” only looks more exact, and pressure changes the number but not the work.',
  },
  {
    kind: 'one', prompt: 'A project is three weeks late, with six weeks to go. The manager adds four new developers. What will probably happen first?',
    options: ['Work slows down, because the old team has to explain everything', 'The project is on time again, because there are more hands', 'Nothing, because new people do not touch the code at first', 'The quality improves, since more people look at it from the first day'],
    answer: 0,
    why: 'New people need weeks to become useful, and they take time from those who know the system. With more people, there is also more to coordinate. This is Brooks’s law.',
  },
  {
    kind: 'order', prompt: 'You have to give a date for a project with one completely unknown part. Put the steps in order.',
    steps: ['Split the project into tasks', 'Find the task with the greatest uncertainty', 'Try it out for a day', 'Estimate again with what you have learned', 'Name a date together with its probability'],
    why: 'The experiment comes before the promise, because it is cheap and changes the result most. Once you have promised, the knowledge comes too late.',
  },
]

export const agileQuiz: Question[] = [
  {
    kind: 'one', prompt: 'At the end of a sprint, five items are “almost done”, and none can be used. What would you change first?',
    options: ['Count each item as 80% finished in the report', 'Make the sprints longer, so that all five can be finished', 'Work on fewer items at the same time', 'Give each developer an item of their own, so that nobody has to wait'],
    answer: 2,
    why: 'If several people finish one item together, something usable exists. One item each is exactly how five half-done things come about. A longer sprint only delays the news.',
  },
  {
    kind: 'sort', prompt: 'In which Scrum meeting does this belong?',
    groups: ['Sprint planning', 'Daily scrum', 'Sprint review', 'Retrospective'],
    items: [
      ['“What is the goal for the next two weeks?”', 0],
      ['“I am stuck on the login. Who can help me today?”', 1],
      ['“Users do not find the new search. Let us change the backlog.”', 2],
      ['“Our reviews take too long. How can we improve that?”', 3],
    ],
    why: 'The review is about the product, and the retrospective about how the team works. The daily scrum is for the team’s plan for today, not a report to a boss.',
  },
  {
    kind: 'one', prompt: 'Who decides the order of the product backlog in Scrum?',
    options: ['The product owner', 'The scrum master, after talking to each developer', 'The developer with the most experience', 'The customers, by a vote in the review'],
    answer: 0,
    why: 'One person is responsible, so that there is one answer. Of course they listen to customers and developers. How the work gets done is up to the developers.',
  },
  {
    kind: 'number', prompt: 'A team finished 18, 25, 20 and 21 points in the last four sprints. The backlog for a release has 126 points. If they go on at their average speed, how many sprints will it take?',
    answer: 6, unit: 'sprints',
    why: 'The average is 21, and 126 ÷ 21 = 6. It is a forecast and not a promise, and the backlog will probably change as well.',
  },
  {
    kind: 'one', prompt: 'Team A finishes 40 points in a sprint, and team B 20. A manager wants to know why B is so slow. What do you say?',
    options: ['Team B should work longer days until it reaches 40', 'Team B needs a stricter scrum master who checks the tasks every day', 'Team A should lend two people to team B', 'Each team counts points in its own way, so this says nothing'],
    answer: 3,
    why: 'Points are a private unit. If they are used for judging, the numbers will rise and the work will not. Compare what reaches the users.',
  },
  {
    kind: 'many', prompt: 'Which statements fit agile work?',
    options: ['A plan may change when you learn something', 'Working software is shown to users early', 'The next sprint is planned in more detail than the next year', 'Documentation is forbidden', 'There is no need to agree on goals'],
    answers: [0, 1, 2],
    why: 'The agile manifesto values working software more than comprehensive documentation. That does not mean that there is none. Without goals, nobody could tell whether a sprint was a success.',
  },
  {
    kind: 'one', prompt: 'For which project is a complete plan at the start most reasonable?',
    options: ['A new app for a market that nobody knows yet', 'The hundredth identical installation of a known system', 'A game that has to be fun', 'A website whose users you have not met so far'],
    answer: 1,
    why: 'When you know the work and nothing will surprise you, there is little to learn on the way. Small steps with feedback pay off where the right result is still unknown.',
  },
  {
    kind: 'one', prompt: 'In the middle of a sprint, a director wants a new report at once. How should it be handled?',
    options: ['Start it right away, next to everything that is already in progress', 'Tell the director that nothing can change until next year', 'The product owner judges how urgent it is, and what would have to wait', 'A developer builds it in secret in the evening'],
    answer: 2,
    why: 'Usually it can wait for the next sprint, which starts soon. If it is truly urgent, something else has to go, and that is decided openly. Simply adding it means that less gets finished.',
  },
]

export const debtQuiz: Question[] = [
  {
    kind: 'one', prompt: 'Four files are in bad shape. Your time is enough for one. Which one do you clean up?',
    options: ['The one with the longest functions, not touched for three years', 'The one that is changed every week and often causes bugs', 'The one with the most warnings, which will be removed next month', 'The oldest one, because debt grows on its own with the years'],
    answer: 1,
    why: 'Interest is paid when you work with the code. A file that nobody touches costs nothing, however ugly it is.',
  },
  {
    kind: 'sort', prompt: 'Is it a sensible loan or simply bad work?',
    groups: ['A sensible loan', 'Bad work'],
    items: [
      ['Fixed texts for the demo on Friday, with a task to replace them on Monday', 0],
      ['One language only, to find out first whether anybody wants the product', 0],
      ['No tests, because tests are boring', 1],
      ['The same code copied six times, and nobody was told', 1],
    ],
    why: 'A loan has a reason, is known to the team and has a plan for paying it back. Without these, it is not a decision.',
  },
  {
    kind: 'number', prompt: 'Cleaning up takes 6 days. Afterwards, each new payment method takes 2 days instead of 5. After how many payment methods has the work paid off?',
    answer: 2, unit: 'payment methods',
    why: 'Each one saves 3 days, so two of them save the 6 days. If you expect only one more, leave it. If you expect ten, start tomorrow.',
  },
  {
    kind: 'one', prompt: 'Which sentence is most likely to convince a manager to give you time for cleaning up?',
    options: ['“Every change to the checkout takes a week. It could be a day.”', '“The code of the checkout is a mess, and nobody enjoys it.”', '“Every good company cleans up its code now and then.”', '“We would like to use the newest version of our favorite library.”'],
    answer: 0,
    why: 'It speaks about time and customers. That can be compared with other work. Whether the code is pleasant is important to you, but it does not help anyone decide.',
  },
  {
    kind: 'many', prompt: 'Which are typical signs of a lot of technical debt?',
    options: ['Similar features take longer and longer to build', 'Repairing one bug causes another', 'Everyone avoids one certain file', 'The program has many users', 'The code is reviewed before every merge'],
    answers: [0, 1, 2],
    why: 'Debt shows in how the work feels. Many users are a sign of success, and reviews are one of the ways to keep debt small.',
  },
  {
    kind: 'one', prompt: 'The team wants to rewrite the whole system from scratch, which should take a year. What is the greatest risk?',
    options: ['The new code will have a different style from the old code', 'The old system will run faster than before', 'For a year there is nothing new, and forgotten rules come back as bugs', 'The developers will learn too many new things at the same time'],
    answer: 2,
    why: 'The old code holds many small lessons that nobody wrote down. If you replace it piece by piece, each part proves itself with real users, and you can stop at any time.',
  },
  {
    kind: 'order', prompt: 'You are about to add a feature to a messy part of the code. Put the steps in order.',
    steps: ['Write tests for what the part does today', 'Tidy up the place where the feature will go', 'Run the tests, and merge the cleanup', 'Add the feature'],
    why: 'First make the change easy, then make the easy change. Keeping the cleanup separate shows that it did not change any behavior.',
  },
  {
    kind: 'one', prompt: 'A startup writes clean, complete code for everything, including three ideas that may be dropped next month. What do you think?',
    options: ['Right, because debt must be avoided in every situation', 'Right, because clean code never takes longer to write', 'Wrong, because young companies have no use for tests', 'It pays in advance for code that may never be changed again'],
    answer: 3,
    why: 'Quality pays off when the code lives on. For an experiment, a cheap version is often the better choice, as long as it is really thrown away or rebuilt after it has worked.',
  },
]
