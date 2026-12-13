import { useEffect, useMemo, useState } from 'react'
import type { CveDetails } from '../types'
import { CveNotFoundError, fetchCveDetails, readCachedDetails } from '../data/cve'

export type DetailsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; details: CveDetails; degraded: string | null }
  | { status: 'not-found' }
  | { status: 'error'; message: string }

interface Settled {
  key: string
  result: DetailsState
}

export function useCveDetails(cveId: string | null, enabled: boolean, attempt: number): DetailsState {
  const key = cveId && enabled ? `${cveId}#${attempt}` : ''
  // A synchronous cache hit needs no request at all.
  const cached = useMemo(() => (key && cveId ? readCachedDetails(cveId) : null), [key, cveId])
  const [settled, setSettled] = useState<Settled>({ key: '', result: { status: 'idle' } })

  useEffect(() => {
    if (!key || !cveId || cached) return
    const controller = new AbortController()
    fetchCveDetails(cveId, controller.signal)
      .then((r) => {
        if (!controller.signal.aborted) setSettled({ key, result: { status: 'ready', details: r.details, degraded: r.degraded } })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof CveNotFoundError) setSettled({ key, result: { status: 'not-found' } })
        else setSettled({ key, result: { status: 'error', message: err instanceof Error ? err.message : 'Lookup failed' } })
      })
    return () => controller.abort()
  }, [key, cveId, cached])

  if (!key) return { status: 'idle' }
  if (cached) return { status: 'ready', details: cached, degraded: null }
  if (settled.key !== key) return { status: 'loading' }
  return settled.result
}
