import { useCallback, useEffect, useState } from 'react'
import { parseShare, type ShareState } from '../lib/share'

/**
 * Hash-based routes so the site works on any static host without rewrite rules.
 *   #/                                queue
 *   #/cve/CVE-2024-3400               detail
 *   #/watchlist                       watchlist
 *   #/watchlist?follow=Cisco&pin=...  watchlist with a shared list to import
 *   #/about                           about the data
 */
export type Route = { name: 'queue' } | { name: 'cve'; id: string } | { name: 'watchlist'; share?: ShareState } | { name: 'about' }

export function parseHash(hash: string): Route {
  const [pathPart, query = ''] = hash.replace(/^#/, '').split('?', 2)
  const path = pathPart.replace(/^\/+/, '')
  const [head, ...rest] = path.split('/')
  if (head === 'cve' && rest[0]) {
    let id: string
    try {
      id = decodeURIComponent(rest[0]).toUpperCase()
    } catch {
      return { name: 'queue' }
    }
    return /^CVE-\d{4}-\d{4,}$/.test(id) ? { name: 'cve', id } : { name: 'queue' }
  }
  if (head === 'watchlist') {
    const share = parseShare(query)
    return share ? { name: 'watchlist', share } : { name: 'watchlist' }
  }
  if (head === 'about') return { name: 'about' }
  return { name: 'queue' }
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'cve':
      return `#/cve/${encodeURIComponent(route.id)}`
    case 'watchlist':
      return '#/watchlist'
    case 'about':
      return '#/about'
    default:
      return '#/'
  }
}

export function useHashRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: Route) => {
    const href = hrefFor(next)
    if (window.location.hash === href) return
    window.location.hash = href
  }, [])

  return [route, navigate]
}
