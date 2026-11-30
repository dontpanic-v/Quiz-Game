/**
 * useLocalStorage — persistent state synchronized with window.localStorage.
 * EXPORT: export function useLocalStorage(key, initialValue) -> [value, setValue]
 */
import { useState, useEffect } from 'react'
import { reportSave } from '../utils/saveStatus.js'

// Saved values can be damaged or come from another version of the app. Only a value of the
// same kind as `initialValue` is accepted; saved objects are completed with its defaults.
function readSaved(item, initialValue) {
  if (item === null) return initialValue
  try {
    const parsed = JSON.parse(item)
    if (Array.isArray(initialValue)) return Array.isArray(parsed) ? parsed : initialValue
    if (typeof initialValue === 'object' && initialValue !== null) {
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? { ...initialValue, ...parsed }
        : initialValue
    }
    return parsed
  } catch {
    return initialValue
  }
}

// Whether a saved item can be used: readable, and of the same kind as `initialValue`.
function isUsable(item, initialValue) {
  try {
    const parsed = JSON.parse(item)
    if (Array.isArray(initialValue)) return Array.isArray(parsed)
    if (typeof initialValue !== 'object' || initialValue === null) return true
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
  } catch {
    return false
  }
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      if (typeof window === 'undefined') return initialValue
      return readSaved(window.localStorage.getItem(key), initialValue)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        // Damaged data is about to be replaced: keep a copy, so it can still be rescued.
        const saved = window.localStorage.getItem(key)
        if (saved !== null && !isUsable(saved, initialValue)) {
          window.localStorage.setItem(`${key}:backup`, saved)
        }
        window.localStorage.setItem(key, JSON.stringify(value))
        reportSave(key, true)
      }
    } catch {
      // Storage is full or blocked: Layout warns the player.
      reportSave(key, false)
    }
  }, [key, value, initialValue])

  useEffect(() => {
    if (typeof window === 'undefined') return

    function handleStorage(e) {
      if (e.key === key && e.storageArea === window.localStorage) {
        setValue(readSaved(e.newValue, initialValue))
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key, initialValue])

  return [value, setValue]
}
