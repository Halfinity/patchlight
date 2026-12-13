import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Last line of defence: a malformed record or a stale cache shape must not blank the whole page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Patchlight crashed while rendering', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="main" role="alert">
        <div className="error-state">
          <h1 className="empty-title">Something went wrong while drawing the page.</h1>
          <div className="empty-body">
            <p>{this.state.error.message}</p>
            <p>Reloading usually fixes it. If it keeps happening, clearing this site’s stored data resets the watchlist and caches.</p>
          </div>
          <div className="empty-action">
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              Reload
            </button>{' '}
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                try {
                  for (const key of Object.keys(window.localStorage)) if (key.startsWith('patchlight:')) window.localStorage.removeItem(key)
                } catch {
                  /* ignore */
                }
                window.location.reload()
              }}
            >
              Clear stored data and reload
            </button>
          </div>
        </div>
      </main>
    )
  }
}
