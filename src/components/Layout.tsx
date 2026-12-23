import { useEffect } from 'react'
import { Link, matchPath, Outlet, useLocation } from 'react-router'
import { trackOf, trackPath, tracks } from '../content/course'
import { findLesson } from '../content/lessons'
import { findInterview } from '../interview/interviews'
import { findTest } from '../content/tests'

/** The subject that a page belongs to, also for its lessons, quizzes and tests. */
function subjectAt(pathname: string) {
  const id = (pattern: string) => matchPath(pattern, pathname)?.params.id
  const lesson = findLesson(id('/learn/:id/*'))
  const test = findTest(id('/test/:id'))
  const interview = findInterview(id('/interview/:id'))
  return tracks.find((t) => trackPath(t) === pathname || t.id === interview?.track) ?? (lesson && trackOf(lesson.title)) ?? (test && trackOf(test.module))
}

export function Layout() {
  const { pathname, hash, key } = useLocation()
  const current = subjectAt(pathname)
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="btn absolute left-4 top-2 z-10 -translate-y-20 bg-accent text-[#10223a] focus:translate-y-0">Skip to content</a>
      <header className="bg-band">
        <nav aria-label="Main" className="wrap flex min-h-16 flex-wrap items-center justify-between gap-x-6 py-2">
          <Link to="/" className="flex min-h-11 items-center font-display text-xl font-semibold">Engineering lab</Link>
          <div className="flex gap-x-6">
            {tracks.map((t) => (
              <Link
                key={t.id} to={trackPath(t)} aria-current={t === current ? 'true' : undefined}
                className={`flex min-h-11 items-center font-semibold decoration-2 underline-offset-8 hover:underline ${t === current ? 'underline' : ''}`}
              >
                {t.title}
              </Link>
            ))}
          </div>
        </nav>
      </header>
      <main id="main" className="flex flex-1 flex-col"><Outlet /></main>
      <footer className="border-t border-line">
        <p className="wrap py-6 text-sm text-muted">Your progress is saved only in this browser.</p>
      </footer>
    </div>
  )
}
