import { useEffect, useRef, useState } from 'react'

interface Props {
  /** Produces the text at click time, so the button never holds a stale copy. */
  text: () => string
  label: string
  copiedLabel?: string
  className?: string
}

/** Copies text to the clipboard and says so for a moment. Falls back to a plain message when the browser refuses. */
export function CopyButton({ text, label, copiedLabel = 'Copied', className = 'btn btn-quiet' }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setState('copied')
    } catch {
      setState('failed')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2200)
  }

  return (
    <button type="button" className={className} onClick={() => void copy()} aria-live="polite">
      {state === 'copied' ? copiedLabel : state === 'failed' ? 'Copy blocked by the browser' : label}
    </button>
  )
}
