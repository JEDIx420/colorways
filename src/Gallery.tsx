import { useState, type ComponentPropsWithRef } from 'react'
import { Art } from './Art'
import { Icon } from './Icon'
import { forms, sequence, variationFor } from './art/catalog'
import { entry, number, type Palette } from './data'

export function Inks({ palette, bands = false }: { palette: Palette; bands?: boolean }) {
  return (
    <span aria-hidden="true" className={bands ? 'bands' : 'ink-dots'}>
      {palette.colors.map((c) => (
        <span style={{ background: c.hex }} key={c.id} />
      ))}
    </span>
  )
}

type PreviewProps = ComponentPropsWithRef<'button'> & {
  palette: Palette
  variation: number
  bands?: boolean
}

// Keep the other thumbnails still and inexpensive while one study plays.
export function Preview({
  palette,
  variation,
  bands,
  children,
  className = '',
  ...props
}: PreviewProps) {
  const [live, setLive] = useState(false)
  function play() {
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setLive(true)
  }
  return (
    <button
      {...props}
      className={'preview ' + className}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && matchMedia('(hover:hover) and (pointer:fine)').matches) play()
      }}
      onPointerLeave={() => setLive(false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) play()
      }}
      onBlur={() => setLive(false)}
    >
      {bands ? (
        <Inks palette={palette} bands />
      ) : (
        <Art palette={palette} variation={variation} live={live} />
      )}
      {children}
    </button>
  )
}

export function Gallery({
  palette,
  art,
  choose,
}: {
  palette: Palette
  art: number
  choose: (n: number) => void
}) {
  return (
    <div className="palette-index">
      <div className="gallery-heading">
        <span className="folio">{number(palette.id)}</span>
        <span>{entry(palette).title}</span>
        <Inks palette={palette} />
      </div>
      <div className="motion-grid">
        {sequence.map((i) => {
          const variation = variationFor(palette.id, i)
          const current = variation === art
          return (
            <Preview
              palette={palette}
              variation={variation}
              key={i}
              onClick={() => choose(variation)}
              aria-current={current || undefined}
            >
              <span className="motion-caption">
                {forms[i]}
                {current && <Icon name="check" />}
              </span>
            </Preview>
          )
        })}
      </div>
    </div>
  )
}
