import { useState } from 'react'
import { entry, label, number, type Palette } from './data'
import { Art } from './Art'
import { Icon } from './Icon'

interface Props {
  palette: Palette
  saved: boolean
  bookmark: () => void
  detail: (color: number) => void
  direction: number
}

export function Book({ palette, saved, bookmark, detail, direction }: Props) {
  const { title, italic, note, curated } = entry(palette)
  const pos = title.indexOf(italic)
  const count = palette.colors.length
  const [turn, setTurn] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : direction,
  )
  const [highlight, mark] = useState(-1)
  return (
    <article className="book" aria-label={'Combination ' + number(palette.id)}>
      <div className="leaf story">
        <div className="combination">
          <span className="caps">Combination</span> <span className="serial">{number(palette.id)}</span>
        </div>
        <button
          className="ribbon"
          onClick={bookmark}
          aria-label={'Bookmark combination ' + number(palette.id)}
          title={saved ? 'Remove bookmark' : 'Bookmark this page'}
          aria-pressed={saved}
        >
          <span>
            <Icon name={saved ? 'check' : 'save'} />
          </span>
        </button>
        <div className="prose">
          <h1 className={curated ? '' : 'factual'}>
            {title.slice(0, pos)}
            <em>{italic}</em>
            {title.slice(pos + italic.length)}
          </h1>
          <div className="caption caps">
            {curated ? 'A Colorways field note' : 'From the collection'}
          </div>
          <p>{note}</p>
        </div>
        <div className="edition">
          <img src="mark.svg" alt="" width="32" height="32" />
          Studies in colour <span>·</span> Volume I
        </div>
      </div>
      <div className="leaf illustration">
        <div className="artboard">
          <span className="caps size">{['Two', 'Three', 'Four'][count - 2]} colours</span>
          <button
            className="look"
            aria-label={'Look closer, composition in ' + palette.colors.map(label).join(', ')}
            onClick={() => {
              mark(-1)
              detail(0)
            }}
          >
            <span className="cue">
              Look closer <Icon name="expand" />
            </span>
            <Art palette={palette} highlight={highlight} />
          </button>
        </div>
        <div className={'swatches n' + count}>
          {palette.colors.map((c, i) => (
            <button
              key={c.id}
              className="swatch"
              aria-label={`Inspect ${label(c)}, ${c.hex.toUpperCase()}`}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && matchMedia('(hover:hover) and (pointer:fine)').matches)
                  mark(i)
              }}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) mark(i)
              }}
              onPointerLeave={() => mark(-1)}
              onBlur={() => mark(-1)}
              onClick={() => {
                mark(-1)
                detail(c.id)
              }}
            >
              <span className="patch" style={{ background: c.hex }} />
              <span>{label(c)}</span>
              <code>{c.hex.toUpperCase()}</code>
            </button>
          ))}
        </div>
      </div>
      {!!turn && (
        <div
          aria-hidden="true"
          onAnimationEnd={() => setTurn(0)}
          className={'turn ' + (turn > 0 ? 'forward' : 'backward')}
        />
      )}
    </article>
  )
}
