/**
 * saveStatus — remembers whether saving to localStorage works (full or blocked storage).
 * useLocalStorage reports every save; Layout shows a warning while any key fails.
 */
const failedKeys = new Set()
const listeners = new Set()

export function reportSave(key, ok) {
  if (ok === !failedKeys.has(key)) return
  if (ok) failedKeys.delete(key)
  else failedKeys.add(key)
  listeners.forEach((listener) => listener())
}

export function subscribeToSaves(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function hasSaveFailed() {
  return failedKeys.size > 0
}
