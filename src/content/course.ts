export interface Module { title: string; lessons: string[] }
export interface Track { id: string; title: string; about: string; headline: string; intro: string; modules: Module[] }

/** Every lesson, by subject. Titles found in lessons.ts are ready; the rest show as planned. */
export const tracks: Track[] = [
  {
    id: 'system-design', title: 'System design', about: 'How the parts of a large service work together.',
    headline: 'Learn system design on systems you can break',
    intro: 'Flood a server with traffic, crash it, then fix it. Each lesson pairs a live simulation with a short explanation and a quiz.',
    modules: [
      { title: 'Basics', lessons: ['Client and server', 'DNS', 'HTTP and APIs', 'Latency and throughput'] },
      { title: 'Scaling', lessons: ['Load balancing', 'Caching', 'CDNs'] },
      { title: 'Data', lessons: ['SQL and NoSQL', 'Indexing', 'Replication', 'Sharding', 'CAP theorem'] },
      { title: 'Distributed systems', lessons: ['Message queues', 'Microservices', 'Consistent hashing', 'Rate limiting', 'Handling failure'] },
      { title: 'Case studies', lessons: ['URL shortener', 'Chat app', 'News feed', 'Video streaming'] },
      { title: 'More case studies', lessons: ['Ride sharing', 'Ticket sales', 'File sync', 'Search suggestions'] },
    ],
  },
  {
    id: 'software-engineering', title: 'Software engineering', about: 'How to write code that a team can still change years later.',
    headline: 'Learn to write code that is easy to change',
    intro: 'Untangle messy modules, find the line that causes trouble, and clean up a program without breaking it. Each lesson has a lab and a quiz.',
    modules: [
      { title: 'Code quality', lessons: ['Clean code', 'Coupling and cohesion', 'SOLID principles', 'Design patterns', 'Refactoring'] },
      { title: 'Testing', lessons: ['Unit tests', 'Integration tests', 'Test doubles', 'Test-driven development'] },
      { title: 'Delivery', lessons: ['Version control', 'Code review', 'Continuous integration', 'Safe releases'] },
      { title: 'Planning', lessons: ['Requirements', 'Estimation', 'Agile and Scrum', 'Technical debt'] },
    ],
  },
]
export const course = tracks.flatMap((t) => t.modules)
export const trackPath = (track: Track) => `/${track.id}`
/** Finds the subject of a module or lesson by its title. */
export const trackOf = (title: string) => tracks.find((t) => t.modules.some((m) => m.title === title || m.lessons.includes(title)))
