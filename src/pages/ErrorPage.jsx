/**
 * ErrorPage — shown instead of a blank page or a technical message if a page crashes.
 * Used as the router's errorElement in main.jsx.
 */
import { ROUTES } from '../siteConfig.js'
import styles from './NotFoundPage.module.css'

export default function ErrorPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Something went wrong</h1>
      <p className={styles.message}>
        This page could not be shown. Your saved quizzes and scores are still on this device.
      </p>
      {/* A plain link: a full page load starts the app again from scratch. */}
      <a href={ROUTES.home} className="button">
        Back to Home
      </a>
    </main>
  )
}
