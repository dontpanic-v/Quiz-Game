/**
 * FallingPetals
 * ─────────────
 * FILE    src/components/Celebrate/FallingPetals.jsx  (+ FallingPetals.module.css)
 *
 * PURPOSE
 *   Lotus petals that fall once over the page after a win. Decoration only: hidden from
 *   screen readers, never blocks a tap, and left out with reduced motion.
 *
 * EXPORT
 *   export default function FallingPetals()
 */
import styles from './FallingPetals.module.css'

// Strong enough to show on the white page.
const COLORS = ['#f7cc4b', '#d9a92f', '#f3a6c0', '#e06a94']

// Looks random but is the same every time, so rendering stays pure (no Math.random).
// Returns 0 to 1; a different `seed` per property keeps them from lining up.
function scatter(i, seed) {
  const n = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453
  return n - Math.floor(n)
}

const PETAL_COUNT = 40

const PETALS = Array.from({ length: PETAL_COUNT }, (_, i) => ({
  // Spread evenly across the screen, then nudge each one.
  '--x': `${((i + scatter(i, 1)) / PETAL_COUNT) * 100}%`,
  '--delay': `${Math.round(scatter(i, 2) * 1800)}ms`,
  '--time': `${Math.round(2400 + scatter(i, 3) * 1600)}ms`,
  '--drift': `${Math.round(scatter(i, 4) * 160 - 80)}px`,
  '--spin': `${Math.round(180 + scatter(i, 5) * 540)}deg`,
  '--size': `${Math.round(10 + scatter(i, 6) * 10)}px`,
  '--color': COLORS[Math.floor(scatter(i, 7) * COLORS.length)],
}))

export default function FallingPetals() {
  return (
    <div className={styles.petals} aria-hidden="true">
      {PETALS.map((style, i) => (
        <span key={i} className={styles.petal} style={style} />
      ))}
    </div>
  )
}
