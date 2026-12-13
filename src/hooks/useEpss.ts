import { useEffect, useState } from 'react'
import type { EpssScore } from '../types'
import { fetchEpss } from '../data/epss'

export interface EpssState {
  scores: Map<string, EpssScore>
  status: 'idle' | 'loading' | 'ready' | 'error'
  message: string | null
}

interface Settled {
  key: string
  scores: Map<string, EpssScore>
  error: string | null
}

const EMPTY = new Map<string, EpssScore>()

/** Fetch EPSS for a set of CVE ids. Re-runs only when the id set actually changes. */
export function useEpss(cveIds: string[], enabled: boolean): EpssState {
  const key = enabled ? cveIds.slice().sort().join(',') : ''
  const [settled, setSettled] = useState<Settled>({ key: '', scores: EMPTY, error: null })

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    fetchEpss(key.split(','), controller.signal)
      .then((scores) => {
        if (!controller.signal.aborted) setSettled({ key, scores, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setSettled((s) => ({ key, scores: s.scores, error: err instanceof Error ? err.message : 'EPSS unavailable' }))
      })
    return () => controller.abort()
  }, [key])

  if (!key) return { scores: EMPTY, status: 'idle', message: null }
  // Keep showing the previous scores while a new set loads; most ids overlap between runs.
  if (settled.key !== key) return { scores: settled.scores, status: 'loading', message: null }
  if (settled.error) return { scores: settled.scores, status: 'error', message: settled.error }
  return { scores: settled.scores, status: 'ready', message: null }
}
