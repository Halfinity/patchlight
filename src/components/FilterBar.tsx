import { useId } from 'react'
import type { Bucket } from '../types'
import type { AddedWindow, Filters, SortOrder } from '../lib/search'
import type { MinSeverity } from '../lib/severity'
import { DEFAULT_FILTERS, filtersActive } from '../lib/search'
import { BUCKET_META } from '../lib/triage'

const nf = new Intl.NumberFormat('en')

interface Props {
  filters: Filters
  onChange: (next: Filters) => void
  vendors: { name: string; count: number }[]
  resultCount: number
  lookupId: string | null
  onLookup: (id: string) => void
  hasWatchlist: boolean
  /** Entries added since the previous visit, or null on a first visit. */
  newCount: number | null
  /** The daily CVSS table: "ready" enables the severity controls. */
  cvssStatus: 'idle' | 'loading' | 'ready' | 'error'
}

export function FilterBar({ filters, onChange, vendors, resultCount, lookupId, onLookup, hasWatchlist, newCount, cvssStatus }: Props) {
  const hasCvss = cvssStatus === 'ready'
  const id = useId()
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value })
  const active = filtersActive(filters)

  return (
    <section className="filters" aria-label="Search and filters">
      <div className="filters-search">
        <label htmlFor={`${id}-q`} className="visually-hidden">
          Search the catalog
        </label>
        <input
          id={`${id}-q`}
          type="search"
          className="search"
          placeholder="Search by CVE id, vendor, product or keyword"
          value={filters.query}
          onChange={(e) => set('query', e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <kbd className="search-kbd" aria-hidden="true">
          /
        </kbd>
        {lookupId && (
          <button type="button" className="btn btn-small lookup" onClick={() => onLookup(lookupId)}>
            Look up {lookupId} outside the catalog
          </button>
        )}
      </div>

      <div className="filters-row">
        <label className="field">
          <span>Group</span>
          <select value={filters.bucket} onChange={(e) => set('bucket', e.target.value as Bucket | 'all')}>
            <option value="all">All groups</option>
            {(Object.keys(BUCKET_META) as Bucket[]).map((b) => (
              <option key={b} value={b}>
                {BUCKET_META[b].title}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Vendor</span>
          <select value={filters.vendor} onChange={(e) => set('vendor', e.target.value)}>
            <option value="">Any vendor</option>
            {vendors.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.count})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Added to KEV</span>
          <select value={filters.addedWithin} onChange={(e) => set('addedWithin', e.target.value as AddedWindow)}>
            <option value="any">Any time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </label>

        <label className="field">
          <span>Severity</span>
          <select value={filters.minSeverity} disabled={!hasCvss} onChange={(e) => set('minSeverity', e.target.value as MinSeverity)}>
            <option value="any">{hasCvss ? 'Any severity' : cvssStatus === 'error' ? 'Scores unavailable' : 'Loading scores'}</option>
            <option value="critical">Critical only</option>
            <option value="high">High and above</option>
            <option value="medium">Medium and above</option>
          </select>
        </label>

        <label className="field">
          <span>Order</span>
          <select value={filters.sort} disabled={!hasCvss} onChange={(e) => set('sort', e.target.value as SortOrder)}>
            <option value="urgency">By CISA dates</option>
            <option value="severity">By CVSS score</option>
          </select>
        </label>

        <label className="check">
          <input type="checkbox" checked={filters.ransomwareOnly} onChange={(e) => set('ransomwareOnly', e.target.checked)} />
          <span>Ransomware use</span>
        </label>

        <label className="check">
          <input type="checkbox" checked={filters.watchlistOnly} disabled={!hasWatchlist} onChange={(e) => set('watchlistOnly', e.target.checked)} />
          <span>On my watchlist{!hasWatchlist && <span className="check-hint"> (empty so far)</span>}</span>
        </label>

        <label className="check">
          <input type="checkbox" checked={filters.newOnly} disabled={newCount === null} onChange={(e) => set('newOnly', e.target.checked)} />
          <span>
            Since last visit
            {newCount === null ? <span className="check-hint"> (first visit)</span> : <span className="check-hint"> ({nf.format(newCount)})</span>}
          </span>
        </label>

        <p className="filters-count">
          <span aria-live="polite" aria-atomic="true">
            {active ? `${nf.format(resultCount)} matching` : `${nf.format(resultCount)} entries`}
          </span>
          {active && (
            <>
              {' '}
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  // Order is a view setting, not a filter: it survives a clear.
                  onChange({ ...DEFAULT_FILTERS, sort: filters.sort })
                  document.getElementById(`${id}-q`)?.focus()
                }}
              >
                Clear filters
              </button>
            </>
          )}
        </p>
      </div>
    </section>
  )
}
