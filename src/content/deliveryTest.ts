import type { TestQuestion } from './tests'

const git = 'version-control'
const review = 'code-review'
const ci = 'continuous-integration'
const releases = 'safe-releases'

export const delivery: TestQuestion[] = [
  {
    kind: 'order', topics: [git, review, ci, releases],
    prompt: 'Follow a change on its way to the users.',
    steps: ['Commit it on a branch', 'The pipeline checks it', 'A colleague reads it', 'Merge it into main', 'Release it to 1% of the users', 'Release it to everyone'],
    why: 'The machine goes first, so that the colleague need not look for typing mistakes. Each step is cheaper than the next one, and each catches something that the others miss.',
  },
  {
    kind: 'sort', topics: [review, ci, releases],
    prompt: 'Which step is most likely to notice the problem first?',
    groups: ['Pipeline', 'Code review', 'Canary release'],
    items: [
      ['A test that used to pass now fails', 0],
      ['The code does not compile on a clean machine', 0],
      ['The change solves another problem than the one in the request', 1],
      ['Only some old phones show a blank page', 2],
      ['With real traffic, answers take three times as long', 2],
    ],
    why: 'Machines check what is known, people judge the purpose, and reality shows what nobody thought of. That is why you need all three.',
  },
  {
    kind: 'one', topics: [git, ci],
    prompt: 'Two branches pass all tests, each on its own. Both are merged without a conflict, and main is red. How can that be?',
    options: ['Git must have lost some lines while merging', 'The tests were only pretending to pass on the branches', 'The changes fit the old main, but not each other', 'A merge without a conflict always breaks something'],
    answer: 2,
    why: 'One branch may have renamed what the other one uses. Git looks at lines, not at meaning. So the pipeline has to test the merged result, and frequent merges keep such surprises small.',
  },
  {
    kind: 'one', topics: [git, releases],
    prompt: 'What do git revert and going back to the old version in a blue-green release have in common?',
    options: ['Both undo changes to the database', 'Both bring back a known good state without looking for the cause first', 'Both remove the faulty commit from the history', 'Both need the approval of every developer in the team before they can be used'],
    answer: 1,
    why: 'First stop the damage, then think. Neither touches the data, and neither rewrites history. One works on the code and the other on the traffic.',
  },
  {
    kind: 'many', topics: [git, review, ci, releases],
    prompt: 'Small changes instead of large ones: which benefits are real?',
    options: ['Fewer and smaller conflicts', 'More careful reviews', 'It is easier to see which change caused a problem', 'No tests are needed any more', 'The program needs less memory'],
    answers: [0, 1, 2],
    why: 'It is the one habit that makes every step of delivery easier. Small changes can still be wrong, though, so they are tested like all others.',
  },
  {
    kind: 'number', topics: [ci, releases],
    prompt: 'A bug hits 1 in 4 orders. There are 800 orders a minute. A canary with 2% of the users runs for 10 minutes until the monitoring reacts. How many orders fail?',
    answer: 40, unit: 'orders',
    why: '2% of 800 are 16 orders a minute, and a quarter of them fail, which makes 4. Ten minutes make 40. With all users, it would be 200 a minute.',
  },
  {
    kind: 'one', topics: [ci, releases],
    prompt: 'What is the difference between merging and releasing?',
    options: ['There is none, because merged code is always visible to users', 'Merging is done by developers, and releasing always by managers', 'Merging joins the code, and releasing brings a version to users', 'Releasing comes first, and merging follows if there are no complaints'],
    answer: 2,
    why: 'If you separate the two, you can merge daily and still choose the day of a launch. Feature flags go one step further and separate the release of the code from showing the feature.',
  },
  {
    kind: 'one', topics: [review, git],
    prompt: 'A pull request contains 30 commits, called “wip”, “more” and “fix fix”. What helps the reviewer and later readers most?',
    options: ['Combine them into a few commits with a clear purpose', 'Leave them, because history must never be changed', 'Add another commit that explains the other thirty', 'Send the reviewer a copy of the files by email'],
    answer: 0,
    why: 'On your own branch, tidying up the history is fine as long as nobody else builds on it. The rule against rewriting is about shared history, such as main.',
  },
  {
    kind: 'sort', topics: [git, ci, releases],
    prompt: 'What is the quickest safe reaction?',
    groups: ['Revert the commit', 'Switch traffic back', 'Turn off the flag'],
    items: [
      ['Main is red since the last merge, and nothing is released yet', 0],
      ['The whole new version crashes, and the old one is still running', 1],
      ['The release is fine, except for the new search that has a flag', 2],
    ],
    why: 'Choose the smallest step that stops the damage. If users are affected, the repair in the code comes afterwards.',
  },
  {
    kind: 'one', topics: [review, ci],
    prompt: 'Reviewers in a team mostly write comments about spaces and the order of imports. What would improve this?',
    options: ['A longer list of style rules that each reviewer has to learn', 'A second reviewer who checks the comments of the first', 'No more reviews, because they find nothing important', 'A formatter in the pipeline that takes care of it'],
    answer: 3,
    why: 'What a machine can decide should not take up human attention. Then there is time for the questions that only people can answer.',
  },
  {
    kind: 'one', topics: [releases, git],
    prompt: 'A release contains 60 commits, and something is broken. Going back is not possible, because of a change to the database. Which two rules would have helped?',
    options: ['Release at night, and tell nobody about it', 'Release fewer changes at once, and change the database in steps', 'Use one branch for each developer, and merge them once a year', 'Write longer commit messages, and have them approved by two people'],
    answer: 1,
    why: 'With three commits, the cause would be easy to find. With expand and contract, the old version would still work with the new database, and the way back would be open.',
  },
  {
    kind: 'number', topics: [ci, git],
    prompt: 'A pipeline takes 20 minutes and handles one merge at a time. A team wants to merge 30 changes a day. For how many hours does the pipeline run?',
    answer: 10, unit: 'hours',
    why: '30 × 20 = 600 minutes. That no longer fits into a working day, so people begin to save up changes and merge larger ones. A slow pipeline works against small steps.',
  },
  {
    kind: 'many', topics: [review, git],
    prompt: 'What belongs in the description of a pull request?',
    options: ['Why the change is needed', 'How you tested it', 'What the reviewer should look at closely', 'How many hours you worked on it', 'Who else has written bad code in this file'],
    answers: [0, 1, 2],
    why: 'The reviewer sees what was changed, but not why. The first two also help whoever finds this change in the history later.',
  },
  {
    kind: 'order', topics: [releases, ci],
    prompt: 'You want to remove a function of your API that other teams may still use. Put the steps in order.',
    steps: ['Offer the new function next to the old one', 'Tell the other teams, and give a date', 'Watch until nobody calls the old function any more', 'Remove the old function'],
    why: 'It is expand and contract again, this time for an interface. Old and new exist side by side until measurements, and not hope, say that the old one is free to go.',
  },
  {
    kind: 'one', topics: [git],
    prompt: 'What does a conflict say about the two people involved?',
    options: ['One of them made a mistake while working on the branch', 'They changed the same place in different ways', 'They used different versions of Git', 'One of them forgot to run the tests'],
    answer: 1,
    why: 'Both changes may be perfect. Git only needs to know what the result should be. If the same two places clash every week, the file probably has too many jobs.',
  },
  {
    kind: 'one', topics: [ci],
    prompt: 'A pipeline works on a computer that is set up from scratch for every run. What is that good for?',
    options: ['It finds things that exist only on the author’s computer', 'It makes each run quicker than on a computer that is already set up', 'It means that the program needs no installation for users', 'It prevents conflicts between branches'],
    answer: 0,
    why: 'A forgotten file or a tool installed by hand shows up at once. It is usually slower, not quicker, which is why pipelines keep downloaded packages in a cache.',
  },
  {
    kind: 'one', topics: [releases],
    prompt: 'Which number tells you most quickly that a new version of a shop is bad for its users?',
    options: ['The number of lines that were changed', 'The free space on the disks of all servers', 'The share of tests that passed before the release', 'Finished orders per minute, compared with the old version'],
    answer: 3,
    why: 'It shows whether people reach their goal, for whatever reason they might not. Comparing both versions at the same time removes the influence of the time of day.',
  },
  {
    kind: 'one', topics: [review],
    prompt: 'You review a change and would have solved it differently, but the solution is correct and clear. What do you do?',
    options: ['Ask for your solution, because two opinions would confuse readers', 'Say nothing about it, and approve only after a week', 'Approve it, and mention your idea as a suggestion', 'Rewrite the change yourself, and merge your own version'],
    answer: 2,
    why: 'The question is whether the program gets better, not whether it looks like yours. A marked suggestion shares the idea without holding anything up.',
  },
  {
    kind: 'one', topics: [review, releases, ci],
    prompt: 'A manager suggests: “We have canary releases now, so we can drop reviews and tests.” What is the best answer?',
    options: ['Yes, because the canary finds every problem with real users', 'Yes, but only the reviews, since they take the most time of all', 'No, because a canary cannot be used without a feature flag', 'No, because then real users would find what we could have found cheaply'],
    answer: 3,
    why: 'A canary makes damage small, but not zero. It also misses what does no harm at first, such as an open door for attackers. It is the last net, not the only one.',
  },
  {
    kind: 'sort', topics: [git, ci, review],
    prompt: 'Is it a sign of a healthy way of working?',
    groups: ['Healthy', 'A warning sign'],
    items: [
      ['Most branches live for less than two days', 0],
      ['If main is red, someone takes care of it at once', 0],
      ['Large changes are approved after one minute', 1],
      ['“Just run it again, it is always red on Mondays”', 1],
      ['The week before each release is reserved for merging', 1],
    ],
    why: 'Quick approval of a large change means that nobody read it. A whole week for merging means that nothing was integrated before.',
  },
]
