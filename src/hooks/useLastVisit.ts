import { useState } from 'react'
import { readJson, writeJson } from '../lib/storage'

const KEY = 'visits'
/** Two loads closer together than this count as one visit, so a reload does not erase "since your last visit". */
const SESSION_GAP_MS = 60 * 60 * 1000

interface Visits {
  /** When the current visit started. */
  current: string
  /** When the visit before it started, if there was one. */
  previous: string | null
}

function isVisits(v: unknown): v is Visits {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return typeof o.current === 'string' && (o.previous === null || typeof o.previous === 'string')
}

function asDate(iso: string | null): Date | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

/**
 * When this browser last opened Patchlight before the current visit, or null on a first visit.
 * Recorded once per mount, only in this browser; a reload within an hour keeps the same reference point.
 */
export function useLastVisit(now: Date): Date | null {
  const [previous] = useState<Date | null>(() => {
    const stored = readJson<Visits | null>(KEY, null, isVisits)
    const current = asDate(stored?.current ?? null)
    if (!current || now.getTime() - current.getTime() > SESSION_GAP_MS) {
      writeJson(KEY, { current: now.toISOString(), previous: current ? current.toISOString() : null })
      return current
    }
    return asDate(stored?.previous ?? null)
  })
  return previous
}
