import { useState } from 'react'
import { entry, label, number, type Palette } from './data'
import { Opening } from './Opening'
import { forms, formIndex } from './art/catalog'
import { Art } from './Art'
import { Icon } from './Icon'

interface Props {
  palette: Palette
  replay: number
  variation: number
  motions: () => void
  remix: () => void
  opening: boolean
  finish: () => void
  detail: (color: number) => void
  direction: number
}

export function Book({
  palette,
  variation,
  replay,
  remix,
  motions,
  opening,
  finish,
  detail,
  direction,
}: Props) {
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
          <span className="caps long-id">Combination</span>
          <span className="caps short-id">Sanzo Wada · No.</span>{' '}
          <span className="serial">{number(palette.id)}</span>
        </div>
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
          <span>
            Inspired by Sanzo Wada’s
            <br />
            <i>A Dictionary of Color Combinations</i>
          </span>
        </div>
      </div>
      <div className="leaf illustration">
        <div className="artboard">
          <button className="motion-link" onClick={motions} aria-haspopup="dialog">
            Motions <Icon name="down" /> <i>{forms[formIndex(palette.id, variation)]}</i>
          </button>
          <button className="remix" onClick={remix} title="New composition, same colours">
            <Icon name="remix" />
            Remix
          </button>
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
            <span className="plate">
              <Art
                palette={palette}
                highlight={highlight}
                variation={variation}
                key={variation + '-' + replay}
                live
              />
              {opening && <Opening finish={finish} />}
            </span>
          </button>
        </div>
        <div
          className={'swatches n' + count}
          role="group"
          aria-label={['Two', 'Three', 'Four'][count - 2] + ' colours'}
        >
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
