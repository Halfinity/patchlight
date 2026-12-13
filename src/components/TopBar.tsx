import type { Theme } from '../types'
import type { Route } from '../hooks/useHashRoute'
import { hrefFor } from '../hooks/useHashRoute'

interface Props {
  route: Route
  theme: Theme
  onTheme: (t: Theme) => void
  pinnedCount: number
}

export function TopBar({ route, theme, onTheme, pinnedCount }: Props) {
  const is = (name: Route['name']) => (route.name === name ? 'page' : undefined)
  return (
    <>
    <header className="topbar">
      <div className="wrap topbar-inner">
      <a className="wordmark" href={hrefFor({ name: 'queue' })} aria-label="Patchlight home">
        {/* A chart's light symbol: the flare that marks a lit beacon. */}
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">
          <path d="M11 1.5c3.2 5.1 5.4 8.3 5.4 11.4a5.4 5.4 0 0 1-10.8 0c0-3.1 2.2-6.3 5.4-11.4z" fill="var(--light)" />
          <circle cx="11" cy="13" r="2.1" fill="var(--land)" />
        </svg>
        Patchlight
      </a>
      <nav className="nav" aria-label="Main">
        <a href={hrefFor({ name: 'queue' })} aria-current={is('queue')}>
          Queue
        </a>
        <a href={hrefFor({ name: 'watchlist' })} aria-current={is('watchlist')}>
          Watchlist{pinnedCount > 0 && <span className="nav-count">{pinnedCount}</span>}
        </a>
        <a href={hrefFor({ name: 'about' })} aria-current={is('about')}>
          About the data
        </a>
      </nav>
      <label className="theme-pick">
        <span className="visually-hidden">Colour theme</span>
        <select value={theme} onChange={(e) => onTheme(e.target.value as Theme)} aria-label="Colour theme">
          <option value="auto">Theme: system</option>
          <option value="light">Theme: light</option>
          <option value="dark">Theme: dark</option>
        </select>
      </label>
      </div>
    </header>
    <div className="shoal" aria-hidden="true" />
    </>
  )
}
