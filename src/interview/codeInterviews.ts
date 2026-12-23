import type { CodeInterview } from './types'

const base = { kind: 'code', track: 'software-engineering', minutes: 35 } as const

export const codeInterviews: CodeInterview[] = [
  {
    ...base, id: 'code-rate-limiter', title: 'Rate limiter',
    about: 'Decide which requests may pass.',
    opening: 'A few customers call our API far too often. Write some code that decides whether a request is allowed.',
    asks: [
      { question: 'Is the limit for each customer, or for all of them together?', answer: 'For each customer. One who asks too often must not affect the others.', fact: 'Each customer has their own limit' },
      { question: 'Does the count start again every full minute, or is it any period of that length?', answer: 'Any period. Otherwise somebody could send twice as many around the full minute.', fact: 'The limit holds for any period of the given length' },
      { question: 'Do refused requests count, too?', answer: 'No, only the allowed ones.', fact: 'Refused requests do not count' },
      { question: 'Where does the code get the time from?', answer: 'We pass it in, in seconds. It never goes backwards.', fact: 'The time is passed in, in seconds' },
      { question: 'May I use a library?', answer: 'Not today. I would like to see how you think.' },
      { question: 'What does your office look like?', answer: 'Nice windows. Let us get to the task.' },
      { question: 'Should I write it in the fastest way possible?', answer: 'First make it correct and easy to read. We can talk about speed afterwards.' },
      { question: 'What should the error page for refused requests look like?', answer: 'Somebody else takes care of that. You only need to say yes or no.' },
    ],
    rules: [
      'Write createLimiter(limit, seconds). It returns a function allow(customer, now).',
      'allow returns true if the request may pass, and false if not.',
      'In any period of the given length, at most “limit” requests of a customer are allowed. A request that is exactly that old no longer counts.',
    ],
    starter: `function createLimiter(limit, seconds) {
  return function allow(customer, now) {
    // Your code
  }
}
`,
    checks: [
      { name: 'Allows requests up to the limit', run: "const allow = createLimiter(2, 60); return [allow('ana', 0), allow('ana', 1)]", expect: [true, true] },
      { name: 'Refuses the next one', run: "const allow = createLimiter(2, 60); allow('ana', 0); allow('ana', 1); return allow('ana', 2)", expect: false },
      { name: 'Counts each customer separately', run: "const allow = createLimiter(1, 60); allow('ana', 0); return [allow('ben', 1), allow('ana', 2)]", expect: [true, false] },
      { name: 'Holds for any period, not only for full minutes', run: "const allow = createLimiter(2, 60); return [50, 55, 65, 109, 111].map((t) => allow('ana', t))", expect: [true, true, false, false, true], hidden: true },
      { name: 'A request that is exactly 60 seconds old no longer counts', run: "const allow = createLimiter(1, 60); allow('ana', 0); return allow('ana', 60)", expect: true, hidden: true },
      { name: 'Refused requests do not count', run: "const allow = createLimiter(1, 10); return [0, 5, 11].map((t) => allow('ana', t))", expect: [true, false, true], hidden: true },
      { name: 'Two limiters do not disturb each other', run: "const a = createLimiter(1, 60); const b = createLimiter(1, 60); a('ana', 0); return b('ana', 1)", expect: true, hidden: true },
      { name: 'Works with unusual names, such as “constructor”', run: "const allow = createLimiter(1, 60); return [allow('constructor', 0), allow('constructor', 1)]", expect: [true, false], hidden: true },
    ],
    solution: `function createLimiter(limit, seconds) {
  const allowed = new Map() // customer -> times of allowed requests

  return function allow(customer, now) {
    const recent = (allowed.get(customer) ?? []).filter((time) => now - time < seconds)
    const fits = recent.length < limit
    if (fits) recent.push(now)
    allowed.set(customer, recent)
    return fits
  }
}
`,
    change: {
      task: 'Some requests are much more expensive than others. allow gets a third value, the cost, which is 1 if it is missing. In any period, the costs of the allowed requests may add up to the limit at most.',
      checks: [
        { name: 'Adds up the costs', run: "const allow = createLimiter(5, 60); return [allow('ana', 0, 3), allow('ana', 1, 2), allow('ana', 2, 1)]", expect: [true, true, false] },
        { name: 'A cheap request still fits after an expensive one was refused', run: "const allow = createLimiter(5, 60); return [allow('ana', 0, 4), allow('ana', 1, 3), allow('ana', 2, 1)]", expect: [true, false, true] },
        { name: 'Old costs no longer count', run: "const allow = createLimiter(5, 60); return [allow('ana', 0, 4), allow('ana', 30), allow('ana', 60, 4)]", expect: [true, true, true] },
        { name: 'A request that costs more than the limit never passes', run: "const allow = createLimiter(5, 60); return allow('ana', 0, 6)", expect: false, hidden: true },
      ],
      solution: `function createLimiter(limit, seconds) {
  const allowed = new Map() // customer -> allowed requests, with time and cost

  return function allow(customer, now, cost = 1) {
    const recent = (allowed.get(customer) ?? []).filter((r) => now - r.time < seconds)
    const used = recent.reduce((sum, r) => sum + r.cost, 0)
    const fits = used + cost <= limit
    if (fits) recent.push({ time: now, cost })
    allowed.set(customer, recent)
    return fits
  }
}
`,
    },
    review: {
      title: 'Rate limiter', learned: 'One line counts requests before it is clear whether they are allowed. The other one keeps requests that are exactly as old as the period.',
      task: 'A colleague solved the same task. Two lines break the rules you agreed on. Which ones?',
      code: `function createLimiter(limit, seconds) {
  const times = new Map()
  return (customer, now) => {
    const list = times.get(customer) ?? []
    list.push(now)
    const recent = list.filter((t) => now - t <= seconds)
    times.set(customer, recent)
    return recent.length <= limit
  }
}`,
      answer: [5, 6],
      notes: { 2: 'A Map is a good choice, also for unusual names.', 4: 'A new customer starts with an empty list. That is right.', 7: 'Old entries are dropped here, which is good.', 8: 'The new request is already in the list, so “at most the limit” is right here.' },
    },
    discuss: [
      {
        kind: 'one', topics: ['test-doubles'], prompt: '“Why is it good that the time is passed in, and not read from the clock inside?”',
        options: ['The clock of a server is always wrong', 'Tests can jump ahead a minute without waiting', 'Passing it in is faster than reading a clock', 'Customers can then choose the time themselves'],
        answer: 1, why: 'The function depends only on its input, so each case can be tested in an instant. In production, the caller passes the real time.',
      },
      {
        kind: 'one', topics: ['coupling'], prompt: '“We run three servers, each with your limiter. The limit is 100. How many requests can a customer make?”',
        options: ['100, because the limiters are created with the same number', 'About 33, because the limit is divided', 'Up to 300, because each server counts only what it sees', 'Any number, because the servers delete each other’s lists'],
        answer: 2, why: 'The state is in the memory of each server. To keep one limit for all, the count has to move to a place that all of them share, such as a common cache.',
      },
      {
        kind: 'one', topics: ['clean-code'], prompt: '“The program runs for months, and its memory keeps growing. Where would you look first?”',
        options: ['At customers who came once and still have an entry in the Map', 'At the filter, because it creates a new list each time and the old ones stay forever', 'At the limit, because a high number needs more memory at the start', 'At the seconds, because they get larger over time'],
        answer: 0, why: 'Old times are removed only when the same customer comes back. Whoever never returns leaves an entry behind, so a regular cleanup should remove empty ones.',
      },
      {
        kind: 'many', topics: ['unit-tests'], prompt: '“Which of these cases deserve a test of their own?”',
        options: ['A request exactly at the border of the period', 'A request after several refused ones', 'A second customer with the same name', 'A limit of 100 and a limit of 101', 'Two customers at the same time'],
        answers: [0, 1, 4], why: 'Each covers a rule that could be broken alone. 100 and 101 take the same path through the code, and customers with the same name are the same customer here.',
      },
    ],
    explain: {
      prompt: '“How would you explain your solution in a code review?”',
      points: ['What you store for each customer, and why', 'How old requests disappear', 'How long one call takes, or how much memory it needs', 'What you would improve with more time'],
      sample: 'For each customer I keep the times of the allowed requests. With each call I first drop those that are older than the period, then compare the number of the remaining ones with the limit. One call takes as long as the list, which is never longer than the limit. For very high limits, I would count in short intervals instead of keeping each time. I would also add a cleanup for customers who do not come back.',
    },
    lessons: ['unit-tests', 'test-driven-development'],
  },
  {
    ...base, id: 'code-small-cache', title: 'A cache with little space',
    about: 'Keep what is used, and forget the rest.',
    opening: 'Looking up products takes too long, so we want to keep some in memory. There is not enough space for all of them. Write a cache.',
    asks: [
      { question: 'What should happen when the cache is full?', answer: 'Remove the entry that has not been used for the longest time.', fact: 'When it is full, the entry that was not used for the longest time goes' },
      { question: 'Does reading an entry count as using it?', answer: 'Yes, reading and writing both count.', fact: 'Reading and writing both count as using' },
      { question: 'What should I return if there is no entry?', answer: 'Return undefined. Asking must not create an entry.', fact: 'A missing entry gives undefined' },
      { question: 'What if a key is written a second time?', answer: 'Then the new value replaces the old one. Nothing else has to go for that.', fact: 'Writing a key again replaces its value and removes nothing else' },
      { question: 'Would it not be better to buy more memory?', answer: 'Probably, but then our interview would be very short.' },
      { question: 'How many products do you have?', answer: 'A few million. Your code should work for any size.' },
      { question: 'Should I encrypt the entries?', answer: 'No. They are products that everybody can see in the shop.' },
      { question: 'Can I use TypeScript?', answer: 'Plain JavaScript is enough here.' },
    ],
    rules: [
      'Write a class SmallCache(size) with the methods get(key) and set(key, value).',
      'get returns the value, or undefined if there is none.',
      'There are never more than “size” entries. If there is no room for a new one, the entry that was not used for the longest time has to go.',
    ],
    starter: `class SmallCache {
  constructor(size) {
    this.size = size
  }

  get(key) {
    // Your code
  }

  set(key, value) {
    // Your code
  }
}
`,
    checks: [
      { name: 'Returns what was stored', run: "const c = new SmallCache(2); c.set('a', 1); return c.get('a')", expect: 1 },
      { name: 'Returns undefined for a missing key', run: "const c = new SmallCache(2); c.set('a', 1); return [c.get('a'), c.get('x') === undefined]", expect: [1, true] },
      { name: 'Removes the oldest entry when it is full', run: "const c = new SmallCache(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); return [c.get('a') === undefined, c.get('b'), c.get('c')]", expect: [true, 2, 3] },
      { name: 'Reading counts as using', run: "const c = new SmallCache(2); c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3); return [c.get('a'), c.get('b') === undefined]", expect: [1, true], hidden: true },
      { name: 'Replacing a value removes nothing else', run: "const c = new SmallCache(2); c.set('a', 1); c.set('b', 2); c.set('b', 5); return [c.get('a'), c.get('b')]", expect: [1, 5], hidden: true },
      { name: 'Replacing a value counts as using', run: "const c = new SmallCache(2); c.set('a', 1); c.set('b', 2); c.set('a', 5); c.set('c', 3); return [c.get('a'), c.get('b') === undefined]", expect: [5, true], hidden: true },
      { name: 'Values such as 0 and false are values, too', run: "const c = new SmallCache(3); c.set('a', 0); c.set('b', false); c.set('c', ''); return [c.get('a'), c.get('b'), c.get('c')]", expect: [0, false, ''], hidden: true },
      { name: 'The keys 1 and “1” are different', run: "const c = new SmallCache(3); c.set(1, 'number'); c.set('1', 'text'); return [c.get(1), c.get('1')]", expect: ['number', 'text'], hidden: true },
    ],
    solution: `class SmallCache {
  constructor(size) {
    this.size = size
    this.items = new Map() // a Map remembers the order: least recently used first
  }

  get(key) {
    if (!this.items.has(key)) return undefined
    const value = this.items.get(key)
    this.moveToEnd(key, value)
    return value
  }

  set(key, value) {
    this.moveToEnd(key, value)
    if (this.items.size > this.size) {
      const [oldest] = this.items.keys()
      this.items.delete(oldest)
    }
  }

  moveToEnd(key, value) {
    this.items.delete(key)
    this.items.set(key, value)
  }
}
`,
    change: {
      task: 'Prices change, so entries should expire. The cache gets a second value: SmallCache(size, seconds). get(key, now) and set(key, value, now) are given the time. An entry that was written “seconds” ago or earlier counts as missing. Reading does not make it last longer. Without “seconds”, nothing expires.',
      checks: [
        { name: 'An entry expires', run: "const c = new SmallCache(2, 60); c.set('a', 1, 0); return [c.get('a', 59), c.get('a', 60) === undefined]", expect: [1, true] },
        { name: 'Writing again starts a new period', run: "const c = new SmallCache(2, 60); c.set('a', 1, 0); c.set('a', 2, 50); return c.get('a', 100)", expect: 2 },
        { name: 'Reading does not extend the time', run: "const c = new SmallCache(2, 60); c.set('a', 1, 0); c.get('a', 50); return c.get('a', 70) === undefined", expect: true },
        { name: 'Reading still counts as using', run: "const c = new SmallCache(2, 60); c.set('a', 1, 0); c.set('b', 2, 1); c.get('a', 2); c.set('c', 3, 3); return [c.get('a', 4), c.get('b', 4) === undefined]", expect: [1, true], hidden: true },
      ],
      solution: `class SmallCache {
  constructor(size, seconds = Infinity) {
    this.size = size
    this.seconds = seconds
    this.items = new Map() // least recently used first
  }

  get(key, now = 0) {
    const item = this.items.get(key)
    if (!item) return undefined
    this.items.delete(key)
    if (now - item.written >= this.seconds) return undefined
    this.items.set(key, item)
    return item.value
  }

  set(key, value, now = 0) {
    this.items.delete(key)
    this.items.set(key, { value, written: now })
    if (this.items.size > this.size) {
      const [oldest] = this.items.keys()
      this.items.delete(oldest)
    }
  }
}
`,
    },
    review: {
      title: 'Small cache', learned: 'One line treats 0 and false as missing. The other one makes room even if the key is already there and no room is needed.',
      task: 'A colleague’s version passes the simple tests. Two conditions are wrong. In which lines?',
      code: `class SmallCache {
  constructor(size) {
    this.size = size
    this.items = new Map()
  }
  get(key) {
    const value = this.items.get(key)
    if (!value) return undefined
    this.items.delete(key)
    this.items.set(key, value)
    return value
  }
  set(key, value) {
    if (this.items.size >= this.size) {
      this.items.delete(this.items.keys().next().value)
    }
    this.items.delete(key)
    this.items.set(key, value)
  }
}`,
      answer: [8, 14],
      notes: { 9: 'Removing and adding moves the entry to the end. That is how reading counts as using.', 10: 'This belongs to the line above and moves the entry to the end.', 15: 'It removes the first entry, which is the one that was not used for the longest time. Ask when it does that.', 17: 'This makes sure that a key that is written again moves to the end.' },
    },
    discuss: [
      {
        kind: 'one', topics: ['clean-code'], prompt: '“Another solution stores a time with each entry and searches for the oldest one when it is full. What is the drawback?”',
        options: ['It looks at every entry for each new one, which is slow for a large cache', 'It cannot tell apart entries with different values, so it may return the wrong product', 'It needs a database', 'It removes the newest entry instead of the oldest one'],
        answer: 0, why: 'With a million entries, each write would look at a million times. The Map keeps the order by itself, so the oldest entry is always the first.',
      },
      {
        kind: 'one', topics: ['design-patterns'], prompt: '“How would you add the cache to our function findProduct(id) without changing the function?”',
        options: ['Copy the function and add the cache to the copy', 'Make the cache a global variable that all functions use', 'Write a second function with the same input and output that asks the cache first', 'Ask the authors of all callers to look into the cache first, before they call findProduct'],
        answer: 2, why: 'This is a decorator: it looks like the original from the outside and adds something. Callers notice nothing, and it can be removed at any time.',
      },
      {
        kind: 'one', topics: ['unit-tests', 'test-driven-development'], prompt: '“After your change, all new tests pass and an old one fails. What do you do?”',
        options: ['Delete the old test, because the requirements have changed', 'Find out whether the test describes something that still has to work', 'Run the tests again until all of them pass', 'Release it, since only one test fails and all of the new ones are fine'],
        answer: 1, why: 'Usually, the old test has found something you broke. Only if the requirement itself has changed should the test change, too, and that is a decision you should mention.',
      },
      {
        kind: 'many', topics: ['solid', 'coupling'], prompt: '“Which of these would make the class worse?”',
        options: ['It loads missing products from the database by itself', 'It sends an e-mail when it is full', 'It has a method that returns the number of entries', 'It formats prices before storing them'],
        answers: [0, 1, 3], why: 'The class would get more reasons to change and could be used only for products. A small question about its own content, such as the number of entries, fits its task.',
      },
    ],
    explain: {
      prompt: '“Tell me how your cache works, and when it does not help.”',
      points: ['How you know which entry was not used for the longest time', 'How long get and set take', 'A case in which such a cache hardly helps', 'What you did to keep the code readable'],
      sample: 'I use a Map, because it remembers the order in which keys were added. With each use I remove the key and add it again, so the first key is always the one that was not used for the longest time. Both methods take the same time, however large the cache is. It hardly helps if every request asks for a different product, or if somebody goes through the whole catalogue once: that pushes out all the popular entries. Moving a key to the end has a method of its own, because both get and set need it.',
    },
    lessons: ['unit-tests', 'clean-code'],
  },
  {
    ...base, id: 'code-free-time', title: 'Find a free hour',
    about: 'Gaps in a full calendar.',
    opening: 'Our calendar should suggest times for a new meeting. Write a function that finds the gaps in somebody’s day.',
    asks: [
      { question: 'Are the meetings sorted by time?', answer: 'No, they come in any order.', fact: 'The meetings are not sorted' },
      { question: 'Can meetings overlap?', answer: 'Yes. Some people even have one meeting inside another.', fact: 'Meetings can overlap, or lie inside each other' },
      { question: 'Can a meeting begin before the working day, or end after it?', answer: 'Yes, that happens. Suggestions must stay within the working day.', fact: 'Meetings can reach beyond the working day, but suggestions may not' },
      { question: 'Do you want the first gap, or all of them?', answer: 'All that are long enough, in order of time. A gap that is exactly long enough counts.', fact: 'Return all gaps that are long enough, in order' },
      { question: 'Shall I show the result in a calendar?', answer: 'No, a list of times is enough. Somebody else draws it.' },
      { question: 'Why do people here have so many meetings?', answer: 'I ask myself that, too.' },
      { question: 'Do I have to think of time zones?', answer: 'No. All times are minutes since midnight, so 540 is nine o’clock.' },
      { question: 'Can I store the result in a database?', answer: 'There is no need. The function gets everything it has to know.' },
    ],
    rules: [
      'Write freeSlots(meetings, start, end, minutes). A meeting is a pair of times, such as [540, 600].',
      'Return a list of pairs: all gaps between start and end that have at least the given number of minutes.',
      'Do not change the list you are given. The calendar still needs it.',
    ],
    starter: `function freeSlots(meetings, start, end, minutes) {
  // Your code
}
`,
    checks: [
      { name: 'Finds the time before and after a meeting', run: 'return freeSlots([[600, 660]], 540, 1020, 60)', expect: [[540, 600], [660, 1020]] },
      { name: 'Without meetings, the whole day is free', run: 'return freeSlots([], 540, 1020, 60)', expect: [[540, 1020]] },
      { name: 'Leaves out gaps that are too short', run: 'return freeSlots([[600, 700], [730, 1020]], 540, 1020, 60)', expect: [[540, 600]] },
      { name: 'Accepts meetings in any order', run: 'return freeSlots([[900, 960], [540, 600], [1000, 1020]], 540, 1020, 60)', expect: [[600, 900]], hidden: true },
      { name: 'Accepts a meeting inside another one', run: 'return freeSlots([[540, 800], [600, 660]], 540, 1020, 60)', expect: [[800, 1020]], hidden: true },
      { name: 'Stays within the working day', run: 'return freeSlots([[480, 560], [1080, 1140]], 540, 1020, 60)', expect: [[560, 1020]], hidden: true },
      { name: 'A gap that is exactly long enough counts', run: 'return freeSlots([[540, 700], [760, 1020]], 540, 1020, 60)', expect: [[700, 760]], hidden: true },
      { name: 'Does not change the list it is given', run: 'const list = [[900, 960], [540, 600]]; freeSlots(list, 540, 1020, 60); return list', expect: [[900, 960], [540, 600]], hidden: true },
    ],
    solution: `function freeSlots(meetings, start, end, minutes) {
  const slots = []
  const sorted = [...meetings].sort((a, b) => a[0] - b[0])
  let free = start // free from this time on, as far as we know

  const add = (from, to) => {
    if (to - from >= minutes) slots.push([from, to])
  }
  for (const [from, to] of sorted) {
    add(free, Math.min(from, end))
    free = Math.max(free, to)
  }
  add(free, end)
  return slots
}
`,
    change: {
      task: 'Now find a time for several people. Write commonSlots(calendars, start, end, minutes). calendars is a list with the meetings of each person. Return the gaps in which all of them are free. freeSlots has to keep working.',
      checks: [
        { name: 'Finds a time for two people', run: 'return commonSlots([[[540, 720]], [[780, 1020]]], 540, 1020, 60)', expect: [[720, 780]] },
        { name: 'Finds nothing if there is no common time', run: 'return commonSlots([[[540, 780]], [[760, 1020]]], 540, 1020, 30)', expect: [] },
        { name: 'A person without meetings changes nothing', run: 'return commonSlots([[[540, 720]], []], 540, 1020, 60)', expect: [[720, 1020]] },
        { name: 'Works for four people with overlapping meetings', run: 'return commonSlots([[[540, 600]], [[570, 660], [900, 1020]], [[640, 700]], [[700, 720], [850, 960]]], 540, 1020, 60)', expect: [[720, 850]], hidden: true },
      ],
      solution: `function freeSlots(meetings, start, end, minutes) {
  const slots = []
  const sorted = [...meetings].sort((a, b) => a[0] - b[0])
  let free = start

  const add = (from, to) => {
    if (to - from >= minutes) slots.push([from, to])
  }
  for (const [from, to] of sorted) {
    add(free, Math.min(from, end))
    free = Math.max(free, to)
  }
  add(free, end)
  return slots
}

// All are free exactly when no meeting of anybody takes place.
function commonSlots(calendars, start, end, minutes) {
  return freeSlots(calendars.flat(), start, end, minutes)
}
`,
    },
    review: {
      title: 'Free time', learned: 'Without a rule, sort compares as text, so 1000 comes before 540. It also changes the list of the caller. And after a short meeting inside a long one, the end jumps back.',
      task: 'A colleague’s version. Even if all meetings are within the working day, two lines cause wrong results. Which ones?',
      code: `function freeSlots(meetings, start, end, minutes) {
  const slots = []
  meetings.sort()
  let free = start
  for (const [from, to] of meetings) {
    if (from - free >= minutes) slots.push([free, from])
    free = to
  }
  if (end - free >= minutes) slots.push([free, end])
  return slots
}`,
      answer: [3, 7],
      notes: { 4: 'The day begins with free time. That is right.', 6: 'Within the working day, this is right. It only fails for meetings that begin after the end of the day.', 9: 'The time after the last meeting must not be forgotten. That is right.' },
    },
    discuss: [
      {
        kind: 'one', topics: ['clean-code'], prompt: '“Your function sorts the meetings. What does that mean for a calendar with many entries?”',
        options: ['Twice as many meetings always take four times as long', 'Nothing, because sorting is built into the language and therefore takes no time', 'Sorting takes most of the time, and it grows a little faster than the list', 'The function becomes wrong from about 1,000 entries'],
        answer: 2, why: 'Sorting n entries takes about n × log n steps, and the loop only n. Comparing every meeting with every other one would be the solution that takes four times as long.',
      },
      {
        kind: 'one', topics: ['refactoring', 'solid'], prompt: '“For several people, you could also write a new algorithm that compares their calendars. Why use the existing function?”',
        options: ['One tested algorithm is easier to trust and to change than two', 'New functions slow down a program, since each has to be loaded', 'It is forbidden to have two functions with loops', 'Because the interview is over sooner'],
        answer: 0, why: 'All are free when nobody has a meeting, so it is the same question with a longer list. Seeing that a new problem is an old one is often the best solution.',
      },
      {
        kind: 'many', topics: ['unit-tests'], prompt: '“Which cases would you test for this function?”',
        options: ['No meetings at all', 'A meeting that fills the whole day', 'Meetings with long and with short titles', 'Two meetings, one directly after the other', 'The same meeting on a Monday and on a Tuesday'],
        answers: [0, 1, 3], why: 'These are the borders: nothing, everything, and a gap of length zero. The function knows neither titles nor days of the week.',
      },
      {
        kind: 'one', topics: ['requirements'], prompt: '“Users say: ‘The suggestions are useless.’ What do you do first?”',
        options: ['Make the function faster', 'Suggest more times, so that there is more to choose from', 'Explain to them that the function is correct', 'Ask for an example of a suggestion they did not want'],
        answer: 3, why: 'Perhaps they need time for lunch, or for the way between two buildings. The function can do exactly what was asked for and still solve the wrong problem.',
      },
    ],
    explain: {
      prompt: '“Walk me through your function with an example.”',
      points: ['Why you sort first', 'What your variable for the free time means in each step', 'How overlapping meetings are handled', 'What happens after the last meeting'],
      sample: 'Say the day goes from 9 to 17, with meetings from 9 to 12 and from 10 to 11. I sort by start, so I can go through the day once. I remember from when on the person is free, and that is 9 at first. The first meeting starts at 9, so there is no gap, and the person is free from 12. The second one ends at 11, but I keep the later time, so it stays at 12. After the last meeting, the rest of the day is left, from 12 to 17.',
    },
    lessons: ['unit-tests', 'refactoring'],
  },
  {
    ...base, id: 'code-undo', title: 'Undo and redo',
    about: 'A small text editor with a memory.',
    opening: 'We are building a text editor. Write the part that remembers what the user did, so that it can be undone.',
    asks: [
      { question: 'What is one step: a letter, or everything that was added at once?', answer: 'Everything that one call of type adds is one step.', fact: 'One call is one step' },
      { question: 'What happens to undone steps if the user types something new?', answer: 'They are gone. After typing, there is nothing to redo.', fact: 'After typing something new, there is nothing left to redo' },
      { question: 'What should undo do if there is nothing to undo?', answer: 'Nothing at all. No error.', fact: 'Undo and redo do nothing if there is no step' },
      { question: 'How many steps should it remember?', answer: 'All of them for now. But expect that we will want other kinds of steps soon.', fact: 'All steps are remembered, and other kinds of steps will follow' },
      { question: 'Which shortcut do we use on a Mac?', answer: 'The usual one. The keyboard is somebody else’s task.' },
      { question: 'Will it have a spelling check?', answer: 'Maybe one day. Not in this interview.' },
      { question: 'Which font should the text have?', answer: 'Your class only knows the text, not what it looks like.' },
      { question: 'Do you want it as an app or as a website?', answer: 'Both, which is why your part should not depend on either.' },
    ],
    rules: [
      'Write a class Editor with a property text, which is empty at first.',
      'type(added) adds something at the end of the text.',
      'undo() takes back the last step, and redo() repeats a step that was undone.',
    ],
    starter: `class Editor {
  constructor() {
    this.text = ''
  }

  type(added) {
    // Your code
  }

  undo() {
    // Your code
  }

  redo() {
    // Your code
  }
}
`,
    checks: [
      { name: 'Typing adds text', run: "const e = new Editor(); e.type('Hello'); e.type(' you'); return e.text", expect: 'Hello you' },
      { name: 'Undo takes back one step', run: "const e = new Editor(); e.type('Hello'); e.type(' you'); e.undo(); return e.text", expect: 'Hello' },
      { name: 'Undo works several times', run: "const e = new Editor(); e.type('a'); e.type('b'); e.type('c'); e.undo(); e.undo(); return e.text", expect: 'a' },
      { name: 'Redo repeats an undone step', run: "const e = new Editor(); e.type('Hello'); e.type(' you'); e.undo(); e.redo(); return e.text", expect: 'Hello you', hidden: true },
      { name: 'Several steps can be undone and repeated in order', run: "const e = new Editor(); e.type('a'); e.type('b'); e.type('c'); e.undo(); e.undo(); e.undo(); e.redo(); e.redo(); return e.text", expect: 'ab', hidden: true },
      { name: 'After typing, there is nothing to redo', run: "const e = new Editor(); e.type('a'); e.type('b'); e.undo(); e.type('c'); e.redo(); return e.text", expect: 'ac', hidden: true },
      { name: 'Undo and redo without a step do nothing', run: "const e = new Editor(); e.undo(); e.redo(); e.type('a'); e.redo(); e.undo(); e.undo(); return e.text", expect: '', hidden: true },
      { name: 'Two editors are independent', run: "const a = new Editor(); const b = new Editor(); a.type('x'); b.type('y'); b.undo(); return [a.text, b.text]", expect: ['x', ''], hidden: true },
    ],
    solution: `class Editor {
  constructor() {
    this.text = ''
    this.past = [] // earlier texts, the latest one last
    this.future = [] // undone texts, the next one last
  }

  type(added) {
    this.past.push(this.text)
    this.future = []
    this.text += added
  }

  undo() {
    if (this.past.length === 0) return
    this.future.push(this.text)
    this.text = this.past.pop()
  }

  redo() {
    if (this.future.length === 0) return
    this.past.push(this.text)
    this.text = this.future.pop()
  }
}
`,
    change: {
      task: 'Here is a new kind of step: remove(count) deletes that many characters from the end. It can be undone and redone like typing. If there are fewer characters than that, all of them go.',
      checks: [
        { name: 'Removes from the end', run: "const e = new Editor(); e.type('Hello'); e.remove(2); return e.text", expect: 'Hel' },
        { name: 'Removing can be undone', run: "const e = new Editor(); e.type('Hello'); e.remove(2); e.undo(); return e.text", expect: 'Hello' },
        { name: 'Typing and removing can be mixed', run: "const e = new Editor(); e.type('abc'); e.remove(1); e.type('x'); e.undo(); e.undo(); e.redo(); return e.text", expect: 'ab' },
        { name: 'Removing more than there is empties the text, and undo brings it all back', run: "const e = new Editor(); e.type('ab'); e.remove(5); const empty = e.text; e.undo(); return [empty, e.text]", expect: ['', 'ab'], hidden: true },
        { name: 'Removing nothing leaves the text as it is', run: "const e = new Editor(); e.type('ab'); e.remove(0); return e.text", expect: 'ab', hidden: true },
        { name: 'After removing, there is nothing to redo', run: "const e = new Editor(); e.type('ab'); e.type('c'); e.undo(); e.remove(1); e.redo(); return e.text", expect: 'a', hidden: true },
      ],
      solution: `class Editor {
  constructor() {
    this.text = ''
    this.past = []
    this.future = []
  }

  type(added) {
    this.change(this.text + added)
  }

  remove(count) {
    this.change(this.text.slice(0, Math.max(0, this.text.length - count)))
  }

  // Every kind of step goes through here, so each can be undone.
  change(next) {
    this.past.push(this.text)
    this.future = []
    this.text = next
  }

  undo() {
    if (this.past.length === 0) return
    this.future.push(this.text)
    this.text = this.past.pop()
  }

  redo() {
    if (this.future.length === 0) return
    this.past.push(this.text)
    this.text = this.future.pop()
  }
}
`,
    },
    review: {
      title: 'Undo', learned: 'Undo replaces the text before it has saved it for redo, so redo brings back the wrong one. And if there is nothing to undo, the text becomes undefined.',
      task: 'In a colleague’s version, undo works at first sight. Two lines of it are wrong. Which ones?',
      code: `class Editor {
  text = ''
  past = []
  future = []
  type(added) {
    this.past.push(this.text)
    this.future = []
    this.text += added
  }
  undo() {
    this.text = this.past.pop()
    this.future.push(this.text)
  }
  redo() {
    if (this.future.length === 0) return
    this.past.push(this.text)
    this.text = this.future.pop()
  }
}`,
      answer: [11, 12],
      notes: { 6: 'The old text is saved before it changes. That is right.', 7: 'After typing, there is nothing to redo. That was agreed.', 15: 'Without a step, redo does nothing. That is right.', 16: 'The current text is saved for the next undo. That is right.', 17: 'It takes the text that was undone last. That is right.' },
    },
    discuss: [
      {
        kind: 'one', topics: ['design-patterns'], prompt: '“You store the whole text for each step. For a book with 1 MB, that adds up. What is the alternative?”',
        options: ['Store only what each step has changed, and how to reverse it', 'Store the text only at every hundredth step, and skip the steps between', 'Keep the steps in a global variable', 'Compress the text on each key press, before anything else happens'],
        answer: 0, why: 'This is the command pattern: each step knows how to be done and undone. It saves memory and needs more care, because each kind of step has to reverse itself exactly.',
      },
      {
        kind: 'one', topics: ['solid'], prompt: '“We will add bold text, pictures and tables. How do you prepare the class for that?”',
        options: ['Write empty methods for all of them today', 'Add a parameter to type that says what kind of thing is typed, and check it in undo and in redo', 'Keep one place through which every change goes, so that undo does not need to know the kinds', 'Make a copy of the class for each kind'],
        answer: 2, why: 'New kinds are then additions, and undo stays as it is. Empty methods would be guesses about needs that nobody has described yet.',
      },
      {
        kind: 'one', topics: ['test-driven-development', 'unit-tests'], prompt: '“A user reports that redo sometimes brings back the wrong text. What is your first step?”',
        options: ['Rewrite the class, since it seems to be unreliable', 'Write a test that shows the problem', 'Remove redo until somebody has time for it', 'Ask all users to undo less often'],
        answer: 1, why: 'A failing test proves that you have understood the problem. It also shows when it is solved, and it stays there as a guard.',
      },
      {
        kind: 'sort', topics: ['coupling', 'solid'], prompt: '“Where does each task belong?”',
        groups: ['In your class', 'Somewhere else'],
        items: [['Remembering the last steps', 0], ['Deciding what undo does after typing', 0], ['Reacting to a key on the keyboard', 1], ['Saving the text as a file', 1]],
        why: 'The class knows the text and its history. It can then be used on a website and in an app, and it can be tested without a keyboard.',
      },
    ],
    explain: {
      prompt: '“Explain your two lists, and why you need both.”',
      points: ['What the first list holds, and what the second one holds', 'How a step moves from one to the other', 'Why typing empties one of them', 'What your solution costs in memory'],
      sample: 'The first list holds the texts from before each step, and the second one the texts I have undone. Undo puts the current text on the second list and takes the last one from the first. Redo does the reverse. When somebody types, the undone texts belong to a story that no longer exists, so I empty that list. I store whole texts, which is simple and safe but takes memory. For large texts, I would store only the changes.',
    },
    lessons: ['unit-tests', 'design-patterns'],
  },
]
