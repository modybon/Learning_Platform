import type { Question } from './quiz'

export const gitQuiz: Question[] = [
  {
    kind: 'sort', prompt: 'What does Git do with each line when you merge a branch into main?',
    groups: ['Takes the line from the branch', 'Keeps the line from main', 'Reports a conflict'],
    items: [
      ['Changed on the branch only', 0],
      ['Changed on main only', 1],
      ['Changed on both sides, to different values', 2],
    ],
    why: 'Git compares both ends with the commit where they parted. Only the last case leaves a question that it cannot answer.',
  },
  {
    kind: 'one', prompt: 'You rename getPrice to getTotal on your branch. Meanwhile, a colleague adds a new call to getPrice in another file on main. What happens when you merge?',
    options: ['Git reports a conflict in both files', 'Git renames the new call as well, because it follows the function', 'The merge is refused until the branch is up to date', 'The merge works, and the program is broken'],
    answer: 3,
    why: 'No line was changed on both sides, so Git is content. It compares text and does not understand the program. That is why tests have to run after the merge, too.',
  },
  {
    kind: 'one', prompt: 'You committed a password an hour ago and pushed it. What is the most important step?',
    options: ['Delete the password in a new commit', 'Replace the password by a new one', 'Revert the commit, so that the password is out of the history', 'Make the repository private, and leave everything else as it is'],
    answer: 1,
    why: 'The old commit still contains it, and others may have a copy. Neither a new commit nor a revert removes it from the history. Only a password that no longer works is harmless.',
  },
  {
    kind: 'one', prompt: 'A faulty commit is on main, and ten colleagues already have it. How do you take it back?',
    options: ['With revert, which adds a commit that does the opposite', 'With reset, so that it looks as if it never happened', 'By deleting main and creating it again from an old copy', 'By asking everyone to ignore this commit from now on'],
    answer: 0,
    why: 'Revert only adds something, so everyone can simply update. After a reset, the copies of ten people no longer fit, and the faulty commit can easily come back with the next push.',
  },
  {
    kind: 'many', prompt: 'Which habits make conflicts rarer or smaller?',
    options: ['Merge short-lived branches often', 'Bring changes from main into your branch every day', 'Do not reformat whole files along the way', 'Collect all changes of a month in one branch', 'Give each developer a repository of their own'],
    answers: [0, 1, 2],
    why: 'Conflicts grow with time and with the number of lines you touch. Separate repositories only move the problem to the day when everything has to fit together.',
  },
  {
    kind: 'one', prompt: 'Which commit message will help most in two years?',
    options: ['Fix bug', 'Change line 14 of price.js from Math.round to Math.floor', 'Round prices down, because the bank rejects higher amounts', 'Various improvements after the meeting on Tuesday with the bank'],
    answer: 2,
    why: 'It gives the reason. What was changed on line 14 can be seen in the commit itself. Nobody will remember the meeting.',
  },
  {
    kind: 'number', prompt: 'Somewhere in the last 1,000 commits, a bug appeared. You test the one in the middle and continue with the half that must contain it. How many tests do you need at most?',
    answer: 10, unit: 'tests',
    why: 'Each test halves the range: 1,000, 500, 250 and so on. Two to the power of 10 is 1,024. Git has a command for this, git bisect. It works best if every commit is small and runs.',
  },
  {
    kind: 'order', prompt: 'You start a new feature. Put the steps in order.',
    steps: ['Get the latest state of main', 'Create a branch', 'Commit your work in small steps', 'Bring in new changes from main, and run the tests', 'Merge the branch into main', 'Delete the branch'],
    why: 'If you bring main into your branch before merging, any trouble shows up on your side and not in main. A merged branch has done its job, since its commits are in main now.',
  },
]

export const reviewQuiz: Question[] = [
  {
    kind: 'one', prompt: 'What is the main problem with this change, called “Speed up the search”?',
    detail: '- const hits = items.filter((i) => i.name.includes(text))\n+ const hits = cache[text] ?? items.filter((i) => i.name.includes(text))',
    options: ['The name hits is not clear enough for a reviewer', 'Nothing ever puts a result into the cache', 'The line is too long and should be split into two', 'includes() should be replaced by something faster'],
    answer: 1,
    why: 'The new code only reads from the cache, so nothing gets faster. Style comments would have missed that the change does not reach its goal.',
  },
  {
    kind: 'sort', prompt: 'Who or what should find this?',
    groups: ['A tool', 'A person'],
    items: [
      ['A missing space', 0],
      ['An unused variable', 0],
      ['A solution to the wrong problem', 1],
      ['A name that misleads the reader', 1],
      ['A rule that already exists elsewhere under another name', 1],
    ],
    why: 'Tools are tireless with fixed rules. Purpose and meaning need someone who understands the program, and attention is too valuable to spend on spaces.',
  },
  {
    kind: 'one', prompt: 'You get a change of 2,000 lines: a new feature, a renamed module and some reformatting. What is the best answer?',
    options: ['Approve it, because nobody can check that many lines anyway', 'Read all of it in one evening, and comment on every line', 'Ask the author to split it into three changes', 'Refuse it, and suggest that someone else should build the feature'],
    answer: 2,
    why: 'Each part can then be read with one question in mind. Renaming and reformatting are quickly checked, once they no longer hide the new behavior.',
  },
  {
    kind: 'one', prompt: 'Which comment helps the author most?',
    options: ['“If two people click at once, both get the last ticket. Could the database check that?”', '“You clearly have not thought about several users at the same time, have you?”', '“This will probably cause problems at some point, so please look at it again.”', '“I would have done this completely differently, but do it as you like.”'],
    answer: 0,
    why: 'It names a case, the harm and a possible way out. The others judge the person, stay vague or leave the author guessing whether anything has to be done.',
  },
  {
    kind: 'many', prompt: 'Which problems does a review often find, although all tests pass?',
    options: ['The request was misunderstood', 'Passwords are written to the log', 'The tests check nothing important', 'A tested function returns the wrong number', 'The program does not start'],
    answers: [0, 1, 2],
    why: 'Tests check what their author thought of. If the author misunderstood the goal, the tests did too. The last two should turn a test red before anyone starts reading.',
  },
  {
    kind: 'number', prompt: 'Four changes a day wait 6 hours each for a review. The team agrees to look at them within 1 hour. How many hours of waiting does it save in a week of 5 days?',
    answer: 100, unit: 'hours',
    why: '4 changes × 5 hours × 5 days. The authors do other things meanwhile, but every wait means finding their way back, and the change collects conflicts.',
  },
  {
    kind: 'one', prompt: 'A reviewer asks what a certain line does. The author explains it in the comments, and the reviewer approves. What was missed?',
    options: ['The reviewer should have understood it without asking', 'Questions should be discussed only in a meeting', 'The author should have refused to answer before the approval', 'The explanation should have made its way into the code'],
    answer: 3,
    why: 'The next reader will have the same question and will not find that conversation. A clearer name or a short comment about the reason answers it for good.',
  },
  {
    kind: 'order', prompt: 'Put the steps of a careful review in order.',
    steps: ['Read what the change is meant to achieve', 'Check whether the approach fits that goal', 'Look for mistakes, borders and risks', 'Suggest clearer names'],
    why: 'If the approach is wrong, all comments on details are wasted, because those lines will disappear. So go from the large to the small.',
  },
]

export const ciQuiz: Question[] = [
  {
    kind: 'one', prompt: 'A team has a server that tests every branch. The branches live for about four weeks. What do you think?',
    options: ['This is continuous integration, because a server runs the tests', 'It is continuous delivery, but not yet continuous integration', 'The tests are automated, but nothing is integrated continuously', 'It would be better to test only once, after the four weeks'],
    answer: 2,
    why: 'For four weeks, nobody finds out whether the branches fit together. The point is merging at least daily, and the server makes that safe.',
  },
  {
    kind: 'number', prompt: 'A pipeline has a type check (1 min), unit tests (4 min), a build (3 min) and browser tests (10 min). Only the browser tests need the build. What is the shortest possible time?',
    answer: 13, unit: 'minutes',
    why: 'The slowest chain is the build and then the browser tests, 3 + 10. The type check and unit tests run beside it. To get faster, you would have to shorten that chain.',
  },
  {
    kind: 'one', prompt: 'You speed up the unit tests in that pipeline from 4 minutes to 1. How does the total time change?',
    options: ['Not at all', 'It is 3 minutes shorter', 'It is about a quarter shorter', 'It is longer, because more jobs start at once'],
    answer: 0,
    why: 'The unit tests are not on the slowest chain. The author does hear about a failing unit test sooner, which is still worth something.',
  },
  {
    kind: 'one', prompt: 'Main has been red since this morning. The author of the change needs a few more hours to find the cause. What should happen now?',
    options: ['Everyone waits, and nobody pushes anything until it is found', 'Revert the change, and look for the cause on a branch', 'Everyone goes on and ignores the red until the evening', 'Switch off the failing test, so that main is green again'],
    answer: 1,
    why: 'Then main works again within minutes, and there is time to think. With main already red, nobody would notice the next mistake.',
  },
  {
    kind: 'many', prompt: 'How can you merge every day, although your feature takes three weeks?',
    options: ['Hide it behind a feature flag', 'Build the parts that nobody sees first', 'Split it into small steps that keep everything working', 'Merge broken code and warn the others', 'Switch off the tests until it is done'],
    answers: [0, 1, 2],
    why: 'Main always has to work, but it does not have to be complete. Merging and showing something to users are two separate decisions.',
  },
  {
    kind: 'sort', prompt: 'Which term fits?',
    groups: ['Continuous integration', 'Continuous delivery', 'Continuous deployment'],
    items: [
      ['Everyone merges daily, and each change is checked', 0],
      ['Each good version is ready, and a person presses the button', 1],
      ['Each good version goes to the users without asking anyone', 2],
    ],
    why: 'Each builds on the one before. The last step is not a goal for everyone. For a medical device, a person may well have to press the button.',
  },
  {
    kind: 'one', prompt: 'The pipeline fails about every fifth time for no reason, and people just start it again. What is the greatest danger?',
    options: ['The server uses too much electricity', 'The tests wear out sooner', 'The team merges too seldom, since every push takes a little longer than planned', 'Someone will start it again when the failure is real'],
    answer: 3,
    why: 'An alarm that is often false is no longer an alarm. The lost time is annoying, but the lost trust is worse.',
  },
  {
    kind: 'order', prompt: 'Put these checks into the order that gives useful answers soonest.',
    steps: ['Type check, 1 minute', 'Unit tests, 3 minutes', 'Integration tests with a database, 8 minutes', 'Browser tests of the finished build, 15 minutes'],
    why: 'Quick checks find most mistakes and cost little. There is no point in opening a browser for a program with a typing mistake.',
  },
]

export const releaseQuiz: Question[] = [
  {
    kind: 'number', prompt: 'A service gets 6,000 requests a minute. A new version fails in 10% of requests. It runs for 5% of the users, and you go back after 4 minutes. How many requests failed?',
    answer: 120, unit: 'requests',
    why: '5% of 6,000 is 300 a minute, and a tenth of them fail, which makes 30. Four minutes make 120. With all users at once, it would have been 2,400.',
  },
  {
    kind: 'sort', prompt: 'Which way of releasing is this?',
    groups: ['Blue-green', 'Canary', 'Feature flag'],
    items: [
      ['Two complete copies, and all traffic moves at once', 0],
      ['2% of the users first, then 20%, then all', 1],
      ['The code is live, and a setting turns it on for a customer', 2],
    ],
    why: 'Blue-green gives you a quick way back, a canary limits how many people are hurt, and a flag separates delivering the code from showing it. They can be combined.',
  },
  {
    kind: 'one', prompt: 'A team releases twice a year, because each release goes wrong. What would help most?',
    options: ['Release once a year, to have more time for tests', 'Release smaller changes, more often', 'Release only at night, when hardly anyone is awake', 'Let more managers approve each release before it goes out'],
    answer: 1,
    why: 'Half a year of changes at once is what makes it risky. With small releases, less can break, the cause is clear, and the team gets practice.',
  },
  {
    kind: 'one', prompt: 'The new version renames the column name to full_name. A minute after the release, you want to go back. What happens?',
    options: ['Nothing special, because the old version runs on its old servers', 'The database notices it and renames the column back', 'The old version fails, because its column is gone', 'Only new customers see errors'],
    answer: 2,
    why: 'The servers can be switched back, but both versions share the database. Add the new column first, and remove the old one much later, when no version needs it.',
  },
  {
    kind: 'order', prompt: 'You want to rename a column without any downtime, and with a way back at each step.',
    steps: ['Add the new column', 'Write to both columns', 'Copy the old values into the new column', 'Read from the new column', 'Stop writing to the old column, and remove it'],
    why: 'Writing to both comes before copying. Otherwise, values that change during the copying would be missing. The only step without a way back comes last, when nobody uses the old column.',
  },
  {
    kind: 'one', prompt: 'The canary runs for 1% of the users, and all servers look healthy. Yet orders on the new version have dropped by half. What do you do?',
    options: ['Go back, because users obviously cannot order', 'Go on to 10%, because no server reports any error', 'Wait until the first customers call to complain', 'Restart the servers of the new version, and go on as planned'],
    answer: 0,
    why: 'A button that does nothing causes no error on any server. What users manage to do is the better signal, so watch orders as well as errors.',
  },
  {
    kind: 'many', prompt: 'A canary at 1% ran well for an hour. Which problems may still be there?',
    options: ['The servers cannot handle the load of all users', 'A report that is created only at the end of the month', 'A slow leak that fills the memory in two days', 'The start page is blank for everyone', 'Every sign-in fails'],
    answers: [0, 1, 2],
    why: 'Load, rare moments and slow effects do not show in one hour with few users. The other two would have been noticed at once. So grow in steps and keep watching.',
  },
  {
    kind: 'one', prompt: 'What does a feature flag give you that a canary release alone does not?',
    options: ['It limits the number of users who get the new code', 'It makes tests of the new feature unnecessary', 'It keeps the old and the new version of the servers running side by side', 'It turns off one feature, while the rest of the release stays'],
    answer: 3,
    why: 'Going back to the old version takes everything back, including nine changes that were fine. A flag is more exact. The price is more code, so remove old flags.',
  },
]
