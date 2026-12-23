import type { Question } from './quiz'

export const loadBalancingQuiz: Question[] = [
  {
    kind: 'number',
    prompt: 'Each server handles 250 requests a second. Peak traffic is 1,400. How many servers do you need so that any one can fail at peak without errors?',
    answer: 7, unit: 'servers',
    why: '1,400 / 250 = 5.6, so 6 servers carry the peak. One more covers a failure.',
  },
  {
    kind: 'number',
    prompt: 'Round robin shares 400 requests a second between 4 servers. Three can handle 200 a second each, but one can handle only 60. Once its queue is full, what percentage of all requests fail?',
    answer: 10, unit: '%',
    why: 'Each server gets 100 a second. The slow one completes 60 and drops 40, and 40 of 400 is 10%. The others have plenty of room, but round robin does not notice.',
  },
  {
    kind: 'sort',
    prompt: 'Which kind of balancer does each job need?',
    groups: ['Layer 4 is enough', 'Needs layer 7'],
    items: [['Spread connections to a group of databases', 0], ['Choose a server using only address and port', 0], ['Send /images to a separate group of servers', 1], ['Choose a server based on a cookie', 1], ['Send a request again elsewhere after a 503 reply', 1]],
    why: 'Paths, cookies and status codes are inside the HTTP message, so the balancer has to read it. Layer 4 sees only addresses and ports.',
  },
  {
    kind: 'one',
    prompt: 'On one server, /health returns 200 whenever the program is running. Its database password expires, and every real page now returns 500. What does the balancer do?',
    options: ['It removes the server after a few 500 replies', 'It keeps sending users there', 'It restarts the program', 'It sends that server only half as much traffic'],
    answer: 1,
    why: 'A basic health check knows only what /health says. A good check tests what the server needs in order to do its job.',
  },
  {
    kind: 'one',
    prompt: 'You change /health so that it fails whenever the shared database is unreachable. What new risk does this bring?',
    options: [
      'The balancer can no longer detect that one server has crashed',
      'Every health check now counts as a user request',
      'The database can no longer be backed up',
      'A brief database fault can remove every server at once',
    ],
    answer: 3,
    why: 'All servers share the database, so all of them fail the check together. Even pages that do not need the database disappear. Checks should catch problems with one server, not with something they all share.',
  },
  {
    kind: 'many',
    prompt: 'Logins are kept in each server’s memory, so you turn on sticky sessions. Which problems remain?',
    options: ['Users are logged out when their server dies', 'Load can become uneven', 'Taking a server out for updates logs people out', 'Each request goes to a random server', 'Health checks stop working'],
    answers: [0, 1, 2],
    why: 'Sticky sessions keep each user on one server, which hides the problem without solving it. With sessions in a shared store, any server can take over.',
  },
  {
    kind: 'one',
    prompt: 'Identical servers handle downloads that last from 1 second to 10 minutes. Which method spreads the work best?',
    options: ['Least connections', 'Round robin', 'IP hash', 'Weighted, with equal weights'],
    answer: 0,
    why: 'Round robin gives out equal numbers of downloads, but one server may collect all the long ones. Counting open connections shows who is really busy. Equal weights behave just like round robin.',
  },
  {
    kind: 'number',
    prompt: 'A balancer checks each server every 10 seconds and removes it after 3 failed checks in a row. A server crashes just after passing a check. After about how many seconds is it removed?',
    answer: 30, unit: 'seconds',
    why: 'The checks after 10, 20 and 30 seconds fail, and the third one removes it. Until then it still gets its share of traffic.',
  },
]
