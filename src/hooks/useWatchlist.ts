import { useCallback, useEffect, useMemo, useState } from 'react'
import type { WatchState } from '../types'
import { readJson, writeJson } from '../lib/storage'
import { normalizeTerm } from '../lib/triage'

const KEY = 'watchlist'
const EMPTY: WatchState = { pinned: [], following: [] }

function isWatchState(v: unknown): v is WatchState {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (
    Array.isArray(o.pinned) &&
    o.pinned.every((x) => typeof x === 'string') &&
    Array.isArray(o.following) &&
    o.following.every((x) => typeof x === 'string')
  )
}

export function useWatchlist() {
  const [watch, setWatch] = useState<WatchState>(() => readJson(KEY, EMPTY, isWatchState))

  useEffect(() => {
    writeJson(KEY, watch)
  }, [watch])

  const pinnedSet = useMemo(() => new Set(watch.pinned), [watch.pinned])

  const togglePin = useCallback((cveId: string) => {
    setWatch((w) => (w.pinned.includes(cveId) ? { ...w, pinned: w.pinned.filter((id) => id !== cveId) } : { ...w, pinned: [cveId, ...w.pinned] }))
  }, [])

  const follow = useCallback(
    (term: string) => {
      const clean = term.trim().replace(/\s+/g, ' ')
      if (clean.length < 2) return false
      const duplicate = watch.following.some((t) => normalizeTerm(t) === normalizeTerm(clean))
      if (duplicate) return false
      setWatch((w) => (w.following.some((t) => normalizeTerm(t) === normalizeTerm(clean)) ? w : { ...w, following: [...w.following, clean] }))
      return true
    },
    [watch.following],
  )

  const unfollow = useCallback((term: string) => {
    setWatch((w) => ({ ...w, following: w.following.filter((t) => t !== term) }))
  }, [])

  const isFollowing = useCallback(
    (term: string) => watch.following.some((t) => normalizeTerm(t) === normalizeTerm(term)),
    [watch.following],
  )

  const clearAll = useCallback(() => setWatch(EMPTY), [])

  return { watch, pinnedSet, togglePin, follow, unfollow, isFollowing, clearAll }
}
