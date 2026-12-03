// Keep these blocks in order. Values of the public art parameter from 0–5
// are offsets into the original six; subsequent values identify a form.
export const forms = [
  'Tide',
  'Pleat',
  'Orbit',
  'Spiral',
  'Ripple',
  'Bloom',
  'Ginkgo',
  'Current',
  'Scallop',
  'Wings',
  'Fronds',
  'Mobile',
  'Weave',
  'Folds',
  'Eclipse',
  'Colonnade',
  'Scatter',
  'Cascade',
  'Hourglass',
  'Drum',
  'Switchback',
  'Concertina',
  'Portal',
  'Corona',
] as const

export function formIndex(id: number, variation: number) {
  return variation < 6 ? (id + 4 + variation) % 6 : variation
}

export function variationFor(id: number, form: number) {
  return form < 6 ? (form + 6 - formIndex(id, 0)) % 6 : form
}

// Alternate rounded, angular, sparse and densely patterned drawings.
export const sequence = [
  0, 6, 13, 23, 2, 16, 7, 20, 3, 9, 14, 19, 4, 15, 11, 21, 5, 12, 10, 22, 1, 8, 17, 18,
]

export function nextVariation(id: number, current: number) {
  const slot = sequence.indexOf(formIndex(id, current))
  return variationFor(id, sequence[(slot + 1) % sequence.length])
}

// Deep links without an art parameter always retain the original plate.
// Browse and index agree on a deterministic rotation through all 24.
export function featuredVariation(id: number) {
  if (id === 176) return 0
  return variationFor(id, sequence[(id - 1) % sequence.length])
}
