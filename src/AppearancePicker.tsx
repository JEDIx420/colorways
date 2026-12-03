import { useLayoutEffect } from 'react'
import { Icon } from './Icon'
import type { Appearance } from './lib/state'

// Retain the original stored values so preferences and bookmarks survive the update.
export const appearanceLabels = { system: 'System', paper: 'Light', night: 'Dark' }
const icons = { system: 'system', paper: 'sun', night: 'moon' } as const

export function AppearancePicker({
  appearance,
  change,
}: {
  appearance: Appearance
  change: (mode: Appearance) => void
}) {
  useLayoutEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!
    meta.content = appearance === 'system' ? 'light dark' : appearanceLabels[appearance].toLowerCase()
  }, [appearance])
  return (
    <label className="theme" title="Appearance">
      <Icon name={icons[appearance]} filled={appearance === 'system'} />
      <select
        aria-label="Appearance"
        value={appearance}
        onChange={(e) => change(e.target.value as Appearance)}
      >
        {Object.entries(appearanceLabels).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
      <Icon name="down" />
    </label>
  )
}
