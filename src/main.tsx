import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/outfit/index.css'
import '@xyflow/react/dist/base.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { trackPath, tracks } from './content/course'
import { InterviewPage } from './pages/InterviewPage'
import { LessonPage } from './pages/LessonPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { StartPage } from './pages/StartPage'
import { SubjectPage } from './pages/SubjectPage'
import { TestPage } from './pages/TestPage'
import { QuizPage } from './pages/QuizPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<StartPage />} />
          {tracks.map((t) => <Route key={t.id} path={trackPath(t)} element={<SubjectPage key={t.id} track={t} />} />)}
          <Route path="learn/:id" element={<LessonPage />} />
          <Route path="learn/:id/quiz" element={<QuizPage />} />
          <Route path="test/:id" element={<TestPage />} />
          <Route path="interview/:id" element={<InterviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
