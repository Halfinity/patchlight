/** Small, defensive wrapper around localStorage. Everything Patchlight remembers lives under one prefix. */

const PREFIX = 'patchlight:v1:'

function available(): boolean {
  try {
    const probe = `${PREFIX}__probe`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

const hasStorage = typeof window !== 'undefined' && available()

export function readJson<T>(key: string, fallback: T, validate?: (value: unknown) => value is T): T {
  if (!hasStorage) return fallback
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (validate && !validate(parsed)) return fallback
    return parsed as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): boolean {
  if (!hasStorage) return false
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    // Quota exceeded or private mode: fail quietly, the app keeps working in memory.
    return false
  }
}

export function remove(key: string): void {
  if (!hasStorage) return
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch {
    /* ignore */
  }
}

export const storageAvailable = hasStorage
