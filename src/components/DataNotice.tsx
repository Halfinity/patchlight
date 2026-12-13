import type { DataProvenance } from '../types'
import type { LoadAttempt } from '../data/kev'
import { freshness } from '../lib/freshness'
import { formatDate } from '../lib/time'

interface Props {
  provenance: DataProvenance | null
  attempts: LoadAttempt[]
  errorMessage: string | null
  onReload: () => void
}

const STEP_LABEL: Record<LoadAttempt['step'], string> = {
  proxy: 'Site proxy of cisa.gov',
  snapshot: 'Snapshot committed with the site',
  cache: 'Copy kept in this browser',
  sample: 'Bundled sample',
}

export function DataNotice({ provenance, attempts, errorMessage, onReload }: Props) {
  if (errorMessage) {
    return (
      <div className="notice notice-alert" role="alert">
        <p>
          <strong>The catalog could not be loaded.</strong> {errorMessage}
        </p>
        <button type="button" className="btn btn-small" onClick={onReload}>
          Try again
        </button>
      </div>
    )
  }
  if (!provenance) return null
  const state = freshness(provenance)
  if (state === 'fresh') return null

  const failed = attempts.filter((a) => !a.ok && a.step !== 'cache')
  const chosen: LoadAttempt['step'] = provenance.origin === 'live' ? 'proxy' : provenance.origin === 'cached' ? 'cache' : provenance.origin
  const staleCopy =
    provenance.origin === 'live'
      ? 'This is the current catalog as served by cisa.gov; CISA has simply not published a newer release yet.'
      : provenance.origin === 'cached'
        ? 'Newer sources could not be reached, so the last copy this browser saw is shown. Reload once you are back online.'
        : 'CISA usually publishes on weekdays. If the gap is longer than a weekend, the daily snapshot refresh may have failed.'
  return (
    <div className={`notice ${state === 'sample' ? 'notice-sample' : 'notice-stale'}`} role="status">
      <p>
        {state === 'sample' ? (
          <>
            <strong>You are looking at sample data.</strong> It is a small subset of real CISA KEV entries captured on{' '}
            {formatDate(provenance.fetchedAt)} and not refreshed since. Groups and dates are calculated against today, so they do not reflect the
            current catalog.
          </>
        ) : (
          <>
            <strong>This copy of the catalog may be out of date.</strong> {staleCopy}
          </>
        )}
      </p>
      {failed.length > 0 && (
        <details className="notice-details">
          <summary>What was tried</summary>
          <ul>
            {attempts.map((a) => (
              <li key={a.step}>
                {STEP_LABEL[a.step]}: {a.ok ? (a.step === chosen ? 'used' : 'available') : 'unavailable'} ({a.detail})
              </li>
            ))}
          </ul>
        </details>
      )}
      <button type="button" className="btn btn-small" onClick={onReload}>
        Reload data
      </button>
    </div>
  )
}
