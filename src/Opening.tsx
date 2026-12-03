import { useLayoutEffect, useState, type CSSProperties } from 'react'
import { colors } from './data'
import { Arrow } from './Icon'
import './styles/opening.css'

// From the binding to the innermost leaf on each side.
const inks = [
  [132, 127, 122, 118, 100, 116, 88],
  [132, 151, 26, 16, 63, 61, 40],
]

const key = 'colorways.opened'
const skip = '(prefers-reduced-motion: reduce), (forced-colors: active)'

export function shouldOpen() {
  if (matchMedia(skip).matches) return false
  try {
    return !sessionStorage.getItem(key)
  } catch {
    // Private browsing policies can disable storage. Still honour reload and Back.
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    return !entry || entry.type === 'navigate'
  }
}

export function Opening({ replay, finish }: { replay: boolean; finish: () => void }) {
  // An explicit request still opens the title page without motion or a timer.
  const [still] = useState(() => replay && matchMedia(skip).matches)
  const [playing, setPlaying] = useState(false)

  useLayoutEffect(() => {
    const motion = matchMedia(skip)
    const controller = new AbortController()
    const options = { signal: controller.signal }
    let timer: number | undefined

    function sync() {
      clearTimeout(timer)
      if (still) return
      if (motion.matches) return finish()
      // A link opened in a background tab should wait for its reader.
      setPlaying(!document.hidden)
      if (document.hidden) return
      try {
        if (!replay) sessionStorage.setItem(key, '1')
      } catch {
        // The opening and the book still work without storage.
      }
      // Release the book even if the CSS animation was interrupted.
      timer = window.setTimeout(finish, 3400)
    }

    motion.addEventListener('change', sync, options)
    document.addEventListener('visibilitychange', sync, options)
    window.addEventListener('wheel', finish, { ...options, passive: true })
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          finish()
        }
      },
      options,
    )
    sync()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [finish, replay, still])

  return (
    <div
      className="opening"
      data-playing={playing}
      data-still={still}
      onAnimationEnd={(e) => {
        if (e.animationName === 'opening-page') finish()
      }}
    >
      <div className="opening-page">
        <div className="opening-title" aria-hidden="true">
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
          <span className="wordmark">
            colorways<span>.</span>
          </span>
          <span>Inspired by Sanzo Wada’s</span>
          <i>A Dictionary of Color Combinations</i>
        </div>
        <button
          className="opening-skip"
          autoFocus={replay}
          aria-label={still ? 'Return to book' : 'Skip opening'}
          onClick={finish}
        >
          <span>
            {still ? 'Return to book' : 'Skip'} <Arrow />
          </span>
        </button>
      </div>
    </div>
  )
}
