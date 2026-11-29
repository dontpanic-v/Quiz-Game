/**
 * useLocalStorage — persistent state synchronized with window.localStorage.
 * EXPORT: export function useLocalStorage(key, initialValue) -> [value, setValue]
 */
import { useState, useEffect } from 'react'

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
        window.localStorage.setItem(key, JSON.stringify(value))
      }
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [key, value])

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
