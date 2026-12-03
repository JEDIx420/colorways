import { getPalette } from '../data'
import { forms } from '../art/catalog'

export type Route = {
  art?: number
  id: number
  view: 'detail' | 'index' | 'motions' | 'about' | ''
  color: number
}

function readId(value: string | null): number {
  return value && /^\d+$/.test(value) ? Number(value) : 0
}

export function readRoute(search: string): Route {
  const params = new URLSearchParams(search)
  const id = readId(params.get('palette'))
  const palette = getPalette(id)
  const view = params.get('view')
  const color = readId(params.get('color'))
  const validPalette = id === palette.id || !params.has('palette')
  const art = readId(params.get('art'))
  return {
    ...(validPalette && art > 0 && art < forms.length ? { art } : {}),
    id: palette.id,
    view: view === 'detail' || view === 'index' || view === 'motions' || view === 'about' ? view : '',
    color: view === 'detail' && validPalette && palette.colors.some((c) => c.id === color) ? color : 0,
  }
}

export function query({ id, view, color, art }: Route): string {
  const params = new URLSearchParams({ palette: String(id) })
  if (art) params.set('art', String(art))
  if (view) params.set('view', view)
  if (view === 'detail' && color) params.set('color', String(color))
  return '?' + params.toString()
}

export type Appearance = 'paper' | 'night' | 'system'

interface Preferences {
  saved: Set<number>
  appearance: Appearance
  warning: string
}

export const preferencesKey = 'colorways.preferences.v1'
const damaged = 'Some saved preferences could not be read.'
const blocked = 'Browser storage is unavailable. Changes will last until reload.'

export function readPrefs(): Preferences {
  const prefs: Preferences = { saved: new Set(), appearance: 'system', warning: '' }
  let raw: string | null
  try {
    raw = localStorage.getItem(preferencesKey)
  } catch {
    return { ...prefs, warning: blocked }
  }
  if (raw === null) return prefs

  try {
    const { saved, appearance } = JSON.parse(raw)
    if (appearance === 'paper' || appearance === 'night' || appearance === 'system') {
      prefs.appearance = appearance
    } else prefs.warning = damaged

    if (Array.isArray(saved)) {
      for (const id of saved) {
        if (typeof id === 'number' && getPalette(id).id === id) prefs.saved.add(id)
        else prefs.warning = damaged
      }
    } else prefs.warning = damaged
  } catch {
    prefs.warning = damaged
  }
  return prefs
}

export function writePrefs(saved: Set<number>, appearance: Appearance): string {
  try {
    localStorage.setItem(preferencesKey, JSON.stringify({ saved: [...saved], appearance }))
    return ''
  } catch {
    return blocked
  }
}
