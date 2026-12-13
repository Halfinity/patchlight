import type { ReactNode } from 'react'

export function LoadingQueue() {
  return (
    <div className="skeleton-wrap" role="status" aria-live="polite">
      <p className="skeleton-note">Loading the CISA Known Exploited Vulnerabilities catalog</p>
      {[0, 1, 2].map((g) => (
        <div className="skeleton-group" key={g}>
          <div className="skeleton skeleton-heading" />
          {[0, 1, 2].map((r) => (
            <div className="skeleton skeleton-row" key={r} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <h3 className="empty-title">{title}</h3>
      {children && <div className="empty-body">{children}</div>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  )
}

export function ErrorState({ title, children, onRetry, heading = 'h3' }: { title: string; children?: ReactNode; onRetry?: () => void; heading?: 'h1' | 'h3' }) {
  const Heading = heading
  return (
    <div className="error-state" role="alert">
      <Heading className="empty-title">{title}</Heading>
      {children && <div className="empty-body">{children}</div>}
      {onRetry && (
        <div className="empty-action">
          <button type="button" className="btn" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
