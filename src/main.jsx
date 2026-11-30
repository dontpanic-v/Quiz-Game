/**
 * main
 * ────
 * FILE    src/main.jsx
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   Entry point. Wraps the app in the router and all context providers:
 *   <ErrorBoundary> > <SettingsProvider> > <QuizLibraryProvider> > <QuizProvider> >
 *   <RouterProvider> > <App />
 *   The router's errorElement catches page crashes; ErrorBoundary catches the providers.
 *   A data router is needed for useBlocker (unsaved work in CreateQuizPage). App.jsx still
 *   holds the route table.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext.jsx'
import { QuizLibraryProvider } from './context/QuizLibraryContext.jsx'
import { QuizProvider } from './context/QuizContext.jsx'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/Layout/ErrorBoundary.jsx'
import ErrorPage from './pages/ErrorPage.jsx'

const router = createBrowserRouter([{ path: '*', element: <App />, errorElement: <ErrorPage /> }])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <SettingsProvider>
        <QuizLibraryProvider>
          <QuizProvider>
            <RouterProvider router={router} />
          </QuizProvider>
        </QuizLibraryProvider>
      </SettingsProvider>
    </ErrorBoundary>
  </StrictMode>,
)
