/**
 * HomePage — Landing page: player greeting, setup chips, quick start.
 * ROUTE: /
 */
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ROUTES, APP_NAME, DIFFICULTIES, QUESTION_SOURCES } from '../siteConfig.js'
import { moveWithArrows } from '../utils/arrowKeys.js'
import { useSettings } from '../hooks/useSettings.js'
import styles from './HomePage.module.css'

export default function HomePage() {
  const navigate = useNavigate()
  const { settings, updateSettings } = useSettings()
  const playerName = settings.playerName.trim()
  const [nameInput, setNameInput] = useState('')
  const [nameError, setNameError] = useState(false)

  function handleSaveName(e) {
    e.preventDefault()
    const trimmed = nameInput.trim()
    setNameError(!trimmed)
    if (trimmed) {
      updateSettings({ playerName: trimmed })
    }
  }

  const difficultyLabel =
    settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)
  const sourceLabel =
    QUESTION_SOURCES.find((src) => src.id === settings.source)?.label ?? 'Open Trivia'

  return (
    <div className={styles.container}>
      <header className={styles.hero}>
        <h1 className={styles.title}>{APP_NAME}</h1>
        <p className={styles.tagline}>
          Test your knowledge. Pick&nbsp;a&nbsp;level. Beat&nbsp;your&nbsp;best.
        </p>
      </header>

      <div className={styles.actionGroup}>
        <div
          className={styles.levels}
          role="radiogroup"
          aria-label="Difficulty"
          onKeyDown={moveWithArrows}
        >
          {DIFFICULTIES.map((level) => {
            const isSelected = settings.difficulty === level
            return (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => updateSettings({ difficulty: level })}
                className={`${styles.level} ${isSelected ? styles.activeLevel : ''}`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTES.quiz)}
          className={styles.primaryBtn}
        >
          Start quiz
        </button>

        <div className={styles.secondaryGroup}>
          <Link to={ROUTES.myQuizzes} className={styles.secondaryBtn}>
            My Quizzes
          </Link>
          <Link to={ROUTES.leaderboard} className={styles.secondaryBtn}>
            Leaderboard
          </Link>
        </div>
      </div>

      <section className={styles.details} aria-label="Your game">
        <div className={styles.row}>
        {playerName ? (
          <>
            <p className={styles.greeting}>
              Welcome back, <strong>{playerName}</strong>!
            </p>
            <Link to={ROUTES.settings} className={styles.changeLink}>
              Change name
            </Link>
          </>
        ) : (
          <form onSubmit={handleSaveName} className={styles.nameForm}>
            <label htmlFor="player-name-input" className={styles.nameLabel}>
              Enter your player name
            </label>
            <div className={styles.nameRow}>
              <input
                id="player-name-input"
                type="text"
                maxLength={20}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value)
                  setNameError(false)
                }}
                aria-invalid={nameError}
                aria-describedby={nameError ? 'player-name-error' : undefined}
                placeholder="e.g. Alex"
                className={styles.nameInput}
                required
              />
              <button type="submit" className={styles.saveNameBtn}>
                Save
              </button>
            </div>
            {nameError && (
              <p id="player-name-error" role="alert" className={styles.nameError}>
                Enter at least one letter or number.
              </p>
            )}
          </form>
        )}
        </div>

        <div className={styles.row}>
          <p className={styles.setup}>
            {sourceLabel}, {difficultyLabel.toLowerCase()}, {settings.amount}&nbsp;questions
          </p>
          <Link
            to={ROUTES.settings}
            className={styles.changeLink}
            aria-label="Change quiz settings"
          >
            Change
          </Link>
        </div>
      </section>
    </div>
  )
}
