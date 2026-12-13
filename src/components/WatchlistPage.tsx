import { useMemo, useState, type FormEvent } from 'react'
import type { CvssSummary, EpssScore, TriagedItem, WatchState } from '../types'
import { hrefFor } from '../hooks/useHashRoute'
import { shareDiff, shareUrl, type ShareState } from '../lib/share'
import { VulnRow } from './VulnRow'
import { EmptyState } from './States'
import { CopyButton } from './CopyButton'

interface Props {
  watch: WatchState
  pinnedSet: Set<string>
  items: TriagedItem[]
  byId: Map<string, TriagedItem>
  onTogglePin: (id: string) => void
  onFollow: (term: string) => boolean
  onUnfollow: (term: string) => void
  onClear: () => void
  epss: Map<string, EpssScore>
  cvss: Map<string, CvssSummary>
  vendors: string[]
  /** A list carried in by a shared link, waiting for the reader's decision. */
  incoming: ShareState | null
  onIncomingDone: () => void
}

export function WatchlistPage({ watch, pinnedSet, items, byId, onTogglePin, onFollow, onUnfollow, onClear, epss, cvss, vendors, incoming, onIncomingDone }: Props) {
  const [term, setTerm] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const pinnedItems = watch.pinned.map((id) => byId.get(id) ?? null)
  const matching = items.filter((i) => i.watchHits.length > 0 && !pinnedSet.has(i.entry.cveID))
  const hasList = watch.pinned.length > 0 || watch.following.length > 0
  const link = useMemo(() => shareUrl(watch, window.location.origin, window.location.pathname), [watch])
  const diff = useMemo(() => (incoming ? shareDiff(incoming, watch) : null), [incoming, watch])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const added = onFollow(term)
    setMessage(added ? `Now following “${term.trim()}”.` : term.trim().length < 2 ? 'Enter at least two characters.' : 'Already following that.')
    if (added) setTerm('')
  }

  const acceptIncoming = () => {
    if (!diff) return
    for (const t of diff.following) onFollow(t)
    for (const id of diff.pinned) onTogglePin(id)
    setMessage(`Added ${describe(diff)} from the shared link.`)
    onIncomingDone()
  }

  return (
    <div className="watchlist">
      <header className="page-head">
        <h1 className="page-title">Watchlist</h1>
        <p className="page-lede">
          Follow the vendors and products you run, and pin individual CVEs you want to keep an eye on. The list is saved in this browser only.
          The only thing that leaves the page is the CVE ids sent to the public sources named under About the data.
        </p>
      </header>

      {incoming && diff && (
        <section className="notice notice-share" role="region" aria-labelledby="share-in-heading">
          <div className="notice-body">
            <h2 id="share-in-heading" className="notice-title">
              Someone shared a watchlist with you
            </h2>
            {diff.following.length === 0 && diff.pinned.length === 0 ? (
              <p>Everything in the link is already on your watchlist.</p>
            ) : (
              <p>
                The link adds {describe(diff)}
                {diff.following.length > 0 && <>: {diff.following.join(', ')}</>}
                {diff.pinned.length > 0 && (
                  <>
                    {diff.following.length > 0 ? '; pins ' : ': '}
                    {diff.pinned.join(', ')}
                  </>
                )}
                . Nothing is added until you say so.
              </p>
            )}
          </div>
          <div className="notice-actions">
            {(diff.following.length > 0 || diff.pinned.length > 0) && (
              <button type="button" className="btn btn-on" onClick={acceptIncoming}>
                Add to my watchlist
              </button>
            )}
            <button type="button" className="btn" onClick={onIncomingDone}>
              {diff.following.length > 0 || diff.pinned.length > 0 ? 'Ignore' : 'Dismiss'}
            </button>
          </div>
        </section>
      )}

      <section className="panel" aria-labelledby="follow-heading">
        <h2 id="follow-heading" className="panel-title">
          Following
        </h2>
        <form className="follow-form" onSubmit={submit}>
          <label htmlFor="follow-term" className="visually-hidden">
            Vendor or product to follow
          </label>
          <input
            id="follow-term"
            list="vendor-suggestions"
            className="search"
            placeholder="Vendor or product, e.g. Fortinet"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            autoComplete="off"
          />
          <datalist id="vendor-suggestions">
            {vendors.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
          <button type="submit" className="btn">
            Follow
          </button>
        </form>
        <p className="muted small" role="status">
          {message}
        </p>
        {watch.following.length === 0 ? (
          <p className="muted">
            Not following anything yet. Matches move up the queue: a followed vendor added to KEV in the last 60 days goes straight to “Patch
            now”.
          </p>
        ) : (
          <ul className="chips" role="list">
            {watch.following.map((t) => (
              <li key={t} className="chip">
                <span>{t}</span>
                <button type="button" className="chip-x" onClick={() => onUnfollow(t)} aria-label={`Stop following ${t}`}>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="group" aria-labelledby="pinned-heading">
        <header className="group-head">
          <div>
            <h2 id="pinned-heading" className="group-title">
              Pinned
              <span className="group-count">{watch.pinned.length}</span>
            </h2>
            <p className="group-lede">CVEs you pinned by hand. They keep their group in the queue; pinning just keeps them within reach.</p>
          </div>
        </header>
        {pinnedItems.length === 0 ? (
          <EmptyState title="No pinned CVEs yet.">
            <p>Use the bookmark on any row, or the “Pin to watchlist” button on a vulnerability page.</p>
          </EmptyState>
        ) : (
          <ol className="rows" role="list">
            {pinnedItems.map((item, i) =>
              item ? (
                <VulnRow key={item.entry.cveID} item={item} pinned onTogglePin={onTogglePin} epss={epss.get(item.entry.cveID)} cvss={cvss.get(item.entry.cveID)} />
              ) : (
                <MissingRow key={watch.pinned[i]} id={watch.pinned[i]} onTogglePin={onTogglePin} />
              ),
            )}
          </ol>
        )}
      </section>

      <section className="group" aria-labelledby="matches-heading">
        <header className="group-head">
          <div>
            <h2 id="matches-heading" className="group-title">
              Matches
              <span className="group-count">{matching.length}</span>
            </h2>
            <p className="group-lede">Catalog entries whose vendor, product or name contains something you follow.</p>
          </div>
        </header>
        {matching.length === 0 ? (
          <EmptyState title={watch.following.length === 0 ? 'Follow a vendor to see matches.' : 'No catalog entries match what you follow.'} />
        ) : (
          <ol className="rows" role="list">
            {matching.slice(0, 60).map((item) => (
              <VulnRow key={item.entry.cveID} item={item} pinned={false} onTogglePin={onTogglePin} epss={epss.get(item.entry.cveID)} cvss={cvss.get(item.entry.cveID)} />
            ))}
          </ol>
        )}
        {matching.length > 60 && (
          <p className="muted small">
            Showing the 60 most recent of {matching.length}. Use the “On my watchlist” filter in the queue to see them all.
          </p>
        )}
      </section>

      {hasList && (
        <section className="panel" aria-labelledby="share-heading">
          <h2 id="share-heading" className="panel-title">
            Hand this list to a colleague
          </h2>
          <p>
            The link below carries your followed terms and pinned ids in the address itself. Nothing is uploaded anywhere; whoever opens it is
            asked before anything is added to their own watchlist.
          </p>
          <div className="share-row">
            <input className="share-url" readOnly value={link} aria-label="Share link" onFocus={(e) => e.currentTarget.select()} />
            <CopyButton text={() => link} label="Copy link" copiedLabel="Link copied" className="btn" />
          </div>
        </section>
      )}

      {hasList && (
        <p className="danger-zone">
          {confirmClear ? (
            <>
              Remove everything from this browser’s watchlist?{' '}
              <button type="button" className="btn btn-small btn-danger" autoFocus onClick={() => { onClear(); setConfirmClear(false) }}>
                Yes, clear it
              </button>{' '}
              <button type="button" className="btn btn-small" onClick={() => setConfirmClear(false)}>
                Keep it
              </button>
            </>
          ) : (
            <button type="button" className="link-button" onClick={() => setConfirmClear(true)}>
              Clear watchlist
            </button>
          )}
        </p>
      )}
    </div>
  )
}

function describe(diff: ShareState): string {
  const parts: string[] = []
  if (diff.following.length > 0) parts.push(`${diff.following.length} followed ${diff.following.length === 1 ? 'term' : 'terms'}`)
  if (diff.pinned.length > 0) parts.push(`${diff.pinned.length} pinned ${diff.pinned.length === 1 ? 'CVE' : 'CVEs'}`)
  return parts.join(' and ') || 'nothing new'
}

function MissingRow({ id, onTogglePin }: { id: string; onTogglePin: (id: string) => void }) {
  return (
    <li className="row row-missing">
      <a className="row-id" href={hrefFor({ name: 'cve', id })}>
        {id}
      </a>
      <div className="row-main">
        <p className="row-why">Not in the loaded CISA KEV catalog. Open it to look it up at NVD.</p>
      </div>
      <div className="row-side" />
      <button type="button" className="pin pin-on" onClick={() => onTogglePin(id)} aria-pressed aria-label={`Pin ${id} to your watchlist`} title="Pinned (click to unpin)">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 2.5h8v11.5l-4-3-4 3z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </button>
    </li>
  )
}
