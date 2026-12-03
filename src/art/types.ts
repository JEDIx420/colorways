import type { ReactNode } from 'react'

// Offsets in the shape’s local coordinates at the start of its motion.
export interface Motion {
  spin?: number
  dx?: number
  dy?: number
  sx?: number
  sy?: number
  delay?: number
}

export interface Study {
  a: number
  b: number
  c: number
  d: number
  seed: number
  shape: (
    ink: number,
    geometry: ReactNode,
    x?: number,
    y?: number,
    angle?: number,
    motion?: Motion,
  ) => void
}
