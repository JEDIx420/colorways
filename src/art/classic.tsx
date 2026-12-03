import type { ReactNode } from 'react'
import type { Study } from './types'
const rad = Math.PI / 180
export function classic(index: number, study: Study) {
  const { a, b, d, seed } = study
  const shape = (
    ink: number,
    body: ReactNode,
    x: number,
    y: number,
    angle: number,
    spin: number,
    dx: number,
  ) => study.shape(ink, body, x, y, angle, { spin, dx })
  switch (index) {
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
}
