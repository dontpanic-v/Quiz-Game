/**
 * Navbar
 * ──────
 * FILE    src/components/Layout/Navbar.jsx  (+ Navbar.module.css)
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   Top navigation visible on every page.
 *
 * EXPORT
 *   export default function Navbar()
 *
 * BEHAVIOR
 *   - App name on the left, links to Home, My Quizzes, Leaderboard, Settings
 *   - Active link is highlighted
 *   - Up to 640px links collapse behind a menu button; the menu opens over the page and
 *     closes after a page change, a tap outside, or Escape (focus returns to the button)
 *   - While a quiz is playing, a link click calls requestLeave(to) instead of navigating;
 *     QuizPage then shows the "Leave this quiz?" dialog
 */
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { APP_NAME, ROUTES } from '../../siteConfig.js'
import { Menu, X } from 'lucide-react'
import { useQuiz } from '../../hooks/useQuiz.js'
import styles from './Navbar.module.css'

const LINKS = [
  { to: ROUTES.home, label: 'Home' },
  { to: ROUTES.myQuizzes, label: 'My Quizzes' },
  { to: ROUTES.leaderboard, label: 'Leaderboard' },
  { to: ROUTES.settings, label: 'Settings' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  // Close the menu on every page change, including the browser's Back button.
  const { key: locationKey } = useLocation()
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey)
  if (locationKey !== prevLocationKey) {
    setPrevLocationKey(locationKey)
    setIsOpen(false)
  }

  const headerRef = useRef(null)
  const menuBtnRef = useRef(null)
  const { status, requestLeave } = useQuiz()

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event) {
      if (!headerRef.current?.contains(event.target)) setIsOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      menuBtnRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Runs on every link click. Mid-game, hold the navigation and let QuizPage ask
  // "Leave this quiz?" (the same dialog as its own Leave button, with the timer paused).
  function handleNavigate(event, to) {
    // Opening in a new tab or window does not leave the game.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return

    setIsOpen(false)
    if (status === 'playing') {
      event.preventDefault()
      requestLeave(to)
    }
  }

  function linkClass(base, active) {
    return ({ isActive }) => (isActive ? `${base} ${active}` : base)
  }

  return (
    <header ref={headerRef} className={styles.navbarWrapper}>
      <nav className={styles.navbar} aria-label="Main">
        <Link
          to={ROUTES.home}
          className={styles.brand}
          onClick={(event) => handleNavigate(event, ROUTES.home)}
        >
          <span>{APP_NAME}</span>
        </Link>

        <div className={styles.desktopLinks}>
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === ROUTES.home}
              onClick={(event) => handleNavigate(event, to)}
              className={linkClass(styles.navLink, styles.activeNavLink)}
            >
              {label}
            </NavLink>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className={`${styles.iconBtn} ${styles.menuBtn}`}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            {isOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div id="mobile-menu" className={styles.mobileMenu}>
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === ROUTES.home}
              onClick={(event) => handleNavigate(event, to)}
              className={linkClass(styles.mobileNavLink, styles.activeNavLink)}
            >
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}
