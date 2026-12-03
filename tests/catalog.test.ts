import { expect, test } from 'vitest'
import {
  featuredVariation,
  formIndex,
  forms,
  nextVariation,
  sequence,
  variationFor,
} from '../src/art/catalog'
import { palettes } from '../src/data'
import { query, readRoute } from '../src/lib/state'

test('every palette can select and cycle all 24 studies exactly once', () => {
  const indexes = forms.map((_, index) => index)
  expect(forms).toHaveLength(24)
  expect(new Set(forms).size).toBe(forms.length)
  expect([...sequence].sort((a, b) => a - b)).toEqual(indexes)
  expect(featuredVariation(176)).toBe(0)

  for (const { id } of palettes) {
    const start = featuredVariation(id)
    const first = formIndex(id, start)
    if (id !== 176) expect(first).toBe(sequence[(id - 1) % sequence.length])
    let variation = start
    const visited: number[] = []
    for (let step = 0; step < forms.length; step++) {
      visited.push(formIndex(id, variation))
      variation = nextVariation(id, variation)
    }
    const offset = sequence.indexOf(first)
    expect(visited).toEqual([...sequence.slice(offset), ...sequence.slice(0, offset)])
    expect(variation).toBe(start)
    expect(indexes.map((form) => formIndex(id, variationFor(id, form)))).toEqual(indexes)
  }
})

test('all motion links round-trip and legacy offsets keep the original designs', () => {
  expect(forms.slice(0, 6)).toEqual(['Tide', 'Pleat', 'Orbit', 'Spiral', 'Ripple', 'Bloom'])
  for (const { id } of palettes) {
    const linkedForms = forms.map((_, art) => {
      const link = query({ id, art, view: '', color: 0 })
      const route = readRoute(link)
      return formIndex(route.id, route.art ?? 0)
    })
    expect(linkedForms).toEqual(forms.map((_, art) => (art < 6 ? (id + 4 + art) % 6 : art)))
  }
})
