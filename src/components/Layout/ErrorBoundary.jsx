/**
 * ErrorBoundary
 * ─────────────
 * FILE    src/components/Layout/ErrorBoundary.jsx
 * OWNER   dontpanic (only dontpanic edits this file)
 *
 * PURPOSE
 *   Shows ErrorPage if anything inside it crashes. Wraps the context providers in main.jsx:
 *   they are outside the router, so its errorElement cannot catch a crash in them.
 *
 * EXPORT
 *   export default class ErrorBoundary({ children })
 *
 * RULES
 *   - Must be a class: React has no hook for this.
 *   - ErrorPage must not use the router or any context, because both may be gone.
 */
import { Component } from 'react'
import ErrorPage from '../../pages/ErrorPage.jsx'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? <ErrorPage /> : this.props.children
  }
}
