import { useCallback, useEffect, useState } from 'react'
import type { Prefs, Theme } from '../types'
import { readJson, writeJson } from '../lib/storage'

const KEY = 'prefs'
const DEFAULTS: Prefs = { theme: 'auto', expandContext: false, enrichFromApis: true }

function isPrefs(v: unknown): v is Partial<Prefs> {
  return !!v && typeof v === 'object'
}

const THEMES: Theme[] = ['auto', 'light', 'dark']

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(() => {
    const stored = readJson<Partial<Prefs>>(KEY, {}, isPrefs)
    const theme = THEMES.includes(stored.theme as Theme) ? (stored.theme as Theme) : DEFAULTS.theme
    return {
      theme,
      expandContext: typeof stored.expandContext === 'boolean' ? stored.expandContext : DEFAULTS.expandContext,
      enrichFromApis: typeof stored.enrichFromApis === 'boolean' ? stored.enrichFromApis : DEFAULTS.enrichFromApis,
    }
  })

  useEffect(() => {
    writeJson(KEY, prefs)
  }, [prefs])

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
  }, [prefs.theme])

  const update = useCallback((patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch })), [])
  return { prefs, update }
}
