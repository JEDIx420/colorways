import { useLayoutEffect, useRef, useState } from 'react'
import { label, number, type Palette } from './data'
import { json, css, svg } from './lib/export'
import { query } from './lib/state'
import { Art } from './Art'
import { Icon } from './Icon'

interface Props {
  art: number
  palette: Palette
  color: number
  choose: (id: number) => void
  related: (id: number) => void
  saved: boolean
  bookmark: () => void
  warning: string
}

function download(p: Palette, format: 'svg' | 'json') {
  const data = format === 'svg' ? svg(p) : json(p)
  const type = format === 'svg' ? 'image/svg+xml' : 'application/json'
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = `colorways-${number(p.id)}.${format}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function Detail({ art, palette, color, saved, bookmark, related, choose, warning }: Props) {
  const selected = palette.colors.find((c) => c.id === color)
  const [result, setResult] = useState({ kind: '', fallback: '' })
  const request = useRef(0)
  const sheet = useRef<HTMLDivElement>(null)
  const url = new URL(query({ art, id: palette.id, view: '', color: 0 }), location.href).href

  useLayoutEffect(() => {
    request.current++
    setResult({ kind: '', fallback: '' })
    const specimen = sheet.current
    if (
      specimen &&
      document.activeElement?.closest('.choices') &&
      (matchMedia('(max-width:899px)').matches || specimen.getBoundingClientRect().top < 0)
    ) {
      const visual = specimen.querySelector<HTMLElement>('.specimen-art')!
      visual.getAnimations?.().forEach((animation) => animation.cancel())
      visual.focus({ preventScroll: true })
      visual.scrollIntoView({ block: 'start' })
    }
  }, [color])

  function copyButton(kind: string, value: string) {
    const done = kind === result.kind && !result.fallback
    return (
      <button
        className="action"
        onClick={async () => {
          const token = ++request.current
          setResult({ kind: '', fallback: '' })
          let fallback = ''
          try {
            await navigator.clipboard.writeText(value)
          } catch {
            fallback = value
          }
          if (token === request.current) setResult({ kind, fallback })
        }}
      >
        <Icon name={done ? 'check' : kind === 'link' ? 'link' : 'copy'} />
        {done ? 'Copied' : 'Copy'} {kind}
      </button>
    )
  }

  const fallback = result.fallback && (
    <div className="fallback">
      <p role="alert">Clipboard unavailable. Select and copy the {result.kind} manually.</p>
      {result.kind === 'link' && <a href={url}>{url}</a>}
      <textarea
        readOnly
        aria-label={result.kind}
        value={result.fallback}
        onFocus={(e) => e.target.select()}
      />
    </div>
  )
  const patchCopy = result.kind === 'HEX' || result.kind === 'RGB'

  return (
    <>
      <div className="specimen" ref={sheet}>
        <div>
          {selected ? (
            <>
              <div
                tabIndex={-1}
                role="img"
                aria-label={label(selected)}
                className="specimen-art patch"
                style={{ backgroundColor: selected.hex }}
              />
              <h3>{label(selected)}</h3>
              <div className="values">
                <div>
                  <code>{selected.hex.toUpperCase()}</code>
                  {copyButton('HEX', selected.hex.toUpperCase())}
                </div>
                <div>
                  <code>{selected.rgb.join(', ')}</code>
                  {copyButton('RGB', `rgb(${selected.rgb.join(', ')})`)}
                </div>
              </div>
              {patchCopy && fallback}
              <button className="action related" onClick={() => related(color)}>
                View {selected.palette_ids.length}{' '}
                {selected.palette_ids.length === 1 ? 'combination' : 'combinations'} with this colour{' '}
                <Icon name="out" />
              </button>
            </>
          ) : (
            <div
              tabIndex={-1}
              role="img"
              aria-label={'Composition in ' + palette.colors.map(label).join(', ')}
              className="specimen-art"
            >
              <Art live palette={palette} variation={art} />
            </div>
          )}
        </div>
        <div className="choices" role="group" aria-label="Choose a view">
          <button aria-pressed={!color} onClick={() => choose(0)}>
            <Art palette={palette} variation={art} />
            Composition
          </button>
          {palette.colors.map((c) => (
            <button key={c.id} aria-pressed={color === c.id} onClick={() => choose(c.id)}>
              <span className="patch" style={{ background: c.hex }} />
              <span>
                {label(c)}
                <code>
                  {c.hex.toUpperCase()} · RGB {c.rgb.join(', ')}
                </code>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="tools">
        <button
          className="action"
          onClick={bookmark}
          aria-pressed={saved}
          aria-label={(saved ? 'Bookmarked combination ' : 'Bookmark combination ') + number(palette.id)}
        >
          <Icon name="save" filled={saved} />
          {saved ? 'Bookmarked' : 'Bookmark'}
        </button>
        {copyButton('link', url)}
        {copyButton('CSS', css(palette))}
        <button className="action" onClick={() => download(palette, 'json')}>
          <Icon name="download" />
          Download JSON
        </button>
        <button className="action" onClick={() => download(palette, 'svg')}>
          <Icon name="download" />
          Download SVG
        </button>
      </div>
      <div className="sr" role="status">
        {result.kind && !result.fallback && `Copied ${result.kind}.`}
      </div>
      {!patchCopy && fallback}
      {warning && <p>{warning}</p>}
    </>
  )
}
