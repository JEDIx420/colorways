import source from '../../references/data/sanzo-wada-palettes.json'
import { aliases, groups, notes, type FieldNote } from './editorial'

export { groups }

export interface Color {
  readonly id: number
  readonly name: string
  readonly hex: string
  readonly rgb: readonly number[]
  readonly swatch: number
  readonly palette_ids: readonly number[]
}

export interface Palette {
  readonly id: number
  readonly colors: readonly Color[]
}

// check:data verifies the joins and order against the archived upstream bytes.
export const metadata = source.metadata
export const colors: readonly Color[] = source.colors
const colorsById = new Map(colors.map((c) => [c.id, c]))
export const palettes: readonly Palette[] = source.palettes.map((p) => ({
  id: p.id,
  colors: p.color_ids.map((id) => colorsById.get(id)!),
}))
const palettesById = new Map(palettes.map((p) => [p.id, p]))

export function getPalette(id: number): Palette {
  return palettesById.get(id) ?? palettesById.get(176)!
}

export function number(id: number): string {
  return String(id).padStart(3, '0')
}

export function label(color: Color): string {
  return aliases[color.id] ?? color.name
}

export function entry(p: Palette): FieldNote & { curated: boolean } {
  const curated = notes[p.id]
  if (curated) return { ...curated, curated: true }

  // Keep the largest type short. The note names every other member in source order.
  const lead = p.colors.reduce((a, b) => (label(a).length <= label(b).length ? a : b))
  const name = label(lead)
  const companions = p.colors.filter((c) => c !== lead).map(label)
  const list =
    companions.length === 1
      ? companions[0]
      : `${companions.slice(0, -1).join(', ')} and ${companions[companions.length - 1]}`
  const count = lead.palette_ids.length
  const size = ['pair', 'trio', 'quartet'][p.colors.length - 2]
  const prefix = ['Study in', `A ${size} with`, 'Notes on'][p.id % 3]
  return {
    title: `${prefix} ${name}.`,
    italic: `${name}.`,
    note:
      count === 1
        ? `This is the only appearance of ${name} in the collection. It shares the page with ${list}.`
        : `${name} appears in ${count} combinations. Here it joins ${list}.`,
    curated: false,
  }
}

export interface Filters {
  query: string
  size: number
  saved: boolean
  group: string
  member: number
}

export const emptyFilters: Filters = { query: '', size: 0, saved: false, group: '', member: 0 }

export function filterPalettes(filters: Filters, saved: ReadonlySet<number>): Palette[] {
  const { query, size, group, member } = filters
  const q = query.trim().toLowerCase()
  const hex = /^#?[0-9a-f]{6}$/.test(q) ? '#' + q.replace(/^#/, '') : ''
  const id = !hex && /^#?\d+$/.test(q) ? Number(q.replace(/^#/, '')) : undefined
  const ids = groups[group]
  return palettes.filter((p) => {
    if (size && p.colors.length !== size) return false
    if (filters.saved && !saved.has(p.id)) return false
    if (group && (!Array.isArray(ids) || !ids.includes(p.id))) return false
    if (member && !p.colors.some((c) => c.id === member)) return false
    if (!q) return true
    if (id !== undefined) return p.id === id
    if (hex) return p.colors.some((c) => c.hex === hex)
    return p.colors.some((c) => c.name.toLowerCase().includes(q) || label(c).toLowerCase().includes(q))
  })
}

// Pack the local calendar fields into a day number. Subtracting local midnight
// timestamps instead would introduce 23- and 25-hour days at DST boundaries.
export function today(date: Date): number {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  const n = palettes.length
  return 1 + (((day % n) + n) % n)
}
