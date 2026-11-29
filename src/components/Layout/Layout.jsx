/**
 * Layout
 * ──────
 * FILE    src/components/Layout/Layout.jsx  (+ Layout.module.css)
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   Frame around every page: Navbar on top, the current page below it.
 *   Used as the parent <Route element={<Layout />}> in App.jsx.
 *
 * EXPORT
 *   export default function Layout()
 *
 * BEHAVIOR
 *   - <main> is max ~720px wide; on phones each page sets its own 16px side padding
 *   - Home is centered vertically, every other page starts at the top
 *   - fills at least the full screen height
 *   - scrolls to top when the route changes
 */
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../siteConfig.js'
import Navbar from './Navbar.jsx'
import styles from './Layout.module.css'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={pathname === ROUTES.home ? `${styles.main} ${styles.centered}` : styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
