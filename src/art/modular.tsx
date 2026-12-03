import type { Study } from './types'

// Two mirrored bends meet adjoining tiles at the midpoint of each edge.
function bend(breadth: number) {
  const outer = 62 + breadth
  const inner = 62 - breadth
  return (
    <path
      d={`
    M${breadth} -62 A${outer} ${outer} 0 0 1 -62 ${breadth}
    V${-breadth} A${inner} ${inner} 0 0 0 ${-breadth} -62 Z
    M${-breadth} 62 A${outer} ${outer} 0 0 1 62 ${-breadth}
    V${breadth} A${inner} ${inner} 0 0 0 ${breadth} 62 Z`}
    />
  )
}

function wovenPaths({ a, b, d, seed, shape }: Study) {
  const broad = bend(22)
  const narrow = bend(6)
  const phase = Math.floor(seed * 7)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const x = col * 124 + 62
      const y = row * 124 + 56
      const angle = (col * 3 + row * 2 + phase) % 7 < 4 ? 90 : 0
      const motion = { spin: (row + col) % 2 ? 90 : -90, delay: (col + row) * 0.05 }
      shape(b, broad, x, y, angle, motion)
      shape(d !== b && col >= 3 ? d : a, narrow, x, y, angle, motion)
    }
  }
}

function concertina({ a, b, d, seed, shape }: Study) {
  // The two faces of each fold change width as the fan opens.
  shape(b, <path d="M0 285L620 75V360H0Z" />)
  const count = 10
  const step = 620 / count
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const x = i * step
    const y = 161 - 21 * i
    const peak = Math.round(step * (0.12 + 0.74 * t))
    const drop = Math.round(40 + seed * 25)
    const motion = { dy: 85 - 170 * t, sy: -0.35, delay: 0.036 * i }
    shape(i > 4 ? d : b, <path d={`M0 0L${peak} ${drop}v208L0 208Z`} />, x, y, 0, motion)
    shape(a, <path d={`M${peak} ${drop}L${step} -21v208L${peak} ${drop + 208}Z`} />, x, y, 0, motion)
  }
}

function binarySun({ a, b, d, seed, shape }: Study) {
  const slant = 12 + seed * 30
  shape(d, <rect x="0" y="-400" width="400" height="800" />, 310, 180, slant, { spin: -30 })
  for (let i = 0; i < 12; i++) {
    const radius = 166 - i * 11
    for (const side of [-1, 1]) {
      const alternating = side < 0 ? i : i + 1
      const ink = alternating % 2 ? a : b
      const rise = side * i * 6
      const half = (
        <path d={`M0 ${rise - radius}a${radius} ${radius} 0 0 ${side > 0 ? 1 : 0} 0 ${radius * 2}Z`} />
      )
      shape(ink, half, 310, 180, slant, { spin: -30, dy: side * (96 - i * 12), delay: i * 0.023 })
    }
  }
}

function colonnade({ a, b, d, seed, shape }: Study) {
  // A stair recedes toward the point of light at the end of a vaulted hall.
  const vanishingX = 205 + 65 * seed
  for (let i = 0; i < 16; i++) {
    const scale = Math.pow(0.875, i)
    const x = vanishingX + (365 - vanishingX) * scale
    const radius = Math.round(282 * scale)
    const floor = Math.round(186 * scale)
    const ink = i === 4 || i === 8 || i === 15 ? d : i % 2 ? a : b
    shape(
      ink,
      <path d={`M${-radius} ${floor}V0a${radius} ${radius} 0 0 1 ${radius * 2} 0V${floor}Z`} />,
      x,
      205,
      0,
      { dx: (1 - scale) * 210, sx: -0.18, sy: 0.25, delay: i * 0.021 },
    )
    if (i === 15) shape(a, <circle r="13" />, x, 196, 0, { dx: (1 - scale) * 210, dy: 25, delay: 0.33 })
  }
}

function scatter({ a, b, d, seed, shape }: Study) {
  shape(b, <rect width="310" height="360" />)
  for (let x = 0; x < 8; x++) {
    const ridge = 2 + 1.55 * Math.sin((x + seed) * 0.82)
    for (let y = 0; y < 5; y++) {
      const density = Math.exp(-0.38 * (ridge - y) ** 2)
      const ink = x < 4 ? a : x > 5 ? d : b
      shape(ink, <circle r={Math.round(5 + 32 * density)} />, 44 + x * 76, 36 + 72 * y, 0, {
        sx: -0.52,
        sy: -0.52,
        dx: (x - 3.5) * 12,
        dy: (y - ridge) * 18,
        delay: density * 0.33,
      })
    }
  }
}

function checkerfall({ a, b, c, d, seed, shape }: Study) {
  // Each strip carries alternating checks. Shared corners follow the same wave.
  const height = (column: number, row: number) =>
    Math.round(row * 52 + 50 * Math.sin(column * 0.67 + row * 0.32 + seed * 2))
  for (let col = 0; col < 10; col++) {
    const motion = { dy: col % 2 ? 103 : -103, delay: col * 0.034 }
    const base = col < 5 ? c : a
    if (base !== c) shape(base, <rect y="-160" width="63" height="680" />, 62 * col)
    let squares = ''
    for (let r = (col % 2) - 4; r <= 10; r += 2) {
      squares += `M0 ${height(col, r)}L62 ${height(col + 1, r)}V${height(col + 1, r + 1)}L0 ${height(col, r + 1)}Z`
    }
    shape(col > 6 ? d : b, <path d={squares} />, 62 * col, 0, 0, motion)
  }
}

const designs = [wovenPaths, concertina, binarySun, colonnade, scatter, checkerfall]

export function modular(index: number, study: Study) {
  designs[index](study)
}
