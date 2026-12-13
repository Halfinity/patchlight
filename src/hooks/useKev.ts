import { useCallback, useEffect, useState } from 'react'
import type { KevDataset } from '../types'
import { loadKev, type LoadAttempt } from '../data/kev'

export type KevState =
  | { status: 'loading'; dataset: KevDataset | null; attempts: LoadAttempt[] }
  | { status: 'ready'; dataset: KevDataset; attempts: LoadAttempt[] }
  | { status: 'error'; dataset: KevDataset | null; attempts: LoadAttempt[]; message: string }

interface Settled {
  /** Which load request this result belongs to. */
  tick: number
  dataset: KevDataset | null
  attempts: LoadAttempt[]
  error: string | null
}

export function useKev(): KevState & { reload: () => void } {
  const [tick, setTick] = useState(0)
  const [settled, setSettled] = useState<Settled>({ tick: -1, dataset: null, attempts: [], error: null })

  useEffect(() => {
    const controller = new AbortController()
    loadKev(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setSettled({ tick, dataset: result.dataset, attempts: result.attempts, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setSettled((s) => ({
          tick,
          dataset: s.dataset,
          attempts: [],
          error: err instanceof Error ? err.message : 'Unknown error while loading the catalog',
        }))
      })
    return () => controller.abort()
  }, [tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])

  // Loading is derived: a request is in flight whenever the settled result is for an older tick.
  if (settled.tick !== tick) return { status: 'loading', dataset: settled.dataset, attempts: [], reload }
  if (settled.error !== null) return { status: 'error', dataset: settled.dataset, attempts: settled.attempts, message: settled.error, reload }
  if (settled.dataset) return { status: 'ready', dataset: settled.dataset, attempts: settled.attempts, reload }
  return { status: 'error', dataset: null, attempts: settled.attempts, message: 'No catalog data', reload }
}
