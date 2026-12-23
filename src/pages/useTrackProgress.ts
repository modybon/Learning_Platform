import type { Track } from '../content/course'
import { lessons, lessonStatus, type Lesson } from '../content/lessons'
import { useAllProgress } from '../progress'

/** How far the learner is in one subject. `next` is the first unfinished lesson. */
export function useTrackProgress(track: Track) {
  const all = useAllProgress()
  const statusOf = (lesson: Lesson) => lessonStatus(lesson, all[lesson.id] ?? { missions: 0, quizScore: 0 })
  const titles = track.modules.flatMap((m) => m.lessons)
  const ready = lessons.filter((l) => titles.includes(l.title))
  return {
    statusOf,
    ready: ready.length,
    planned: titles.length - ready.length,
    complete: ready.filter((l) => statusOf(l) === 'Complete').length,
    started: ready.some((l) => statusOf(l) !== 'Start'),
    next: ready.find((l) => statusOf(l) !== 'Complete'),
  }
}
