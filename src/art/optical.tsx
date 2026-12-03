import type { Study } from './types'

const rad = Math.PI / 180

// Hourglass. Open elliptical rims reveal the rear wall through the front.
function hourglass({ a, b, d, seed, shape }: Study) {
  const tilt = 20 + seed * 12
  for (let i = 0; i < 27; i++) {
    const t = 1 - i / 13
    const rx = Math.hypot(76, t * 240)
    const ry = rx * 0.37
    const perimeter = (x: number, y: number) =>
      `M-${x} 0 a${x} ${y} 0 1 1 ${2 * x} 0 a${x} ${y} 0 1 1 -${2 * x} 0Z`
    shape(
      i % 2 ? a : t > 0 ? d : b,
      t > 0 ? (
        <ellipse rx={rx} ry={ry} />
      ) : (
        <path fillRule="evenodd" d={perimeter(rx, ry) + perimeter(rx - 16, ry - 10)} />
      ),
      310 - t * 175 * Math.sin(tilt * rad),
      180 + t * 175 * Math.cos(tilt * rad),
      tilt,
      { spin: t * 32, dx: t * 60, sx: -0.27 * Math.abs(t), delay: 0.27 * Math.abs(t) },
    )
  }
}

// Drum. Cross-sections cover each other from back to front, then fold inward at the rim.
function drum({ a, b, d, seed, shape }: Study) {
  const tilt = -9 - 8 * seed
  const end = 165
  const disk = (ink: number, x: number, scale: number, delay: number) => {
    shape(
      ink,
      <ellipse rx={101 * scale} ry={131 * scale} />,
      310 + x * Math.cos(tilt * rad),
      180 + x * Math.sin(tilt * rad),
      tilt,
      { dx: x * -0.59, dy: x * 0.27, sx: 0.2, delay },
    )
  }
  for (let i = 0; i < 20; i++) {
    disk(i % 2 ? a : b, -end + (i * end) / 10, 1, i * 0.012)
  }
  for (let i = 0; i < 8; i++) {
    disk(i % 2 ? a : d, end - 5 * i, 1 - 0.105 * i, 0.24 + i * 0.015)
  }
}

// Switchback. The zigzags narrow along one slope and open out along the other.
function switchback({ a, b, d, seed, shape }: Study) {
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    const lean = Math.sin(t * Math.PI) * (30 + 12 * seed)
    const ridge = `M-100 ${160 + t * 250}
      L${105 - t * 33 + lean} ${27 + t * 212}
      L${202 + t * 71 - lean} ${138 + t * 198}
      L${367 + t * 30 + lean} ${-26 + t * 215}
      L${492 + t * 37 - lean} ${149 + t * 214}
      L740 ${-53 + t * 258} V550 H-100Z`
    shape(i % 2 ? a : i < 10 ? b : d, <path d={ridge} />, 0, 0, 0, {
      dx: 69 - t * 108,
      dy: t * 33 - 16,
      delay: t * 0.32,
    })
  }
}

// Concertina. Project slices of a printed disc onto alternate faces of a pleated sheet.
function concertina({ a, b, d, seed, shape }: Study) {
  const fold = 36 + 10 * seed
  const width = 44
  for (let i = 0; i < 12; i++) {
    const odd = i % 2
    const offset = (i - 6) * width
    const x = 310 + offset
    const y = 180 + ((odd ? 1 : -1) * fold) / 2
    const transform = `matrix(1 ${((odd ? -1 : 1) * fold) / width} 0 1 0 0)`
    const motion = { dx: -0.38 * offset, sx: -0.38, dy: Math.cos(i * 0.4) * 41, delay: i * 0.023 }
    shape(
      odd ? a : b,
      <rect transform={transform} width={width + 0.5} y="-129" height="258" />,
      x,
      y,
      0,
      motion,
    )
    if (i === 0 || i === 11) continue
    const edge = (j: number) => 101 * Math.sqrt(1 - ((j - 6) / 5) ** 2)
    const arc = `A${width * 5} 101 0 0 1`
    const slice = `M0 -${edge(i)} ${arc} ${width} -${edge(i + 1)} V${edge(i + 1)} ${arc} 0 ${edge(i)}Z`
    shape(odd ? d : a, <path transform={transform} d={slice} />, x, y, 0, motion)
  }
}

// Portal. The bands reverse on alternating facets of a hexagonal tunnel.
// All six edges converge on the local origin, offset from the mouth of the tunnel.
function portal({ a, b, c, d, seed, shape }: Study) {
  const tilt = 5 + 11 * seed
  for (let i = 0; i < 16; i++) {
    const t = i / 15
    const r = i === 0 ? 275 : 284 - 234 * t
    const vertices = Array.from({ length: 6 }, (_, j) => {
      const angle = 60 * j * rad
      return `${r * (Math.cos(angle) - 0.32)} ${r * 0.73 * Math.sin(angle)}`
    })
    const paint = (ink: number, path: string) =>
      shape(ink, <path d={path} />, 399, 195, tilt, {
        dx: -150 * t,
        dy: 42 * t,
        spin: 16 * t,
        delay: t * 0.24,
      })
    const shadow = i < 8 ? b : d
    paint(i === 15 ? c : i % 2 ? a : shadow, 'M' + vertices.join(' L') + 'Z')
    if (i === 0 || i === 15) continue
    const facets = [0, 2, 4].map((j) => `M0 0L${vertices[j]} L${vertices[j + 1]}Z`)
    paint(i % 2 ? shadow : a, facets.join(' '))
  }
}

// Corona. A swept fan meets a counter-rotating iris at the same eccentric axis.
function corona({ a, b, d, seed, shape }: Study) {
  const x = 218 + 179 * seed
  const y = 188 - 18 * seed
  for (let i = 0; i < 15; i++) {
    const angle = 24 * i
    const delay = 0.1 * (1 + Math.cos(angle * rad))
    shape(b, <path d="M0 0 Q270 -184 572 47 L547 167 Q302 -124 0 0" />, x, y, angle, {
      spin: -21,
      delay,
    })
  }
  shape(a, <circle r="122" />, x, y, 0, { sx: -0.33, sy: -0.33 })
  for (let i = 0; i < 15; i++) {
    shape(d, <path d="M0 0 Q68 49 122 0 A122 122 0 0 1 119.33 25.37 Q56 62 0 0" />, x, y, 24 * i, {
      spin: 28,
      sx: -0.33,
      sy: -0.33,
    })
  }
  shape(d, <circle r="24" />, x, y, 0, { sx: 0.6, sy: 0.6, delay: 0.18 })
}

const designs = [hourglass, drum, switchback, concertina, portal, corona]

export function optical(index: number, study: Study) {
  designs[index](study)
}
