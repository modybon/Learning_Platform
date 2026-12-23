import { Link, useParams } from 'react-router'
import { findLesson, lessonPath } from '../content/lessons'
import { passMark } from '../content/quiz'
import { useProgress } from '../progress'
import { NotFoundPage } from './NotFoundPage'

export function LessonPage() {
  const lesson = findLesson(useParams().id)
  const progress = useProgress(lesson?.id ?? '')
  if (!lesson) return <NotFoundPage />
  const { Lab, Article } = lesson

  return (
    <>
      <title>{`${lesson.title} | Engineering lab`}</title>
      <section className="bg-band">
        <div className="wrap pb-10 pt-6">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)]">{lesson.title}</h1>
          <p className="mb-6 mt-2 max-w-[70ch] text-lg">{lesson.intro}</p>
          <Lab key={lesson.id} lessonId={lesson.id} />
        </div>
      </section>
      <article className="prose wrap pb-12 pt-2"><Article /></article>
      <section className="bg-band">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10">
          <div>
            <h2 className="text-3xl">Check what you learned</h2>
            <p className="mt-2">
              {lesson.quiz.length} questions on applying the ideas, with an explanation after each answer.
              {progress.quizScore > 0 && ` Your best score is ${progress.quizScore} of ${lesson.quiz.length}.`}
            </p>
          </div>
          <Link to={`${lessonPath(lesson)}/quiz`} className="btn bg-accent text-[#10223a]">{progress.quizScore >= passMark(lesson.quiz) ? 'Retake the quiz' : 'Take the quiz'}</Link>
        </div>
      </section>
    </>
  )
}
