import { Link, useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { findLesson, lessonPath, lessons } from '../content/lessons'
import { passMark } from '../content/quiz'
import { course, trackOf, trackPath } from '../content/course'
import { tests } from '../content/tests'
import { useProgress } from '../progress'
import { NotFoundPage } from './NotFoundPage'

const link = 'inline-flex min-h-11 items-center font-semibold underline'

export function QuizPage() {
  const lesson = findLesson(useParams().id)
  const progress = useProgress(lesson?.id ?? '')
  if (!lesson) return <NotFoundPage />
  const needed = passMark(lesson.quiz)
  const passed = progress.quizScore >= needed
  const missionsLeft = Math.max(0, lesson.missionCount - progress.missions)
  const next = lessons[lessons.indexOf(lesson) + 1]
  // After the last lesson of a module, its test comes first.
  const module = course.find((m) => m.lessons.at(-1) === lesson.title)
  const test = tests.find((t) => t.module === module?.title)
  const onward = test ? { to: `/test/${test.id}`, label: `Take the ${test.title}` }
    : next ? { to: lessonPath(next), label: `Next lesson: ${next.title}` }
    : { to: trackPath(trackOf(lesson.title)!), label: 'All modules' }

  return (
    <section className="flex-1 bg-band">
      <title>{`${lesson.title} quiz | Engineering lab`}</title>
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:py-16">
        <div>
          <h1 className="text-[clamp(2rem,4vw,2.75rem)]">{lesson.title} quiz</h1>
          <p className="mt-3">Answer {needed} of {lesson.quiz.length} correctly to pass. Every part of an answer has to be right.</p>
          {passed && (
            <p className="mt-3">
              <strong>{missionsLeft === 0 ? 'Lesson complete.' : 'Quiz passed.'}</strong>
              {missionsLeft > 0 && ` Finish the missions in the lesson to complete it (${missionsLeft} left).`}
            </p>
          )}
          <div className="mt-4 flex flex-col items-start">
            <Link to={lessonPath(lesson)} className={link}>Back to the lesson</Link>
            {passed && <Link to={onward.to} className={link}>{onward.label}</Link>}
          </div>
        </div>
        <Quiz key={lesson.id} lessonId={lesson.id} questions={lesson.quiz} passMark={needed} />
      </div>
    </section>
  )
}
