import type { ComponentType } from 'react'
import { doublesQuiz, integrationQuiz, tddQuiz, unitQuiz } from './testingQuizzes'
import { DoublesLab, IntegrationLab, TddLab, UnitTestLab } from '../labs/TestingLabs'
import { DoublesLesson, IntegrationLesson, TddLesson, UnitTestLesson } from '../lessons/testingLessons'
import { doublesMissions, integrationMissions, tddMissions, unitMissions } from '../sim/testing'
import { ciQuiz, gitQuiz, releaseQuiz, reviewQuiz } from './deliveryQuizzes'
import { CiLab, GitLab, ReleaseLab } from '../labs/DeliveryLabs'
import { CiLesson, GitLesson, ReleaseLesson, ReviewLesson } from '../lessons/deliveryLessons'
import { ciMissions, gitMissions, releaseMissions, reviewMissions } from '../sim/delivery'
import { agileQuiz, debtQuiz, estimationQuiz, requirementsQuiz } from './planningQuizzes'
import { AgileLab, DebtLab, EstimationLab, RequirementsLab } from '../labs/PlanningLabs'
import { AgileLesson, DebtLesson, EstimationLesson, RequirementsLesson } from '../lessons/planningLessons'
import { agileMissions, debtMissions, estimationMissions, requirementsMissions } from '../sim/planning'
import { CachingLesson } from '../lessons/CachingLesson'
import { CdnLesson } from '../lessons/CdnLesson'
import { CapLesson } from '../lessons/CapLesson'
import { DataModelLesson } from '../lessons/DataModelLesson'
import { IndexingLesson } from '../lessons/IndexingLesson'
import { ReplicationLesson } from '../lessons/ReplicationLesson'
import { ShardingLesson } from '../lessons/ShardingLesson'
import { ChatLesson, FeedLesson, ShortenerLesson, VideoLesson } from '../lessons/caseLessons'
import { RidesLesson, SuggestionsLesson, SyncLesson, TicketsLesson } from '../lessons/moreCaseLessons'
import { CleanCodeLesson, CouplingLesson, PatternsLesson, RefactoringLesson, SolidLesson } from '../lessons/codeLessons'
import { FailureLesson } from '../lessons/FailureLesson'
import { QueueLesson } from '../lessons/QueueLesson'
import { RateLimitLesson } from '../lessons/RateLimitLesson'
import { RingLesson } from '../lessons/RingLesson'
import { ServicesLesson } from '../lessons/ServicesLesson'
import { ClientServerLesson } from '../lessons/ClientServerLesson'
import { DnsLesson } from '../lessons/DnsLesson'
import { HttpLesson } from '../lessons/HttpLesson'
import { LatencyLesson } from '../lessons/LatencyLesson'
import { LoadBalancingLesson } from '../lessons/LoadBalancingLesson'
import { CachingLab } from '../labs/CachingLab'
import { CdnLab } from '../labs/CdnLab'
import { CapLab } from '../labs/CapLab'
import { DataModelLab } from '../labs/DataModelLab'
import { IndexingLab } from '../labs/IndexingLab'
import { ReplicationLab } from '../labs/ReplicationLab'
import { ShardingLab } from '../labs/ShardingLab'
import { ChatLab, FeedLab, RidesLab, ShortenerLab, SuggestionsLab, SyncLab, TicketsLab, VideoLab } from '../labs/caseLabs'
import { CleanCodeLab, ReviewLab, SolidLab } from '../labs/CodeLab'
import { CouplingLab } from '../labs/CouplingLab'
import { PatternsLab } from '../labs/PatternsLab'
import { RefactoringLab } from '../labs/RefactoringLab'
import { FailureLab } from '../labs/FailureLab'
import { QueueLab } from '../labs/QueueLab'
import { RateLimitLab } from '../labs/RateLimitLab'
import { RingLab } from '../labs/RingLab'
import { ServicesLab } from '../labs/ServicesLab'
import { ClientServerLab } from '../labs/ClientServerLab'
import { DnsLab } from '../labs/DnsLab'
import { HttpLab } from '../labs/HttpLab'
import { LatencyLab } from '../labs/LatencyLab'
import { LoadBalancerLab } from '../labs/LoadBalancerLab'
import type { LessonProgress } from '../progress'
import { cachingMissions } from '../sim/caching'
import { cdnMissions } from '../sim/cdn'
import { capMissions } from '../sim/cap'
import { dataModelMissions } from '../sim/dataModel'
import { indexingMissions } from '../sim/indexing'
import { replicationMissions } from '../sim/replication'
import { shardingMissions } from '../sim/sharding'
import { chatMissions, feedMissions, shortenerMissions, videoMissions } from '../sim/cases'
import { ridesMissions, suggestionsMissions, syncMissions, ticketsMissions } from '../sim/moreCases'
import { cleanMissions, solidMissions } from '../sim/codeReading'
import { couplingMissions } from '../sim/coupling'
import { patternMissions } from '../sim/patterns'
import { refactoringMissions } from '../sim/refactoring'
import { failureMissions } from '../sim/failure'
import { serviceMissions } from '../sim/microservices'
import { queueMissions } from '../sim/queue'
import { limitMissions } from '../sim/rateLimit'
import { ringMissions } from '../sim/ring'
import { clientServerMissions } from '../sim/clientServer'
import { dnsMissions } from '../sim/dns'
import { httpMissions } from '../sim/http'
import { latencyMissions } from '../sim/latency'
import { missions as loadBalancingMissions } from '../sim/missions'
import { clientServerQuiz, dnsQuiz, httpQuiz, latencyQuiz } from './basicsQuizzes'
import { capQuiz, dataModelQuiz, indexingQuiz, replicationQuiz, shardingQuiz } from './dataQuizzes'
import { chatQuiz, feedQuiz, shortenerQuiz, videoQuiz } from './caseQuizzes'
import { ridesQuiz, suggestionsQuiz, syncQuiz, ticketsQuiz } from './moreCaseQuizzes'
import { cleanCodeQuiz, couplingQuiz, patternsQuiz, refactoringQuiz, solidQuiz } from './codeQuizzes'
import { failureQuiz, queueQuiz, rateLimitQuiz, ringQuiz, servicesQuiz } from './distributedQuizzes'
import { loadBalancingQuiz } from './loadBalancingQuiz'
import { cachingQuiz, cdnQuiz } from './scalingQuizzes'
import { passMark, type Question } from './quiz'

export interface Lesson {
  id: string // also the address and the key for saved progress
  title: string
  intro: string
  Lab: ComponentType<{ lessonId: string }>
  Article: ComponentType
  missionCount: number
  quiz: Question[]
}

/** Finished lessons, in course order. */
export const lessons: Lesson[] = [
  {
    id: 'client-and-server', title: 'Client and server',
    intro: 'Almost everything online is one program asking and another answering. Send some requests and see what happens when the answer never comes.',
    Lab: ClientServerLab, Article: ClientServerLesson, missionCount: clientServerMissions.length, quiz: clientServerQuiz,
  },
  {
    id: 'dns', title: 'DNS',
    intro: 'Before a browser can contact a site, it has to turn the name into an address. Follow a lookup, then see what caching does when the site moves.',
    Lab: DnsLab, Article: DnsLesson, missionCount: dnsMissions.length, quiz: dnsQuiz,
  },
  {
    id: 'http-and-apis', title: 'HTTP and APIs',
    intro: 'HTTP is the format of web requests and replies. Use it to read, add and delete books through a small practice API.',
    Lab: HttpLab, Article: HttpLesson, missionCount: httpMissions.length, quiz: httpQuiz,
  },
  {
    id: 'latency-and-throughput', title: 'Latency and throughput',
    intro: 'Latency is how long one request takes. Throughput is how many you can finish each second. Change the system and see which one moves.',
    Lab: LatencyLab, Article: LatencyLesson, missionCount: latencyMissions.length, quiz: latencyQuiz,
  },
  {
    id: 'load-balancing', title: 'Load balancing',
    intro: 'A load balancer sits in front of your servers and decides which one handles each request. Complete the four missions to see why that matters.',
    Lab: LoadBalancerLab, Article: LoadBalancingLesson, missionCount: loadBalancingMissions.length, quiz: loadBalancingQuiz,
  },
  {
    id: 'caching', title: 'Caching',
    intro: 'A cache keeps copies of data that is slow or costly to fetch. Use one to save an overloaded shop database, then deal with the outdated copies.',
    Lab: CachingLab, Article: CachingLesson, missionCount: cachingMissions.length, quiz: cachingQuiz,
  },
  {
    id: 'cdns', title: 'CDNs',
    intro: 'A content delivery network stores copies of your files in many cities. Turn the globe, place edge servers and watch faraway users speed up.',
    Lab: CdnLab, Article: CdnLesson, missionCount: cdnMissions.length, quiz: cdnQuiz,
  },
  {
    id: 'sql-and-nosql', title: 'SQL and NoSQL',
    intro: 'The same shop, stored in two ways. Read it, change it, and let the server crash at the worst moment to see what each design is good at.',
    Lab: DataModelLab, Article: DataModelLesson, missionCount: dataModelMissions.length, quiz: dataModelQuiz,
  },
  {
    id: 'indexing', title: 'Indexing',
    intro: 'An index lets a database find a few rows among millions without reading them all. Add indexes, run queries and see what they cost.',
    Lab: IndexingLab, Article: IndexingLesson, missionCount: indexingMissions.length, quiz: indexingQuiz,
  },
  {
    id: 'replication', title: 'Replication',
    intro: 'Replication keeps copies of the data on several servers. Slow down the copying, crash the leader, and find out when a saved post is really safe.',
    Lab: ReplicationLab, Article: ReplicationLesson, missionCount: replicationMissions.length, quiz: replicationQuiz,
  },
  {
    id: 'sharding', title: 'Sharding',
    intro: 'When the data or the writes are too much for one machine, you split them over several. Choose how to split 10,000 users and watch the load.',
    Lab: ShardingLab, Article: ShardingLesson, missionCount: shardingMissions.length, quiz: shardingQuiz,
  },
  {
    id: 'cap-theorem', title: 'CAP theorem',
    intro: 'Two data centers sell the same tickets. Cut the cable between them and decide: refuse to sell, or risk selling too many?',
    Lab: CapLab, Article: CapLesson, missionCount: capMissions.length, quiz: capQuiz,
  },
  {
    id: 'message-queues', title: 'Message queues',
    intro: 'A queue lets one program leave work for another. Survive a rush of orders, then crash a worker and find out who pays twice.',
    Lab: QueueLab, Article: QueueLesson, missionCount: queueMissions.length, quiz: queueQuiz,
  },
  {
    id: 'microservices', title: 'Microservices',
    intro: 'One large program or many small ones? Build the same shop both ways, crash its parts, and compare what still works and how fast.',
    Lab: ServicesLab, Article: ServicesLesson, missionCount: serviceMissions.length, quiz: servicesQuiz,
  },
  {
    id: 'consistent-hashing', title: 'Consistent hashing',
    intro: 'Data has to live somewhere, even when servers come and go. Put servers and keys on a ring and see how little has to move.',
    Lab: RingLab, Article: RingLesson, missionCount: ringMissions.length, quiz: ringQuiz,
  },
  {
    id: 'rate-limiting', title: 'Rate limiting',
    intro: 'One client should not be able to spoil a service for everyone. Let a bot attack, then find a limit that stops it and nobody else.',
    Lab: RateLimitLab, Article: RateLimitLesson, missionCount: limitMissions.length, quiz: rateLimitQuiz,
  },
  {
    id: 'handling-failure', title: 'Handling failure',
    intro: 'Something is always broken. Let a payment service hang, watch it freeze the whole shop, and use the tools that keep the damage small.',
    Lab: FailureLab, Article: FailureLesson, missionCount: failureMissions.length, quiz: failureQuiz,
  },
  {
    id: 'url-shortener', title: 'URL shortener',
    intro: 'Short links, opened thousands of times a second. Place the parts, connect them and send traffic through your own design.',
    Lab: ShortenerLab, Article: ShortenerLesson, missionCount: shortenerMissions.length, quiz: shortenerQuiz,
  },
  {
    id: 'chat-app', title: 'Chat app',
    intro: 'Messages have to arrive without being asked for. Design a chat for a few thousand people, then for hundreds of thousands.',
    Lab: ChatLab, Article: ChatLesson, missionCount: chatMissions.length, quiz: chatQuiz,
  },
  {
    id: 'news-feed', title: 'News feed',
    intro: 'Everyone sees a different page, made of posts by others. Decide when to build it, and what to do about 20 million followers.',
    Lab: FeedLab, Article: FeedLesson, missionCount: feedMissions.length, quiz: feedQuiz,
  },
  {
    id: 'video-streaming', title: 'Video streaming',
    intro: 'Few people upload and very many watch. Design both sides, for good connections and bad ones, all over the world.',
    Lab: VideoLab, Article: VideoLesson, missionCount: videoMissions.length, quiz: videoQuiz,
  },
  {
    id: 'ride-sharing', title: 'Ride sharing',
    intro: 'Thousands of cars move all the time, and one of them should come to you. Take in every position, and find the nearest driver at once.',
    Lab: RidesLab, Article: RidesLesson, missionCount: ridesMissions.length, quiz: ridesQuiz,
  },
  {
    id: 'ticket-sales', title: 'Ticket sales',
    intro: 'Everybody wants the best seats, at ten o’clock sharp. Sell each one exactly once, and survive the rush.',
    Lab: TicketsLab, Article: TicketsLesson, missionCount: ticketsMissions.length, quiz: ticketsQuiz,
  },
  {
    id: 'file-sync', title: 'File sync',
    intro: 'Save a file here and open it there. Move as little data as possible, and tell every device what is new.',
    Lab: SyncLab, Article: SyncLesson, missionCount: syncMissions.length, quiz: syncQuiz,
  },
  {
    id: 'search-suggestions', title: 'Search suggestions',
    intro: 'Guess what somebody is looking for while they type. Every letter is a request, and a late answer is worthless.',
    Lab: SuggestionsLab, Article: SuggestionsLesson, missionCount: suggestionsMissions.length, quiz: suggestionsQuiz,
  },
  {
    id: 'clean-code', title: 'Clean code',
    intro: 'Every line is written once and read many times. Make the same change in messy code and in clean code, and feel the difference.',
    Lab: CleanCodeLab, Article: CleanCodeLesson, missionCount: cleanMissions.length, quiz: cleanCodeQuiz,
  },
  {
    id: 'coupling', title: 'Coupling and cohesion',
    intro: 'Why does one small change break three other things? Move functions between modules until changes stay where they belong.',
    Lab: CouplingLab, Article: CouplingLesson, missionCount: couplingMissions.length, quiz: couplingQuiz,
  },
  {
    id: 'solid', title: 'SOLID principles',
    intro: 'Five principles that keep changes small. Read real code and point at the line that will cause trouble later.',
    Lab: SolidLab, Article: SolidLesson, missionCount: solidMissions.length, quiz: solidQuiz,
  },
  {
    id: 'design-patterns', title: 'Design patterns',
    intro: 'Known answers to common problems. Swap, wrap, subscribe and translate, and see what each pattern saves you.',
    Lab: PatternsLab, Article: PatternsLesson, missionCount: patternMissions.length, quiz: patternsQuiz,
  },
  {
    id: 'refactoring', title: 'Refactoring',
    intro: 'Clean up a program without breaking it. Two of the steps look harmless and are not. How soon will you notice?',
    Lab: RefactoringLab, Article: RefactoringLesson, missionCount: refactoringMissions.length, quiz: refactoringQuiz,
  },
  {
    id: 'unit-tests', title: 'Unit tests',
    intro: 'A test that passes proves less than you think. Choose a few ages for a ticket shop, and catch six broken versions of the same program.',
    Lab: UnitTestLab, Article: UnitTestLesson, missionCount: unitMissions.length, quiz: unitQuiz,
  },
  {
    id: 'integration-tests', title: 'Integration tests',
    intro: 'Every part works, and the shop does not. Find eight hidden faults with the right mix of small and large tests.',
    Lab: IntegrationLab, Article: IntegrationLesson, missionCount: integrationMissions.length, quiz: integrationQuiz,
  },
  {
    id: 'test-doubles', title: 'Test doubles',
    intro: 'How do you test a payment without paying? Replace the clock, the bank and the mailer, and find out when you have replaced too much.',
    Lab: DoublesLab, Article: DoublesLesson, missionCount: doublesMissions.length, quiz: doublesQuiz,
  },
  {
    id: 'test-driven-development', title: 'Test-driven development',
    intro: 'Write the test first, see it fail, then write the code. Let a small function grow one test at a time.',
    Lab: TddLab, Article: TddLesson, missionCount: tddMissions.length, quiz: tddQuiz,
  },
  {
    id: 'version-control', title: 'Version control',
    intro: 'Undo mistakes, work side by side and bring everything together again. Build a history of commits and settle a conflict.',
    Lab: GitLab, Article: GitLesson, missionCount: gitMissions.length, quiz: gitQuiz,
  },
  {
    id: 'code-review', title: 'Code review',
    intro: 'Tests pass, and the change is still wrong. Read four changes like a colleague would, and point at what matters.',
    Lab: ReviewLab, Article: ReviewLesson, missionCount: reviewMissions.length, quiz: reviewQuiz,
  },
  {
    id: 'continuous-integration', title: 'Continuous integration',
    intro: 'Ten changes arrive, and six of them are broken. Build a pipeline that stops them without making everyone wait.',
    Lab: CiLab, Article: CiLesson, missionCount: ciMissions.length, quiz: ciQuiz,
  },
  {
    id: 'safe-releases', title: 'Safe releases',
    intro: 'The new version has a bug that nobody has found. Release it anyway, and keep the damage small.',
    Lab: ReleaseLab, Article: ReleaseLesson, missionCount: releaseMissions.length, quiz: releaseQuiz,
  },
  {
    id: 'requirements', title: 'Requirements',
    intro: 'People say what they want and forget what they need. Interview the owner of a hair salon, then decide what to build.',
    Lab: RequirementsLab, Article: RequirementsLesson, missionCount: requirementsMissions.length, quiz: requirementsQuiz,
  },
  {
    id: 'estimation', title: 'Estimation',
    intro: 'When will it be done? Make a promise, run the project 1,000 times, and see how often you would have kept it.',
    Lab: EstimationLab, Article: EstimationLesson, missionCount: estimationMissions.length, quiz: estimationQuiz,
  },
  {
    id: 'agile-and-scrum', title: 'Agile and Scrum',
    intro: 'A good plan made on day one can still be the wrong plan. Lead a team through four sprints, and listen to its users.',
    Lab: AgileLab, Article: AgileLesson, missionCount: agileMissions.length, quiz: agileQuiz,
  },
  {
    id: 'technical-debt', title: 'Technical debt',
    intro: 'Shortcuts make you fast today and slow tomorrow. Spend twelve weeks deciding when to borrow time and when to pay it back.',
    Lab: DebtLab, Article: DebtLesson, missionCount: debtMissions.length, quiz: debtQuiz,
  },
]

export const lessonPath = (lesson: Lesson) => `/learn/${lesson.id}`
export const findLesson = (id?: string) => lessons.find((l) => l.id === id)

export function lessonStatus(lesson: Lesson, progress: LessonProgress) {
  if (progress.missions >= lesson.missionCount && progress.quizScore >= passMark(lesson.quiz)) return 'Complete'
  return progress.missions > 0 || progress.quizScore > 0 ? 'In progress' : 'Start'
}
