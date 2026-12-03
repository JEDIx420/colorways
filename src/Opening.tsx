import { useEffect, type CSSProperties } from 'react'
import { colors } from './data'
import './styles/opening.css'

// From the binding to the innermost leaf on each side.
const inks = [
  [132, 127, 122, 118, 100, 116, 88],
  [132, 151, 26, 16, 63, 61, 40],
]

export function Opening({ finish }: { finish: () => void }) {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
    if (motion.matches || document.hidden) {
      finish()
      return
    }
    const controller = new AbortController()
    const options = { signal: controller.signal, passive: true, capture: true }
    function stop() {
      if (controller.signal.aborted) return
      controller.abort()
      finish()
    }
    for (const input of ['pointerdown', 'keydown', 'click', 'touchstart', 'wheel', 'popstate']) {
      window.addEventListener(input, stop, options)
    }
    motion.addEventListener('change', stop, options)
    document.addEventListener('visibilitychange', stop, options)
    document.addEventListener(
      'animationend',
      (event) => {
        if (event.animationName === 'opening-page') stop()
      },
      options,
    )
    // Tear down even if the animation is interrupted or CSS is unavailable.
    const timer = window.setTimeout(stop, 2300)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [finish])

  return (
    <span className="opening" aria-hidden="true">
      <span className="opening-page">
        <svg viewBox="-132 -130 264 134">
          {inks.map((side, i) => (
            <g key={i} transform={i ? undefined : 'scale(-1 1)'}>
              {side.map((id, j) => (
                <path
                  key={id}
                  d="M0 0 Q40 -11 124 -2 A124 124 0 0 0 117 -41 Q78 -34 0 0"
                  fill={colors[id - 1].hex}
                  style={{ '--sheet': j, '--side': i } as CSSProperties}
                />
              ))}
            </g>
          ))}
        </svg>
        <span>Inspired by Sanzo Wada’s</span>
        <i>A Dictionary of Color Combinations</i>
      </span>
    </span>
  )
}
