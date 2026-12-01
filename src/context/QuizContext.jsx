/**
 * QuizContext
 * ───────────
 * FILE    src/context/QuizContext.jsx
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   State of the game currently being played, shared by QuizPage and ResultsPage.
 *   Not saved to localStorage: refreshing mid-quiz starts over.
 *
 * EXPORT
 *   export function QuizProvider({ children })
 *   The context object lives in ./quizContextObject.js (ESLint react-refresh rule).
 *
 * CONTEXT VALUE (read by others through useQuiz())
 *   questions        Question[]
 *   currentIndex     number
 *   currentQuestion  Question | null          derived: questions[currentIndex] ?? null
 *   answers          AnswerRecord[]
 *   score            number                   derived: answers that are correct
 *   total            number                   derived: questions.length
 *   status           'idle' | 'playing' | 'finished'
 *   quizMeta         { title: string, setId: string | null }
 *   startQuiz        (questions, meta) => void   resets everything, status 'playing'
 *   submitAnswer     (selected: string | null) => boolean
 *                      Returns whether the answer was correct.
 *                      null means time ran out (counts as wrong).
 *                      Ignored (returns false) if the current question was already answered.
 *   goToQuestion     (index: number) => void   show that question; ignored if out of range
 *   finishQuiz       () => void   status 'finished'; ignored until every question is answered
 *   resetQuiz        () => void   back to empty + 'idle'
 *   abandonQuiz      () => void   if a game is 'playing', stop it ('idle'); otherwise no-op.
 *                      Used when the quiz page closes mid-game.
 *   leaveTarget      string | null   path the player asked to go to mid-game; while set,
 *                      QuizPage shows the "Leave this quiz?" dialog and pauses the timer
 *   requestLeave     (to: string) => void   ask to leave the game for `to`
 *   cancelLeave      () => void   close the dialog and keep playing
 *
 *   Question     = { id, question, answers: string[], correctAnswer, difficulty, category }
 *   AnswerRecord = { questionId, selected: string | null, isCorrect: boolean }
 */
import { useCallback, useMemo, useState } from 'react'
import { QuizContext } from './quizContextObject.js'
import { createId } from '../utils/createId.js'

const EMPTY_META = { title: '', setId: null }

// Answers are matched to questions by id. Damaged saved quizzes can have missing or repeated
// ids, which would make a new question look already answered, so those get a fresh id.
function withUniqueIds(questions) {
  const seen = new Set()
  return questions.map((question) => {
    const id = question.id && !seen.has(question.id) ? question.id : createId()
    seen.add(id)
    return id === question.id ? question : { ...question, id }
  })
}

export function QuizProvider({ children }) {
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [status, setStatus] = useState('idle')
  const [quizMeta, setQuizMeta] = useState(EMPTY_META)
  const [leaveTarget, setLeaveTarget] = useState(null)

  // Derived values: calculated on every render, never stored in state.
  const currentQuestion = questions[currentIndex] ?? null
  const score = answers.filter((a) => a.isCorrect).length
  const total = questions.length

  const startQuiz = useCallback((newQuestions, meta = {}) => {
    setQuestions(withUniqueIds(newQuestions))
    setCurrentIndex(0)
    setAnswers([])
    setQuizMeta({ ...EMPTY_META, ...meta })
    setLeaveTarget(null)
    setStatus('playing')
  }, [])

  const submitAnswer = useCallback(
    (selected) => {
      if (status !== 'playing' || !currentQuestion) return false
      if (answers.some((a) => a.questionId === currentQuestion.id)) return false

      const isCorrect = selected !== null && selected === currentQuestion.correctAnswer
      // Checked again here: a time-out and a click in the same moment are still one answer.
      setAnswers((prev) =>
        prev.some((a) => a.questionId === currentQuestion.id)
          ? prev
          : [...prev, { questionId: currentQuestion.id, selected, isCorrect }],
      )
      return isCorrect
    },
    [status, currentQuestion, answers],
  )

  const goToQuestion = useCallback(
    (index) => {
      if (index >= 0 && index < questions.length) setCurrentIndex(index)
    },
    [questions.length],
  )

  const finishQuiz = useCallback(() => {
    if (status === 'playing' && answers.length === questions.length) setStatus('finished')
  }, [status, answers.length, questions.length])

  const resetQuiz = useCallback(() => {
    setQuestions([])
    setCurrentIndex(0)
    setAnswers([])
    setQuizMeta(EMPTY_META)
    setLeaveTarget(null)
    setStatus('idle')
  }, [])

  const abandonQuiz = useCallback(() => {
    setLeaveTarget(null)
    setStatus((prev) => (prev === 'playing' ? 'idle' : prev))
  }, [])

  const requestLeave = useCallback((to) => setLeaveTarget(to), [])
  const cancelLeave = useCallback(() => setLeaveTarget(null), [])

  const value = useMemo(
    () => ({
      questions,
      currentIndex,
      currentQuestion,
      answers,
      score,
      total,
      status,
      quizMeta,
      startQuiz,
      submitAnswer,
      goToQuestion,
      finishQuiz,
      resetQuiz,
      abandonQuiz,
      leaveTarget,
      requestLeave,
      cancelLeave,
    }),
    [
      questions,
      currentIndex,
      currentQuestion,
      answers,
      score,
      total,
      status,
      quizMeta,
      startQuiz,
      submitAnswer,
      goToQuestion,
      finishQuiz,
      resetQuiz,
      abandonQuiz,
      leaveTarget,
      requestLeave,
      cancelLeave,
    ],
  )

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>
}
