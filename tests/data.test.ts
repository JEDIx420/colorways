import { expect, test, vi } from 'vitest'
import source from '../references/data/sanzo-wada-palettes.json'
import {
  colors,
  emptyFilters,
  entry,
  filterPalettes,
  getPalette,
  groups,
  label,
  number,
  palettes,
  today,
  type Filters,
} from '../src/data'
import { css, json, svg } from '../src/lib/export'

function find(filters: Partial<Filters>, saved: number[] = []) {
  return filterPalettes({ ...emptyFilters, ...filters }, new Set(saved)).map((p) => p.id)
}

test('every numbered combination preserves its exact ordered members and reverse lookup', () => {
  expect(colors).toHaveLength(159)
  expect(palettes).toHaveLength(348)
  expect([2, 3, 4].map((size) => find({ size }).length)).toEqual([120, 120, 108])
  for (const raw of source.palettes) {
    const p = getPalette(raw.id)
    expect(p.id).toBe(raw.id)
    expect(p.colors.map((c) => c.id)).toEqual(raw.color_ids)
    expect(p.colors.map((c) => c.name)).toEqual(raw.names)
    expect(p.colors.map((c) => c.hex)).toEqual(raw.hex)
  }
  for (const c of colors) {
    expect(find({ member: c.id })).toEqual(c.palette_ids)
  }
  expect(getPalette(999).id).toBe(176)
})

test('each curated study belongs to an editorial group and each fallback names every colour', () => {
  const featured = Object.values(groups).flat()
  expect(featured).toHaveLength(16)
  expect(featured).toEqual(expect.arrayContaining([176, 227, 6, 344]))
  for (const [group, ids] of Object.entries(groups)) expect(find({ group })).toEqual(ids)
  for (const p of palettes) {
    const story = entry(p)
    expect(story.curated).toBe(featured.includes(p.id))
    expect(story.title).toContain(story.italic)
    if (!story.curated) {
      for (const c of p.colors) expect(story.note).toContain(label(c))
    }
  }
})

test('search intersects all filters and matches exact IDs, full HEX, partial names and aliases', () => {
  expect(find({ query: ' 006 ' })).toEqual([6])
  expect(find({ query: '#176' })).toEqual([176])
  for (const query of ['#78CDD0', '78cdd0', 'CaLAmiNE']) {
    expect(find({ query })).toEqual(find({ member: 116 }))
  }
  expect(find({ query: '111314' })).toEqual(find({ member: 159 }))
  for (const query of ['pomegranite', 'Pomegranate Purple']) {
    expect(find({ query })).toEqual(find({ member: 26 }))
  }
  expect(find({ query: 'f9c' })).toEqual([])
  expect(
    find({ query: 'Hermosa', member: 43, size: 3, saved: true, group: 'Soft light' }, [176, 227]),
  ).toEqual([176])
  expect(find({ query: '176', size: 2 })).toEqual([])
  expect(find({ saved: true })).toEqual([])
  expect(find({ query: '' })).toHaveLength(348)
})

test('daily rotation follows local midnight across time zones and daylight saving', () => {
  try {
    const instant = new Date('2026-12-03T03:00:00Z')
    vi.stubEnv('TZ', 'Asia/Kolkata')
    const india = today(instant)
    vi.stubEnv('TZ', 'America/Los_Angeles')
    expect(india).toBe(1 + (today(instant) % 348))
    for (const [month, day] of [
      [2, 8],
      [10, 1],
    ] as const) {
      const start = today(new Date(2026, month, day))
      expect(today(new Date(2026, month, day, 23, 59, 59))).toBe(start)
      expect(today(new Date(2026, month, day + 1))).toBe(1 + (start % 348))
    }
    expect(today(new Date(1969, 11, 31))).toBe(348)
    expect(today(new Date(1970, 0, 1))).toBe(1)
  } finally {
    vi.unstubAllEnvs()
  }
})

test('every export retains the digital values, original names, attribution and licence', () => {
  for (const p of palettes) {
    const file = JSON.parse(json(p))
    expect(file.id).toBe(p.id)
    expect(file.colors).toEqual(p.colors)
    expect(file.credits).toEqual(source.metadata.credits)
    expect(file.license_text).toBe(source.metadata.license_text)
    const sheet = svg(p)
    const style = css(p)
    expect(sheet).toContain(`Combination ${number(p.id)}`)
    for (const out of [sheet, style]) {
      expect(out).toContain('Sanzo Wada')
      expect(out).toContain(source.metadata.source)
      expect(out).toContain(source.metadata.license_text)
    }
    p.colors.forEach((c, i) => {
      expect(sheet).toContain(`fill="${c.hex}"`)
      expect(sheet).toContain(`>${c.name}</text>`)
      expect(sheet).toContain(`rgb(${c.rgb.join(', ')})`)
      expect(style).toContain(`--wada-${number(p.id)}-${i + 1}: ${c.hex}; /* ${c.name} */`)
    })
  }
})
