import type { TestQuestion } from './tests'

const requirements = 'requirements'
const estimation = 'estimation'
const agile = 'agile-and-scrum'
const debt = 'technical-debt'

export const planning: TestQuestion[] = [
  {
    kind: 'sort', topics: [requirements, estimation, agile, debt],
    prompt: 'Which question does each sentence answer?',
    groups: ['What is needed?', 'How long will it take?', 'In which steps do we work?', 'What do shortcuts cost us?'],
    items: [
      ['“Half of the customers still call us”', 0],
      ['“10 to 14 days, most likely 11”', 1],
      ['“First the booking, then we show it to the salon”', 2],
      ['“Each new service takes a week, because the prices are copied everywhere”', 3],
    ],
    why: 'They are the four topics of this module. In a real project they depend on each other: unclear needs make bad estimates, and debt makes all later estimates larger.',
  },
  {
    kind: 'one', topics: [requirements, agile],
    prompt: 'If an agile team shows its work every two weeks, why should it still talk to users beforehand?',
    options: ['Because Scrum forbids changes after the first sprint', 'Because even two weeks are too long to spend on the wrong thing', 'Because users are not allowed to speak in the review', 'Because the whole backlog must be complete before the first sprint begins'],
    answer: 1,
    why: 'Feedback corrects your course, but a good start saves whole sprints. In the lab, a few good questions revealed four needs before anything was built.',
  },
  {
    kind: 'one', topics: [estimation, debt],
    prompt: 'Similar features took 3 days a year ago and take 8 days now. The team is the same. What should the next estimate be based on?',
    options: ['3 days, because the work itself has not changed', 'The average of 5.5 days, to be fair to both numbers', '3 days, together with the request to work faster', '8 days, together with a look at why it has grown'],
    answer: 3,
    why: 'Recent experience is the best guide. The growth itself is a sign of technical debt, and it gives you a strong argument: 5 extra days for every feature.',
  },
  {
    kind: 'one', topics: [estimation, agile],
    prompt: 'What makes velocity better for forecasts than asking everyone for a number of days?',
    options: ['It is based on what the team really finished', 'It can be compared between teams and companies', 'It never changes, so that plans stay valid for years', 'It counts work that was started, and not only what was finished'],
    answer: 0,
    why: 'Interruptions, meetings and surprises are already part of it. It counts only finished work, and it belongs to one team.',
  },
  {
    kind: 'many', topics: [agile, debt],
    prompt: 'How can an agile team keep its technical debt under control?',
    options: ['Make tests part of the definition of done', 'Put debt into the backlog, together with its cost', 'Clean up small things while working on a feature', 'Ignore it, since the plan changes anyway', 'Wait for one large cleanup at the end of the project'],
    answers: [0, 1, 2],
    why: 'Short sprints tempt people to take shortcuts. Quality has to be part of “done”, or every sprint leaves something behind. The large cleanup at the end usually never comes.',
  },
  {
    kind: 'number', topics: [estimation, requirements],
    prompt: 'Must-haves need 34 days, should-haves 16 and could-haves 20. The team has 12 weeks with 5 days each, and keeps 25% of them for surprises. How many days are left for could-haves, if everything more important is done?',
    answer: 0, unit: 'days',
    why: 'There are 60 days, and 45 after the reserve. The must-haves leave 11, which is not even enough for all should-haves. Better to say that today than in week 11.',
  },
  {
    kind: 'order', topics: [requirements, estimation, agile],
    prompt: 'A new wish arrives. Put the steps in a sensible order.',
    steps: ['Find out which problem is behind it', 'Agree on how to tell that it is solved', 'Estimate the effort', 'Give it a place in the backlog', 'Build it in a sprint', 'Show it to the people who asked for it'],
    why: 'You cannot estimate what you have not understood, and you cannot order what you have not estimated. At the end, the circle closes with the people from the first step.',
  },
  {
    kind: 'one', topics: [requirements, estimation],
    prompt: 'You are asked to estimate “a modern dashboard” until noon. What is the most useful answer?',
    options: ['“10 days”, because any number is better than none', '“That cannot be estimated, so we will not do it”', '“Between 3 and 40 days. Tell me who needs it for what, and I can be more exact.”', '“17.5 days, calculated with a buffer of 25% on top”'],
    answer: 2,
    why: 'The wide range is honest, and it shows what is missing. A single number would soon be treated as a promise, although nobody knows yet what a dashboard means here.',
  },
  {
    kind: 'one', topics: [debt, requirements],
    prompt: 'A feature was built well, but nobody uses it. Is this technical debt?',
    options: ['Not in the first place, but it still has to be maintained', 'Yes, because every mistake in a project is technical debt', 'No, and it costs nothing, since nobody uses it', 'Yes, and the best solution is to write more tests for it'],
    answer: 0,
    why: 'The mistake was made with the requirements. The code can be fine, and still it has to be updated, tested and understood for years. Remove it if it really is of no use.',
  },
  {
    kind: 'sort', topics: [requirements, agile, debt],
    prompt: 'Which habit would have helped most?',
    groups: ['Better questions', 'Earlier feedback', 'Paying back in time'],
    items: [
      ['Nobody had mentioned that Anna works only two days a week', 0],
      ['After a year of building, users wanted something else', 1],
      ['The shortcut for last year’s trade fair now slows down every change', 2],
    ],
    why: 'The first can be learned in an interview. The second shows only when people use something real. The third was a sensible loan that nobody paid back.',
  },
  {
    kind: 'one', topics: [estimation, debt, agile],
    prompt: 'The date is fixed, and the work does not fit. Which way out does the least harm?',
    options: ['Leave out the tests, because users do not see them', 'Deliver fewer features, and choose them by value', 'Tell the team to believe in the date', 'Add people two weeks before the end, as many as you can find'],
    answer: 1,
    why: 'Scope is the one thing you can reduce openly and in small pieces. Leaving out tests is a loan with high interest, and new people need explanations first.',
  },
  {
    kind: 'number', topics: [agile, estimation],
    prompt: 'A release has 90 points. The team finishes 15 points a sprint, but in each sprint 5 points of new wishes are added. After how many sprints is everything done?',
    answer: 9, unit: 'sprints',
    why: 'The rest shrinks by only 10 points in each sprint. Without new wishes, it would be 6. If something is added, ask at once what can be left out.',
  },
  {
    kind: 'one', topics: [requirements],
    prompt: 'Which sentence describes a need, and not a solution?',
    options: ['“The list needs a filter with five checkboxes”', '“Data is stored in a graph database”', '“There is a large green button at the top right”', '“Staff find a booking while the customer is on the phone”'],
    answer: 3,
    why: 'It leaves open whether a search, a filter or something else is best. It can also be tested: ask someone to find a booking during a call.',
  },
  {
    kind: 'one', topics: [estimation],
    prompt: 'Three projects took 50% longer than planned. The team estimates 20 days for the next, similar one. What is the most honest forecast?',
    options: ['20 days, because this time everyone is motivated', '10 days, since the team has more practice now', 'About 30 days', 'No forecast, because the past says nothing about the future'],
    answer: 2,
    why: 'Three times the same factor is a pattern. Your own past corrects your optimism better than good intentions do. Then find out where the extra half comes from.',
  },
  {
    kind: 'one', topics: [agile],
    prompt: 'A team has sprints, daily meetings and a board. The full plan for the year was fixed in January and may not be changed. Is the team agile?',
    options: ['Yes, because it follows all the meetings', 'No, because nothing they learn can change what they do next', 'Yes, as long as each sprint has exactly two weeks', 'No, because agile teams are not allowed to use a board'],
    answer: 1,
    why: 'The meetings exist so that the team can adapt. Without that, they are only appointments. It is like looking at a map without being allowed to turn.',
  },
  {
    kind: 'one', topics: [debt],
    prompt: 'Which comparison describes the “interest” of technical debt?',
    options: ['The time it takes to clean up the code one day', 'The money for the tools that find bad code', 'The extra time that every change takes until then', 'The loss of value when the program gets older on the market'],
    answer: 2,
    why: 'Cleaning up is paying back the loan. Interest is what you pay for as long as you do not. It is easily overlooked, because it hides in every ordinary task.',
  },
  {
    kind: 'many', topics: [requirements, estimation, agile],
    prompt: 'You have 3 weeks to find out whether an idea for an app is any good. What fits?',
    options: ['Talk to ten possible users about their last week', 'Build only the one part that the idea depends on', 'Show a sketch that people can click through', 'Write a full specification with 200 requirements', 'Estimate all features for the next two years'],
    answers: [0, 1, 2],
    why: 'You want to learn as much as possible for as little work as possible. The last two describe in detail something that may never exist.',
  },
  {
    kind: 'one', topics: [debt, estimation],
    prompt: 'The team can clean up the payment code in 10 days. That saves 1 day for each change, and there are about 2 changes a month. The product will be replaced in 3 months. What do you advise?',
    options: ['Do not clean it up, since only about 6 days would be saved', 'Clean it up, because debt must always be paid back', 'Clean up half of it, since that is a fair compromise', 'Clean it up, because 1 day for each change is a lot of time'],
    answer: 0,
    why: '3 months × 2 changes × 1 day = 6 days, for a price of 10. With two years ahead, it would be 48 days, and the answer would be the opposite. Debt is a question of numbers.',
  },
  {
    kind: 'sort', topics: [agile, requirements],
    prompt: 'Who should have the last word?',
    groups: ['Product owner', 'Developers'],
    items: [
      ['Which of two features comes first', 0],
      ['Whether a wish goes into the backlog at all', 0],
      ['How a feature is built', 1],
      ['How much work fits into the sprint', 1],
    ],
    why: 'The product owner decides what is valuable, and those who do the work decide how, and how much they can take on. Mixing this up leads to promises that nobody can keep.',
  },
  {
    kind: 'one', topics: [requirements, debt, agile],
    prompt: 'The first version for ten test customers may be simple and a little rough. Now 10,000 customers want it. What should the team do?',
    options: ['Go on as before, because the first version has proved itself', 'Throw away the idea, because it was built with shortcuts', 'Add every feature the ten asked for before changing any code', 'Decide which shortcuts have to be repaired before growing'],
    answer: 3,
    why: 'The shortcuts were right for an experiment, and it has succeeded. New needs, such as speed and security for many, turn some of them into expensive debt, and others into nothing at all.',
  },
]
