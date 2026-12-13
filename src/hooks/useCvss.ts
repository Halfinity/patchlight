import { useEffect, useState } from 'react'
import type { CvssSummary } from '../types'
import { loadCvss } from '../data/cvss'

export interface CvssState {
  scores: Map<string, CvssSummary>
  /** When the snapshot job pulled the scores from NVD; null until loaded. */
  fetchedAt: string | null
  status: 'idle' | 'loading' | 'ready' | 'error'
  message: string | null
}

interface Settled {
  scores: Map<string, CvssSummary>
  fetchedAt: string | null
  error: string | null
}

const EMPTY = new Map<string, CvssSummary>()

/** Load the daily CVSS table once. Loading is derived: nothing has settled yet. */
export function useCvss(enabled: boolean): CvssState {
  const [settled, setSettled] = useState<Settled | null>(null)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    loadCvss(controller.signal)
      .then((table) => {
        if (!controller.signal.aborted) setSettled({ scores: table.scores, fetchedAt: table.fetchedAt, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setSettled({ scores: EMPTY, fetchedAt: null, error: err instanceof Error ? err.message : 'CVSS table unavailable' })
      })
    return () => controller.abort()
  }, [enabled])

  if (!enabled) return { scores: EMPTY, fetchedAt: null, status: 'idle', message: null }
  if (!settled) return { scores: EMPTY, fetchedAt: null, status: 'loading', message: null }
  if (settled.error) return { scores: EMPTY, fetchedAt: null, status: 'error', message: settled.error }
  return { scores: settled.scores, fetchedAt: settled.fetchedAt, status: 'ready', message: null }
}
