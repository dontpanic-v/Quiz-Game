/**
 * SettingsContext
 * ───────────────
 * FILE    src/context/SettingsContext.jsx
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   Global, persistent app data: the player's settings and the history of finished
 *   games. Saved to localStorage so it survives refresh and closing the browser.
 *
 * EXPORT
 *   export function SettingsProvider({ children })
 *   The context object lives in ./settingsContextObject.js (ESLint react-refresh rule).
 *
 * CONTEXT VALUE (read by others through useSettings())
 *   settings        { playerName, source, difficulty, amount, category }
 *   updateSettings  (changes) => void            merge changes into settings
 *   history         Result[]                     newest first
 *   addResult       (result without id) => void  adds id via createId(), puts it first
 *   clearHistory    () => void
 *
 *   Result = { id, playerName, quizTitle, difficulty, score, total, date (ISO string) }
 */
import { useCallback, useMemo } from 'react'
import { SettingsContext } from './settingsContextObject.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { createId } from '../utils/createId.js'
import {
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  OPEN_TRIVIA_CATEGORIES,
  QUESTION_AMOUNTS,
  QUESTION_SOURCES,
  STORAGE_KEYS,
} from '../siteConfig.js'
import { CAMBODIA_CATEGORIES } from '../data/cambodia/index.js'

const EMPTY_HISTORY = []

// Saved settings can come from an older version of the app. Anything that is no longer a
// valid choice falls back to its default, so the rest of the app can trust these values.
function cleanSettings(saved) {
  const source = QUESTION_SOURCES.some((s) => s.id === saved.source)
    ? saved.source
    : DEFAULT_SETTINGS.source
  const categories = source === 'cambodia' ? CAMBODIA_CATEGORIES : OPEN_TRIVIA_CATEGORIES
  const category = categories.some((c) => c.id === saved.category) ? saved.category : ''
  const amount = QUESTION_AMOUNTS.includes(saved.amount) ? saved.amount : DEFAULT_SETTINGS.amount

  const difficulty = DIFFICULTIES.includes(saved.difficulty)
    ? saved.difficulty
    : DEFAULT_SETTINGS.difficulty
  const playerName =
    typeof saved.playerName === 'string' ? saved.playerName : DEFAULT_SETTINGS.playerName

  return { ...saved, source, category, amount, difficulty, playerName }
}

// Same for past games: entries without a usable score are skipped, odd fields are dropped.
function cleanHistory(saved) {
  if (!Array.isArray(saved)) return EMPTY_HISTORY
  const text = (value) => (typeof value === 'string' ? value : '')

  return saved
    .filter((game) => game && Number.isFinite(game.score) && Number.isFinite(game.total))
    .map((game) => ({
      ...game,
      playerName: text(game.playerName),
      quizTitle: text(game.quizTitle),
      difficulty: DIFFICULTIES.includes(game.difficulty) ? game.difficulty : 'easy',
      date: Number.isNaN(Date.parse(game.date)) ? '' : game.date,
    }))
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useLocalStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  const [history, setHistory] = useLocalStorage(STORAGE_KEYS.history, EMPTY_HISTORY)

  const updateSettings = useCallback(
    (changes) => setSettings((prev) => ({ ...prev, ...changes })),
    [setSettings],
  )

  const addResult = useCallback(
    (result) =>
      setHistory((prev) => [
        { ...result, id: createId() },
        ...(Array.isArray(prev) ? prev : []),
      ]),
    [setHistory],
  )

  const clearHistory = useCallback(() => setHistory([]), [setHistory])

  const safeSettings = useMemo(() => cleanSettings(settings), [settings])
  const safeHistory = useMemo(() => cleanHistory(history), [history])

  const value = useMemo(
    () => ({
      settings: safeSettings,
      updateSettings,
      history: safeHistory,
      addResult,
      clearHistory,
    }),
    [safeSettings, updateSettings, safeHistory, addResult, clearHistory],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
