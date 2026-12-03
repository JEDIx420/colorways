import { memo, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { Palette } from './data'
import { formIndex } from './art/catalog'
import { classic } from './art/classic'
import { organic } from './art/organic'
import { modular } from './art/modular'
import { optical } from './art/optical'
import type { Study } from './art/types'
import './styles/art.css'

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

const round = (n: number) => Math.round(n * 100) / 100

function draw(p: Palette, index: number, highlight: number, live: boolean) {
  const drawing: ReactNode[] = []
  const [a, b, c = a, d = b] = inks(p)
  const seed = ((p.id * 31) % 97) / 97
  const shape: Study['shape'] = (ink, geometry, x = 0, y = 0, angle = 0, motion) => {
    const hex = p.colors[ink].hex
    drawing.push(
      <g
        key={drawing.length}
        fill={hex}
        stroke={highlight === ink || highlight === c ? p.colors[highlight].hex : undefined}
        transform={`translate(${round(x)} ${round(y)}) rotate(${round(angle)})`}
      >
        {live && motion ? (
          <g
            className="contour"
            style={
              {
                '--spin': round(motion.spin ?? 0) + 'deg',
                '--reach': round(motion.dx ?? 0) + 'px',
                '--rise': round(motion.dy ?? 0) + 'px',
                '--sx': motion.sx ?? 0,
                '--sy': motion.sy ?? 0,
                '--stagger': 1 / (1 - (motion.delay ?? 0)),
              } as CSSProperties
            }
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
  const study = { a, b, c, d, seed, shape }
  const family = [classic, organic, modular, optical][Math.floor(index / 6)]
  family(index % 6, study)
  return drawing
}

// Update the two pointer axes once per frame without redrawing in React.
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
  const index = formIndex(palette.id, variation)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return (
    <svg
      className={'art' + (live ? ' live' : '')}
      data-rhythm={['turn', 'flow', 'step', 'tilt'][Math.floor(index / 6)]}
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
                const px = (2 * (x - rect.left)) / rect.width - 1
                const py = (2 * (y - rect.top)) / rect.height - 1
                target.style.setProperty('--bend', String(round(px * 0.7 + py * 0.3)))
                if (index >= 6) target.style.setProperty('--cross', String(round(py * 0.7 - px * 0.3)))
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
              e.currentTarget.style.removeProperty('--cross')
            }
          : undefined
      }
    >
      {draw(palette, index, highlight, live)}
    </svg>
  )
})
