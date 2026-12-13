import type { WatchState } from '../types'
import { normalizeTerm } from './triage'

/**
 * A watchlist can be handed to a colleague as a plain link. Nothing is stored anywhere:
 * the link carries the followed terms and pinned ids in its query, and the receiving browser
 * is asked before anything is added to its own watchlist.
 *
 *   #/watchlist?follow=Fortinet,Cisco&pin=CVE-2026-142748
 */
export interface ShareState {
  following: string[]
  pinned: string[]
}

const CVE_ID = /^CVE-\d{4}-\d{4,}$/
const MAX_TERMS = 50

export function parseShare(query: string): ShareState | null {
  const params = new URLSearchParams(query)
  const following = dedupe(
    (params.get('follow') ?? '')
      .split(',')
      .map((t) => t.trim().replace(/\s+/g, ' '))
      .filter((t) => t.length >= 2 && t.length <= 80),
    normalizeTerm,
  ).slice(0, MAX_TERMS)
  const pinned = dedupe(
    (params.get('pin') ?? '')
      .split(',')
      .map((t) => t.trim().toUpperCase())
      .filter((t) => CVE_ID.test(t)),
    (t) => t,
  ).slice(0, MAX_TERMS)
  return following.length === 0 && pinned.length === 0 ? null : { following, pinned }
}

export function shareQuery(watch: WatchState): string {
  const params = new URLSearchParams()
  if (watch.following.length > 0) params.set('follow', watch.following.join(','))
  if (watch.pinned.length > 0) params.set('pin', watch.pinned.join(','))
  return params.toString()
}

/** Absolute link for the current site; empty when there is nothing to share. */
export function shareUrl(watch: WatchState, origin: string, pathname: string): string {
  const q = shareQuery(watch)
  return q ? `${origin}${pathname}#/watchlist?${q}` : ''
}

/** What the link would add to an existing watchlist, so the import banner can say so exactly. */
export function shareDiff(incoming: ShareState, current: WatchState): ShareState {
  const have = new Set(current.following.map(normalizeTerm))
  const pinned = new Set(current.pinned)
  return {
    following: incoming.following.filter((t) => !have.has(normalizeTerm(t))),
    pinned: incoming.pinned.filter((id) => !pinned.has(id)),
  }
}

function dedupe(list: string[], key: (s: string) => string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of list) {
    const k = key(item)
    if (seen.has(k)) continue
    seen.add(k)
    out.push(item)
  }
  return out
}
