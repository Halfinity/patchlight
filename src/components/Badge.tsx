import type { ReactNode } from 'react'

export type BadgeTone = 'kev' | 'ransomware' | 'due' | 'watch' | 'pin' | 'neutral' | 'alert' | 'sample'

export function Badge({ tone = 'neutral', children, title }: { tone?: BadgeTone; children: ReactNode; title?: string }) {
  return (
    <span className={`badge badge-${tone}`} title={title}>
      {children}
    </span>
  )
}
