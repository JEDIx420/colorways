import type { Study } from './types'

// Each half of the leaf has narrow cuts running from the outer edge to its base.
const ginkgoHalf =
  'M0 0 Q55 -29 144 -36 Q194 -40 187 -78 Q182 -94 170 -107 Q115 -65 25 -16 Q106 -67 167 -113 Q142 -171 104 -164 Q81 -203 49 -183 Q42 -94 12 -24 Q37 -101 41 -185 Q19 -197 11 -157 L0 -84Z'

function ginkgo({ a, b, c, d, seed, shape }: Study) {
  const leaves = [
    [176, 276, 1.21, -14, b],
    [434, 128, 0.96, 41, d],
    [526, 212, 0.88, -165, c === a ? b : a],
  ]
  leaves.forEach(([x, y, s, tilt, ink], i) => {
    const angle = tilt + seed * 11
    const motion = { spin: i % 2 ? -30 : 25, delay: i * 0.12 }
    shape(ink, <path d="M-4 -15 Q13 74 -69 151 Q23 77 4 -15Z" />, x, y, angle, motion)
    for (const side of [-1, 1]) {
      shape(ink, <path transform={`scale(${s * side} ${s})`} d={ginkgoHalf} />, x, y, angle, {
        ...motion,
        sx: -0.22,
      })
    }
  })
}

function current({ a, b, d, seed, shape }: Study) {
  const x = 173 + seed * 40
  shape(b, <circle r="82" />, x, 116, 0, { dy: 71 })
  // The fan compresses under the disc, opening into a crest on the right.
  for (let i = 0; i < 17; i++) {
    const t = i / 16
    const trough = 136 + 127 * t
    const crest = 43 + 298 * t
    const path = `M-160 ${160 + 350 * t} Q10 ${trough} ${x} ${trough}
      C370 ${trough} 340 ${crest} 495 ${crest} Q620 ${crest} 800 ${crest - 120} V600 H-160Z`
    shape(i % 2 === 0 ? a : i < 9 ? b : d, <path d={path} />, 0, 0, 0, {
      dx: -91 + 140 * t,
      dy: 42 * t,
      delay: 0.18 * t,
    })
  }
}

function scallop({ a, b, d, seed, shape }: Study) {
  // Rounded ribs meet at a hinge. Their slight overlap prevents hairline seams.
  const ribs = 'M0 0 L-23 -195 A23 23 0 0 1 23 -195Z'
  const shells = [
    [85, 348, -20, b],
    [535, 348, 20, d],
    [310, 15, 180, b],
  ]
  shells.forEach(([x, y, tilt, ink], i) => {
    for (let j = -6; j <= 6; j++) {
      const scale = 1.01 - j * j * 0.01
      shape(
        j % 2 ? a : ink,
        <path transform={`scale(${scale})`} d={ribs} />,
        x,
        y,
        tilt + j * 12 + (seed - 0.5) * 9,
        {
          spin: -j * 6,
          sy: -0.06,
          delay: 0.08 * i + 0.02 * Math.abs(j),
        },
      )
    }
  })
}

function wings({ a, b, d, seed, shape }: Study) {
  shape(a, <circle r="221" />, 305, 180, 0, { sx: -0.24, sy: -0.24 })
  const swallow =
    'M0 -30 L9 -10 Q66 -23 116 40 Q64 15 14 17 L22 75 L0 42 L-26 88 L-14 17 Q-53 5 -112 26 Q-57 -28 -11 -10Z'
  const flock = [
    [4, 93, 0.78, -10],
    [148, 64, 0.62, 25],
    [309, 86, 0.85, 42],
    [220, 211, 1.34, 27],
    [108, 325, 0.66, 18],
    [451, 214, 1, 58],
    [524, 75, 0.86, 66],
    [577, 300, 0.72, 53],
  ]
  flock.forEach(([x, y, s, angle], i) =>
    shape(i % 2 ? b : d, <path transform={`scale(${s})`} d={swallow} />, x, y, angle + 9 * seed, {
      dy: 88 * s,
      spin: x / 20 - 12,
      sx: -0.21,
      delay: 0.32 * (1 - x / 620),
    }),
  )
}

function fronds({ a, b, d, seed, shape }: Study) {
  const palms = [
    [-42, 375, 37, b],
    [651, -15, -142, d],
  ]
  shape(a, <circle r="155" />, 310, 180, 0, { sx: 0.3, sy: 0.3 })
  palms.forEach(([x, y, tilt, ink]) => {
    const angle = tilt + seed * 6
    const rad = (angle * Math.PI) / 180
    shape(ink, <path d="M-6 0L0 -474L6 0Z" />, x, y, angle)
    for (let j = 0; j < 9; j++) {
      const t = j / 8
      const reach = j * 55
      for (const sign of [-1, 1]) {
        const s = (1.08 - t * t * 0.52) * (sign > 0 ? 0.93 - 0.13 * seed : 1)
        shape(
          ink,
          <path transform={`scale(${s * sign} ${s})`} d="M0 0 Q36 -110 174 -146 Q82 -72 0 0" />,
          x + reach * Math.sin(rad),
          y - reach * Math.cos(rad),
          angle - sign * t * 16,
          { spin: -sign * 16, sx: -0.14, sy: -0.17, delay: t * 0.3 },
        )
      }
    }
  })
}

function mobile({ a, b, c, d, seed, shape }: Study) {
  // Each suspension shares a pivot with the paddles below it.
  const ink = a === c ? b : a
  shape(b, <path d="M247 0h4v47l239 24v4L250 51 116 72v-4l131 -21Z" />)
  const left = { spin: -18, delay: 0.07 }
  shape(b, <path d="M0 0h4v72l128 38v4L0 76l-75 26v-4L0 72Z" />, 116, 70, 0, left)
  shape(d, <path d="M-75 99 Q-87 244 36 221 Q50 151 -75 99" />, 116, 70, 0, left)
  shape(b, <path d="M132 111 A80 80 0 0 0 132 271Z" />, 116, 70, 0, left)
  shape(ink, <circle r="48" cy="49" />, 249, 49, 0, { spin: 20, delay: 0.22 })
  const right = { spin: 17 + seed * 5, delay: 0.17 }
  shape(b, <path d="M-4 0h4v55l74 40v4L0 59l-142 20 -20 104h-4l22 -108L-4 55Z" />, 490, 73, 0, right)
  shape(b, <path d="M74 96Q145 231 74 247 Q8 260 74 96" />, 490, 73, 0, right)
  shape(ink, <path d="M-142 77 Q32 117 0 241 Q-96 256 -142 77" />, 490, 73, 0, right)
  shape(d, <circle cx="-164" cy="211" r="36" />, 490, 73, 0, right)
}

const studies = [ginkgo, current, scallop, wings, fronds, mobile]

export function organic(index: number, study: Study) {
  studies[index](study)
}
