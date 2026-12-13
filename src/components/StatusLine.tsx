import type { Bucket, DataProvenance, TriagedItem } from '../types'
import { daysBetween, formatDate, formatDateTime, localCalendarDay, parseIsoDate, relativeDays, startOfUtcDay } from '../lib/time'
import { freshness, originLabel } from '../lib/freshness'

interface Props {
  provenance: DataProvenance
  grouped: Record<Bucket, TriagedItem[]>
  total: number
  followingCount: number
  watchMatches: number
  /** The instant the queue was triaged against; passed in so render stays pure. */
  now: Date
  /** Previous visit and how many entries were added since; null on a first visit. */
  lastVisit: { at: Date; added: number } | null
  /** "Patch now" entries NVD rates critical; 0 when the CVSS table is not loaded. */
  criticalNow: number
}

const nf = new Intl.NumberFormat('en')

export function StatusLine({ provenance, grouped, total, followingCount, watchMatches, now, lastVisit, criticalNow }: Props) {
  const patch = grouped['patch-now'].length
  const watch = grouped.watch.length
  const released = parseIsoDate(provenance.dateReleased)
  const releasedDays = released ? Math.max(0, daysBetween(startOfUtcDay(released), localCalendarDay(now))) : 0
  const state = freshness(provenance)
  const visitDays = lastVisit ? Math.max(0, daysBetween(localCalendarDay(lastVisit.at), localCalendarDay(now))) : 0

  return (
    <section className="status" aria-labelledby="status-heading">
      <h1 id="status-heading" className="status-sentence">
        {provenance.origin === 'sample' ? (
          <>
            Showing <em>{nf.format(total)} sample entries</em> from the CISA catalog. The live feed could not be loaded.
          </>
        ) : (
          <>
            {nf.format(total)} vulnerabilities are known to be exploited. <em>{patch === 0 ? 'None' : nf.format(patch)}</em>{' '}
            {patch === 1 ? 'needs' : 'need'} patching now{criticalNow > 0 && <>, {criticalNow === patch ? (patch === 1 ? 'rated' : 'all rated') : `${nf.format(criticalNow)} of them rated`} critical</>}, {watch === 0 ? 'none' : nf.format(watch)} {watch === 1 ? 'is' : 'are'} worth watching
            {followingCount > 0 && (
              <>
                , and {watchMatches === 0 ? 'none' : nf.format(watchMatches)} {watchMatches === 1 ? 'matches' : 'match'} what you follow
              </>
            )}
            .
          </>
        )}
      </h1>
      <p className={`status-source status-${state}`}>
        <span>
          <strong>{originLabel(provenance)}.</strong> CISA KEV catalog {provenance.catalogVersion}, released{' '}
          {formatDate(provenance.dateReleased)} ({relativeDays(releasedDays)}), {provenance.via}
          {provenance.origin === 'live' && `, fetched ${formatDateTime(provenance.fetchedAt)}`}.
          {state === 'stale' && ` No newer CISA release has reached this copy in ${releasedDays} days.`}
          {state === 'sample' && ` Captured ${formatDate(provenance.fetchedAt)}; not current.`}
        </span>
      </p>
      {lastVisit && provenance.origin !== 'sample' && (
        <p className="status-visit">
          {lastVisit.added === 0 ? (
            <>Nothing has been added since your last visit ({relativeDays(visitDays)}).</>
          ) : (
            <>
              <strong>{nf.format(lastVisit.added)}</strong> {lastVisit.added === 1 ? 'entry has' : 'entries have'} been added since your last visit (
              {relativeDays(visitDays)}). They carry a change bar in the margin.
            </>
          )}
        </p>
      )}
    </section>
  )
}
