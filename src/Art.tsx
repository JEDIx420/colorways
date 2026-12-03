import { memo, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { Palette } from './data'
import './styles/art.css'

import { forms } from './data/editorial'
export const formCount = forms.length

function form(p: Palette, variation: number) {
  return (p.id + 4 + variation) % formCount
}

export function formName(p: Palette, variation: number) {
  return forms[form(p, variation)]
}

// Put the most distinct inks on alternating contours, even in pale palettes.
// This permutation is only for drawing. The swatches always keep their source order.
function inks(p: Palette) {
  let first = 0,
    second = 1,
    distance = -1
  p.colors.forEach((a, i) => {
    for (let j = i + 1; j < p.colors.length; j++) {
      const delta = a.rgb.reduce((sum, v, k) => sum + (v - p.colors[j].rgb[k]) ** 2, 0)
      if (delta > distance) {
        first = i
        second = j
        distance = delta
      }
    }
  })
  return [first, second, ...p.colors.map((_, i) => i).filter((i) => i !== first && i !== second)]
}

const rad = Math.PI / 180
const round = (n: number) => Math.round(n * 100) / 100

function draw(p: Palette, variation: number, highlight: number, live: boolean) {
  const drawing: ReactNode[] = []
  const [a, b, c = a, d = b] = inks(p)
  const seed = ((p.id * 31) % 97) / 97
  const shape = (ink: number, geometry: ReactNode, x = 0, y = 0, angle = 0, spin = 0, reach = 0) => {
    const hex = p.colors[ink].hex
    drawing.push(
      <g
        key={drawing.length}
        fill={hex}
        stroke={highlight === ink || highlight === c ? p.colors[highlight].hex : undefined}
        transform={`translate(${round(x)} ${round(y)}) rotate(${round(angle)})`}
      >
        {live ? (
          <g
            className="contour"
            style={{ '--spin': round(spin) + 'deg', '--reach': round(reach) + 'px' } as CSSProperties}
          >
            {geometry}
          </g>
        ) : (
          geometry
        )}
      </g>,
    )
  }
  shape(c, <rect width="620" height="360" />)
  switch (form(p, variation)) {
    case 0: {
      // A stack of elliptical sections twists across the page.
      const steps = 39
      for (let i = 0; i <= steps; i++) {
        const t = i / steps,
          angle = -52 + (105 + seed * 20) * t
        shape(
          i % 2 ? b : t < 0.48 ? a : d === b ? a : d,
          <ellipse rx={65 + 28 * seed} ry="191" />,
          93 + 420 * t,
          185 + 58 * Math.cos(Math.PI * t),
          angle,
          52 * Math.cos(Math.PI * t),
          26,
        )
      }
      break
    }
    case 1: {
      for (let i = 0; i < 39; i++) {
        const angle = 4.8 * i + 32 * seed
        shape(
          i % 2 ? a : i > 19 ? d : b,
          <rect x="-19" y="-245" width="38" height="490" />,
          32 + i * 14.6,
          180,
          angle,
          28,
          28 * Math.sin(angle * rad),
        )
      }
      break
    }
    case 2: {
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < 20; i++) {
          const sign = side ? 1 : -1
          shape(
            i % 2 ? a : side ? d : b,
            <circle r={245 - i * 11.8} />,
            310 + (158 - 2 * i) * sign,
            180 + (133 - i * (6 + seed)) * sign,
            0,
            0,
            sign * i * 3.8,
          )
        }
      }
      break
    }
    case 3: {
      for (let i = 0; i < 30; i++) {
        const r = 242 * Math.pow(0.927, i)
        shape(
          i % 2 ? a : i > 14 ? d : b,
          <rect x={-r} y={-r} width={r * 2} height={r * 2} />,
          310,
          180,
          5 + seed * 12 + i * 4.8,
          6 + i * 1.4,
          0,
        )
      }
      break
    }
    case 4: {
      shape(d, <circle r="130" />, 432, 143, 0, 0, 64)
      for (let i = 0; i < 21; i++) {
        shape(
          i % 2 ? a : b,
          <path d="M-460 -100 C-55 -380 36 188 465 -101 V420 H-460Z" />,
          306,
          171 + i * 10.8 + seed * 47,
          -4,
          7 - i * 0.6,
          56 - i * 4,
        )
      }
      break
    }
    default: {
      for (let i = 0; i < 30; i++) {
        shape(
          i % 2 ? a : i < 16 ? b : d,
          <ellipse cx="105" rx="167" ry="92" />,
          310,
          180,
          i * 12 + seed * 60,
          34 + 17 * Math.sin((i * Math.PI) / 15),
          30,
        )
      }
      break
    }
  }
  return drawing
}

// Only the open plate responds. A single frame updates an inherited scalar;
// React and the index thumbnails do no per-pointer work.
export const Art = memo(function Art({
  palette,
  highlight = -1,
  variation = 0,
  live = false,
}: {
  palette: Palette
  highlight?: number
  variation?: number
  live?: boolean
}) {
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return (
    <svg
      className={'art' + (live ? ' live' : '')}
      viewBox="0 0 620 360"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      onPointerMove={
        live
          ? (e) => {
              if (e.pointerType !== 'mouse' || frame.current) return
              const { currentTarget: target, clientX: x, clientY: y } = e
              frame.current = requestAnimationFrame(() => {
                frame.current = 0
                if (
                  !matchMedia(
                    '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
                  ).matches
                )
                  return
                const rect = target.getBoundingClientRect()
                target.style.setProperty(
                  '--bend',
                  String(
                    round(
                      ((x - rect.left) / rect.width) * 1.4 + ((y - rect.top) / rect.height) * 0.6 - 1,
                    ),
                  ),
                )
              })
            }
          : undefined
      }
      onPointerLeave={
        live
          ? (e) => {
              cancelAnimationFrame(frame.current)
              frame.current = 0
              e.currentTarget.style.removeProperty('--bend')
            }
          : undefined
      }
    >
      {draw(palette, variation, highlight, live)}
    </svg>
  )
})
