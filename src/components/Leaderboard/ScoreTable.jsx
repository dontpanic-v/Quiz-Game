/**
 * ScoreTable — Presentational table and card list displaying quiz score history.
 * PROPS: { results: Result[], emptyText?, startLabel?, onStart? }
 * onStart runs just before the empty state's link opens the quiz page.
 */
import { Link } from 'react-router-dom'
import { ROUTES } from '../../siteConfig.js'
import { Trophy } from 'lucide-react'
import Medal from './Medal.jsx'
import styles from './ScoreTable.module.css'

export default function ScoreTable({
  results = [],
  emptyText = 'No games yet. Play your first quiz!',
  startLabel = 'Start a quiz',
  onStart,
}) {
  if (!results || results.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Trophy size={40} className={styles.emptyIcon} aria-hidden="true" />
        <p className={styles.emptyText}>{emptyText}</p>
        <Link to={ROUTES.quiz} onClick={onStart} className={styles.playLink}>
          {startLabel}
        </Link>
      </div>
    )
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr>
            <th scope="col" className={styles.thRank}>#</th>
            <th scope="col" className={styles.thPlayer}>Player</th>
            <th scope="col">Quiz</th>
            <th scope="col" className={styles.thDiff}>Difficulty</th>
            <th scope="col" className={styles.thScore}>Score</th>
            <th scope="col" className={styles.thDate}>Date</th>
          </tr>
        </thead>
        <tbody className={styles.tbody}>
          {results.map((result, idx) => {
            const pct = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0
            const diff = (result.difficulty || 'easy').toLowerCase()
            const formattedDate = result.date ? new Date(result.date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'

            return (
              <tr key={result.id || idx} className={styles.row}>
                <td className={styles.tdRank} data-label="Rank">
                  <span className={styles.rankBadge}>
                    <Medal rank={idx + 1} />
                    {idx + 1}
                  </span>
                </td>
                <td className={styles.tdPlayer} data-label="Player">
                  {result.playerName || 'Anonymous'}
                </td>
                <td className={styles.tdQuiz} data-label="Quiz">
                  {result.quizTitle || 'Quiz'}
                </td>
                <td className={styles.tdDiff} data-label="Difficulty">
                  <span className={`${styles.badge} ${styles[diff] || styles.easy}`}>
                    {diff.charAt(0).toUpperCase() + diff.slice(1)}
                  </span>
                </td>
                <td className={styles.tdScore} data-label="Score">
                  <span className={styles.scoreText}>
                    <strong>{result.score}/{result.total}</strong>
                    <span className={styles.pct}> · {pct}%</span>
                  </span>
                </td>
                <td className={styles.tdDate} data-label="Date">
                  {formattedDate}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
