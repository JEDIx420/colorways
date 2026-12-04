import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from './Icon'
import type { Palette } from './data'
import type { Appearance } from './lib/state'
import './styles/appearance.css'

// Keep the original stored values so older preferences remain valid.
export const appearanceLabels = { system: 'System', paper: 'Light', night: 'Dark' }
const modes = Object.keys(appearanceLabels) as Appearance[]
const icons = { system: 'system', paper: 'sun', night: 'moon' } as const

export function AppearancePicker({
  appearance,
  change,
  palette,
}: {
  appearance: Appearance
  change: (mode: Appearance) => void
  palette: Palette
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  // Also records which item should receive focus when opening with an arrow key.
  const [initial, setInitial] = useState<Appearance | null>(null)
  const expanded = initial !== null

  useLayoutEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!
    meta.content = appearance === 'system' ? 'light dark' : appearanceLabels[appearance].toLowerCase()
  }, [appearance])

  useLayoutEffect(() => {
    const panel = menu.current
    if (!panel || !initial) return
    const controller = new AbortController()
    const options = { signal: controller.signal }
    function outside(e: Event) {
      if (e.target instanceof Node && !trigger.current?.parentElement?.contains(e.target))
        setInitial(null)
    }
    document.addEventListener('pointerdown', outside, options)
    document.addEventListener('focusin', outside, options)
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          close()
        }
      },
      options,
    )
    window.addEventListener('popstate', () => setInitial(null), options)
    // At high zoom or in landscape the panel can open below the fold.
    if (panel.getBoundingClientRect().bottom > innerHeight) panel.scrollIntoView({ block: 'nearest' })
    panel.querySelector<HTMLButtonElement>('[data-mode="' + initial + '"]')?.focus()
    return () => controller.abort()
  }, [initial])

  function close() {
    setInitial(null)
    trigger.current?.focus()
  }

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const { key } = event
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (key === 'Tab') {
      // Resume normal tab order from the trigger in either direction.
      close()
      return
    }
    const items = Array.from(event.currentTarget.querySelectorAll('button'))
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    let to = modes.findIndex((m) => appearanceLabels[m][0].toLowerCase() === key.toLowerCase())
    if (key === 'ArrowDown') to = (index + 1) % items.length
    if (key === 'ArrowUp') to = (index + items.length - 1) % items.length
    if (key === 'Home') to = 0
    if (key === 'End') to = items.length - 1
    if (to >= 0) {
      event.preventDefault()
      items[to].focus()
    }
  }

  return (
    <div className="theme">
      <button
        ref={trigger}
        className="theme-trigger"
        aria-label={'Appearance, ' + appearanceLabels[appearance]}
        aria-haspopup="menu"
        aria-controls={expanded ? 'appearance-menu' : undefined}
        aria-expanded={expanded}
        onClick={() => (expanded ? close() : setInitial(appearance))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            setInitial(e.key === 'ArrowUp' ? modes[modes.length - 1] : modes[0])
          }
        }}
      >
        <Icon name={icons[appearance]} filled={appearance === 'system'} />
        <span>{appearanceLabels[appearance]}</span>
        <Icon name="down" />
      </button>
      {expanded && (
        <div className="theme-panel" ref={menu} onKeyDown={move}>
          <div id="appearance-title">Appearance</div>
          <div id="appearance-menu" role="menu" aria-labelledby="appearance-title">
            {modes.map((mode) => (
              <button
                key={mode}
                data-mode={mode}
                role="menuitemradio"
                tabIndex={-1}
                aria-checked={mode === appearance}
                onClick={() => {
                  change(mode)
                  close()
                }}
              >
                <span className="mini-book" aria-hidden="true">
                  <i>Aa</i>
                  <span>
                    {palette.colors.map((ink) => (
                      <span key={ink.id} style={{ background: ink.hex }} />
                    ))}
                  </span>
                </span>
                {appearanceLabels[mode]}
                {appearance === mode && <Icon name="check" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
