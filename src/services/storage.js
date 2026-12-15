/**
 * Thin persistence layer around localStorage.
 * Keeping storage access in one place makes it easy to replace
 * with a real API client later.
 */
export const STORAGE_PREFIX = 'restoplus.v1.'

const listeners = new Set()

export function notify() {
  listeners.forEach((listener) => {
    try {
      listener()
    } catch {
      /* A subscriber should never break the write flow. */
    }
  })
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function hasStore(key) {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) !== null
  } catch {
    return false
  }
}

export function writeStore(key, value, options = {}) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
    if (options.notify !== false) notify()
    return value
  } catch {
    throw new Error('Your browser storage is unavailable. Changes could not be saved.')
  }
}

export function removeStore(key, options = {}) {
  try {
    window.localStorage.removeItem(STORAGE_PREFIX + key)
    if (options.notify !== false) notify()
  } catch {
    throw new Error('Your browser storage is unavailable. Changes could not be saved.')
  }
}

// Keep tabs in sync: a status update made in an admin tab is reflected
// instantly in a client tab.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key.startsWith(STORAGE_PREFIX)) notify()
  })
}

export function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
