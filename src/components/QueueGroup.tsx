import { useState } from 'react'
import type { Bucket, CvssSummary, DataProvenance, EpssScore, TriagedItem } from '../types'
import { freshness } from '../lib/freshness'
import { formatDate } from '../lib/time'
import { BUCKET_META } from '../lib/triage'
import { groupAsText } from '../lib/exportText'
import { VulnRow } from './VulnRow'
import { EmptyState } from './States'
import { LightCharacter } from './LightCharacter'
import { CopyButton } from './CopyButton'

interface Props {
  bucket: Bucket
  items: TriagedItem[]
  pinnedSet: Set<string>
  onTogglePin: (id: string) => void
  epss: Map<string, EpssScore>
  cvss: Map<string, CvssSummary>
  /** Ids added since the reader's previous visit; rows carry a mark. */
  newIds: Set<string>
  /** Start collapsed, showing only the heading and a button to expand. */
  collapsed?: boolean
  pageSize?: number
  filtered: boolean
  provenance: DataProvenance
}

const nf = new Intl.NumberFormat('en')
const countLabel = (n: number) => (n === 1 ? '1 entry' : `${nf.format(n)} entries`)

export function QueueGroup({ bucket, items, pinnedSet, onTogglePin, epss, cvss, newIds, collapsed = false, pageSize = 40, filtered, provenance }: Props) {
  const meta = BUCKET_META[bucket]
  // A group that starts collapsed can be opened by the reader; an expanded one is always open.
  const [userOpened, setUserOpened] = useState(false)
  const open = !collapsed || userOpened
  const [shown, setShown] = useState(pageSize)
  const visible = items.slice(0, shown)
  const headingId = `group-${bucket}`
  const listId = `${headingId}-list`
  const copyable = bucket !== 'context' && items.length > 0

  return (
    <section className={`group group-${bucket}`} aria-labelledby={headingId}>
      <header className="group-head">
        <div>
          <h2 id={headingId} className="group-title">
            <LightCharacter bucket={bucket} />
            {meta.title}
            <span className="group-count" aria-label={countLabel(items.length)}>
              {nf.format(items.length)}
            </span>
          </h2>
          <p className="group-lede">{meta.lede}</p>
        </div>
        <div className="group-tools">
          {copyable && (
            <CopyButton
              text={() => groupAsText(bucket, items, provenance, new Date(), cvss)}
              label={filtered ? `Copy these ${nf.format(items.length)} as text` : 'Copy as text'}
              copiedLabel="Copied to clipboard"
            />
          )}
          {collapsed && items.length > 0 && (
            <button type="button" className="btn btn-quiet" onClick={() => setUserOpened((o) => !o)} aria-expanded={open} aria-controls={listId}>
              {open ? 'Hide' : `Show ${nf.format(items.length)}`}
            </button>
          )}
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyState title={filtered ? 'Nothing here matches your filters.' : bucket === 'patch-now' ? 'Nothing needs patching right now.' : 'Nothing to show.'}>
          {!filtered && bucket === 'patch-now' && (
            <p>
              Nothing in this copy of the catalog (CISA release {formatDate(provenance.dateReleased)}) is inside its remediation window or was
              added in the last week.
              {freshness(provenance) !== 'fresh' ? ' The copy is not current, so the live catalog may differ.' : ' New additions appear here first.'}
            </p>
          )}
        </EmptyState>
      ) : (
        <div id={listId} hidden={!open}>
          {open && (
            <>
              <ol className="rows" role="list">
                {visible.map((item) => (
                  <VulnRow
                    key={item.entry.cveID}
                    item={item}
                    pinned={pinnedSet.has(item.entry.cveID)}
                    onTogglePin={onTogglePin}
                    epss={epss.get(item.entry.cveID)}
                    cvss={cvss.get(item.entry.cveID)}
                    isNew={newIds.has(item.entry.cveID)}
                  />
                ))}
              </ol>
              {items.length > shown && (
                <div className="group-more">
                  <button type="button" className="btn btn-quiet" onClick={() => setShown((s) => s + pageSize)}>
                    Show {Math.min(pageSize, items.length - shown)} more of {nf.format(items.length)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
