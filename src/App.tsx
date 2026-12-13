import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useKev } from './hooks/useKev'
import { usePrefs } from './hooks/usePrefs'
import { useWatchlist } from './hooks/useWatchlist'
import { useEpss } from './hooks/useEpss'
import { useCvss } from './hooks/useCvss'
import { useHashRoute } from './hooks/useHashRoute'
import { useLastVisit } from './hooks/useLastVisit'
import { newSinceVisit } from './lib/visits'
import { applyFilters, asCveId, DEFAULT_FILTERS, filtersActive, orderItems, vendorOptions, type Filters } from './lib/search'
import { severityOf } from './lib/severity'
import { groupByBucket, triageAll } from './lib/triage'
import { TopBar } from './components/TopBar'
import { StatusLine } from './components/StatusLine'
import { DataNotice } from './components/DataNotice'
import { FilterBar } from './components/FilterBar'
import { Extent } from './components/Extent'
import { Activity } from './components/Activity'
import { QueueGroup } from './components/QueueGroup'
import { DetailView } from './components/DetailView'
import { WatchlistPage } from './components/WatchlistPage'
import { AboutPage } from './components/AboutPage'
import { LoadingQueue, ErrorState } from './components/States'
import './App.css'

export default function App() {
  const kev = useKev()
  const { prefs, update } = usePrefs()
  const wl = useWatchlist()
  const [route, navigate] = useHashRoute()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const routeChanged = useRef(false)

  // Re-triage every hour while the tab stays open, so "due today" follows the reader's calendar.
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setToday(new Date()), 60 * 60 * 1000)
    return () => window.clearInterval(id)
  }, [])
  const [visitStart] = useState(() => new Date())
  const lastVisit = useLastVisit(visitStart)

  const dataset = kev.dataset
  // First pass decides the groups (EPSS never affects them); EPSS is fetched for the top groups and then
  // folded back in as supporting context on each item.
  const baseItems = useMemo(() => (dataset ? triageAll(dataset.entries, wl.watch, today) : []), [dataset, wl.watch, today])
  const epssIds = useMemo(() => baseItems.filter((i) => i.bucket !== 'context').map((i) => i.entry.cveID), [baseItems])
  const epss = useEpss(epssIds, prefs.enrichFromApis && dataset !== null)
  // The CVSS table is a static file shipped with the site, so it needs no third-party permission.
  const cvss = useCvss(dataset !== null)
  const items = useMemo(() => (dataset && epss.scores.size > 0 ? triageAll(dataset.entries, wl.watch, today, epss.scores) : baseItems), [dataset, wl.watch, today, epss.scores, baseItems])
  const grouped = useMemo(() => groupByBucket(items), [items])
  const byId = useMemo(() => new Map(items.map((i) => [i.entry.cveID, i])), [items])
  const vendors = useMemo(() => vendorOptions(items), [items])
  const vendorNames = useMemo(() => vendors.map((v) => v.name), [vendors])

  const newIds = useMemo(() => newSinceVisit(items, lastVisit), [items, lastVisit])
  const filtered = useMemo(
    () => orderItems(applyFilters(items, filters, wl.pinnedSet, newIds, cvss.scores), filters.sort, cvss.scores),
    [items, filters, wl.pinnedSet, newIds, cvss.scores],
  )
  const criticalNow = useMemo(() => grouped['patch-now'].filter((i) => severityOf(cvss.scores.get(i.entry.cveID)) === 'critical').length, [grouped, cvss.scores])
  const filteredGroups = useMemo(() => groupByBucket(filtered), [filtered])
  const isFiltering = filtersActive(filters)

  const lookupId = useMemo(() => {
    const id = asCveId(filters.query)
    return id && !byId.has(id) ? id : null
  }, [filters.query, byId])

  const watchMatches = useMemo(() => items.filter((i) => i.watchHits.length > 0).length, [items])

  // On a page change: scroll to top, set the document title, and move focus to the main region.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    const title =
      route.name === 'cve' ? `${route.id} | Patchlight` : route.name === 'watchlist' ? 'Watchlist | Patchlight' : route.name === 'about' ? 'About the data | Patchlight' : 'Patchlight'
    document.title = title
    if (routeChanged.current) document.getElementById('main')?.focus({ preventScroll: true })
    routeChanged.current = true
  }, [route])

  // "/" jumps to the search box from anywhere, as in most tools engineers already use.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      const box = document.querySelector<HTMLInputElement>('input[type="search"]')
      if (!box) return
      e.preventDefault()
      box.focus()
      box.select()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openCve = useCallback((id: string) => navigate({ name: 'cve', id }), [navigate])
  const finishShare = useCallback(() => {
    // Drop the shared list from the address without adding a history entry, so a reload does not ask again.
    window.history.replaceState(null, '', '#/watchlist')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }, [])

  return (
    <div className="shell">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          // Hash routing owns the fragment, so move focus by hand instead of changing the URL.
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <TopBar route={route} theme={prefs.theme} onTheme={(theme) => update({ theme })} pinnedCount={wl.watch.pinned.length} />

      <main id="main" className="main" tabIndex={-1}>
        {route.name === 'about' && <AboutPage prefs={prefs} onPrefs={update} />}

        {route.name !== 'about' && (
          <DataNotice
            provenance={dataset?.provenance ?? null}
            attempts={kev.attempts}
            errorMessage={kev.status === 'error' ? kev.message : null}
            onReload={kev.reload}
          />
        )}

        {route.name === 'queue' && (
          <>
            {kev.status === 'loading' && !dataset && <LoadingQueue />}
            {kev.status === 'error' && !dataset && (
              <ErrorState title="Nothing to show yet." heading="h1" onRetry={kev.reload}>
                <p>The catalog could not be loaded from any source, including the bundled sample. Check the browser console for details.</p>
              </ErrorState>
            )}
            {dataset && (
              <>
                <StatusLine
                  provenance={dataset.provenance}
                  grouped={grouped}
                  total={items.length}
                  followingCount={wl.watch.following.length}
                  watchMatches={watchMatches}
                  now={today}
                  lastVisit={lastVisit ? { at: lastVisit, added: newIds.size } : null}
                  criticalNow={criticalNow}
                />
                <div className="overview">
                  <Extent grouped={grouped} total={items.length} bucket={filters.bucket} onBucket={(bucket) => setFilters((f) => ({ ...f, bucket }))} />
                  {dataset.provenance.origin !== 'sample' && <Activity items={items} now={today} />}
                </div>
                <FilterBar
                  filters={filters}
                  onChange={setFilters}
                  vendors={vendors}
                  resultCount={filtered.length}
                  lookupId={lookupId}
                  onLookup={openCve}
                  hasWatchlist={wl.watch.pinned.length > 0 || wl.watch.following.length > 0}
                  newCount={lastVisit ? newIds.size : null}
                  cvssStatus={cvss.status}
                />
                {cvss.status === 'error' && (
                  <p className="muted small inline-note" role="status">
                    CVSS scores are unavailable right now ({cvss.message}). Groups do not depend on them.
                  </p>
                )}
                {epss.status === 'error' && (
                  <p className="muted small inline-note" role="status">
                    EPSS scores are unavailable right now ({epss.message}). Groups do not depend on them.
                  </p>
                )}
                <div className="queue">
                  {(filters.bucket === 'all' || filters.bucket === 'patch-now') && (
                    <QueueGroup
                      bucket="patch-now"
                      items={filteredGroups['patch-now']}
                      pinnedSet={wl.pinnedSet}
                      onTogglePin={wl.togglePin}
                      epss={epss.scores}
                      cvss={cvss.scores}
                      newIds={newIds}
                      filtered={isFiltering}
                      provenance={dataset.provenance}
                    />
                  )}
                  {(filters.bucket === 'all' || filters.bucket === 'watch') && (
                    <QueueGroup
                      bucket="watch"
                      items={filteredGroups.watch}
                      pinnedSet={wl.pinnedSet}
                      onTogglePin={wl.togglePin}
                      epss={epss.scores}
                      cvss={cvss.scores}
                      newIds={newIds}
                      filtered={isFiltering}
                      provenance={dataset.provenance}
                    />
                  )}
                  {(filters.bucket === 'all' || filters.bucket === 'context') && (
                    <QueueGroup
                      bucket="context"
                      items={filteredGroups.context}
                      pinnedSet={wl.pinnedSet}
                      onTogglePin={wl.togglePin}
                      epss={epss.scores}
                      cvss={cvss.scores}
                      newIds={newIds}
                      filtered={isFiltering}
                      collapsed={!prefs.expandContext && !isFiltering}
                      provenance={dataset.provenance}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}

        {route.name === 'cve' && dataset && (
          <DetailView
            cveId={route.id}
            item={byId.get(route.id) ?? null}
            provenance={dataset.provenance}
            cvss={cvss.scores.get(route.id) ?? null}
            cvssAsOf={cvss.fetchedAt}
            pinned={wl.pinnedSet.has(route.id)}
            onTogglePin={wl.togglePin}
            isFollowing={wl.isFollowing}
            onFollow={(t) => void wl.follow(t)}
            onUnfollow={wl.unfollow}
            enrichEnabled={prefs.enrichFromApis}
            onEnableEnrich={() => update({ enrichFromApis: true })}
          />
        )}
        {route.name === 'cve' && !dataset && kev.status === 'loading' && <LoadingQueue />}

        {route.name === 'watchlist' && dataset && (
          <WatchlistPage
            watch={wl.watch}
            pinnedSet={wl.pinnedSet}
            items={items}
            byId={byId}
            onTogglePin={wl.togglePin}
            onFollow={wl.follow}
            onUnfollow={wl.unfollow}
            onClear={wl.clearAll}
            epss={epss.scores}
            cvss={cvss.scores}
            vendors={vendorNames}
            incoming={route.share ?? null}
            onIncomingDone={finishShare}
          />
        )}
        {route.name === 'watchlist' && !dataset && kev.status === 'loading' && <LoadingQueue />}
      </main>

      <footer className="footer">
        <div className="wrap">
          <p>
            Patchlight shows public data from CISA, NVD, CVE.org and FIRST and adds nothing of its own except the grouping rules described under{' '}
            <a href="#/about">About the data</a>. No accounts, no tracking, no server-side storage.
          </p>
          <p className="footer-notice">
            This product uses the NVD API but is not endorsed or certified by the NVD. CVE and CWE are trademarks of The MITRE
            Corporation. EPSS scores are published by FIRST. Full <a href="#/about">licensing and attribution</a>.
          </p>
        </div>
      </footer>
    </div>
  )
}
