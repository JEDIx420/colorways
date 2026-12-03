import { useRef, useState } from 'react'
import { Preview, Inks } from './Gallery'
import { featuredVariation } from './art/catalog'
import { Icon } from './Icon'
import {
  colors,
  emptyFilters,
  entry,
  filterPalettes,
  getPalette,
  groups,
  label,
  number,
  type Filters,
} from './data'
import './styles/index.css'

const batch = 24

// The four tabs borrow their inks from the book, too.
function Emblem({ group }: { group: string }) {
  const soft = group === 'Soft light'
  const bold = group === 'Bold contrasts'
  const [a, b, c, d] = getPalette(!group ? 344 : soft ? 176 : bold ? 179 : 348).colors.map((x) => x.hex)
  return (
    <svg aria-hidden="true" className="emblem" viewBox="0 0 32 32">
      {!group ? (
        [a, c, b, d].map((ink, i) => (
          <rect
            key={ink}
            x="1"
            y="3"
            width="10"
            height="25"
            fill={ink}
            transform={'rotate(' + i * 30 + ' 6 25)'}
          />
        ))
      ) : soft ? (
        <>
          <circle r="10" cx="11" cy="13" fill={a} />
          <circle r="10" cx="21" cy="19" fill={c} />
          <path d="M11 23Q10 10 21 9Q22 22 11 23" fill={b} />
        </>
      ) : bold ? (
        <>
          <path fill={a} d="M3 3h26v26H3z" />
          <path fill={c} d="M3 3h13v13H3zm13 13h13v13H16z" />
          <circle fill={b} r="5" cx="16" cy="16" />
        </>
      ) : (
        <>
          <circle r="15" cx="16" cy="16" fill={d} />
          <circle cx="14" cy="16" r="10" fill={a} />
          <circle cx="19" cy="13" r="10" fill={d} />
        </>
      )}
    </svg>
  )
}

interface Props {
  art: number
  bands: boolean
  setBands: (b: boolean) => void
  filters: Filters
  setFilters: (f: Filters) => void
  saved: Set<number>
  active: number
  select: (id: number) => void
  warning: string
}

export function Index({
  filters,
  setFilters,
  saved,
  active,
  select,
  warning,
  art,
  bands,
  setBands,
}: Props) {
  const [limit, setLimit] = useState(batch)
  const firstNew = useRef<number | null>(null)
  const all = useRef<HTMLButtonElement>(null)
  const member = colors.find((c) => c.id === filters.member)
  const results = filterPalettes(filters, saved)
  const filtered = Object.values(filters).some(Boolean)

  function change(patch: Partial<Filters>) {
    setLimit(batch)
    setFilters({ ...filters, ...patch })
  }

  return (
    <div className="palette-index">
      <div className="index-groups" role="group" aria-label="Colorways selections">
        {['', ...Object.keys(groups)].map((group) => (
          <button
            key={group}
            ref={group ? undefined : all}
            aria-pressed={filters.group === group}
            onClick={() => change({ group })}
          >
            <Emblem group={group} />
            {group || 'All palettes'}
          </button>
        ))}
      </div>
      <div className="index-tools">
        <label className="index-search">
          <Icon name="search" />
          <span id="query-help">Name, HEX or number</span>
          <input
            type="search"
            aria-label="Search palettes"
            aria-describedby="query-help"
            placeholder="Name, HEX or number"
            value={filters.query}
            onChange={(e) => change({ query: e.target.value })}
          />
        </label>
        <div className="index-sizes" role="group" aria-label="Number of colours">
          <span>Colours</span>
          {['Two', 'Three', 'Four'].map((text, i) => {
            const pressed = filters.size === i + 2
            return (
              <button
                key={text}
                aria-label={text + ' colours'}
                aria-pressed={pressed}
                onClick={() => change({ size: pressed ? 0 : i + 2 })}
              >
                {text}
              </button>
            )
          })}
        </div>
        <button
          className="index-saved"
          aria-pressed={filters.saved}
          onClick={() => change({ saved: !filters.saved })}
        >
          <Icon name="save" filled={filters.saved} />
          Saved only
        </button>
      </div>
      {(warning || filters.saved) && (
        <p className="index-hint">{warning || 'Bookmarks stay in this browser.'}</p>
      )}
      {member && (
        <button
          className="index-member"
          aria-label={`Remove ${label(member)} filter`}
          onClick={() => {
            change({ member: 0 })
            all.current?.focus()
          }}
        >
          <span style={{ background: member.hex }} />
          {label(member)}
          <Icon name="close" />
        </button>
      )}
      <div className="index-summary">
        <span role="status">
          {results.length} {results.length === 1 ? 'combination' : 'combinations'}
        </span>
        {filtered && (
          <button
            className="index-reset"
            onClick={() => {
              change(emptyFilters)
              all.current?.focus()
            }}
          >
            Reset filters
          </button>
        )}
        <div role="group" className="index-mode" aria-label="Index display">
          <button aria-label="Art" aria-pressed={!bands} onClick={() => setBands(false)}>
            <Icon name="index" />
            <span>Art</span>
          </button>
          <button aria-label="Swatches" aria-pressed={bands} onClick={() => setBands(true)}>
            <Icon name="bands" />
            <span>Swatches</span>
          </button>
        </div>
      </div>
      {results.length === 0 && (
        <p className="index-empty">
          {filters.saved && !saved.size
            ? 'Bookmark a combination in the book to find it here.'
            : 'No combinations match. Try a different name or reset the filters.'}
        </p>
      )}
      <div className="index-grid">
        {results.slice(0, limit).map((p) => {
          const note = entry(p)
          const italic = note.italic.replace(/\n/g, ' ')
          const title = note.title.replace(/\n/g, ' ')
          const start = title.indexOf(italic)
          const current = active === p.id
          const marked = saved.has(p.id)
          return (
            <Preview
              palette={p}
              variation={current ? art : featuredVariation(p.id)}
              bands={bands}
              aria-description={p.colors.map(label).join(', ')}
              key={p.id}
              className="index-result"
              aria-current={current || undefined}
              aria-label={`Open combination ${number(p.id)}${current ? ' Current' : ''} ${title}${marked ? ' Saved.' : ''}`}
              onClick={() => select(p.id)}
              ref={(button) => {
                if (button && p.id === firstNew.current) {
                  firstNew.current = null
                  button.focus()
                }
              }}
            >
              <span className="index-number">
                {number(p.id)} {marked && <Icon name="save" filled />} {current && <b>Current</b>}
                {!bands && <Inks palette={p} />}
              </span>{' '}
              <span className="index-title">
                {title.slice(0, start)}
                <em>{italic}</em>
                {title.slice(start + italic.length)}
              </span>
            </Preview>
          )
        })}
      </div>
      {limit < results.length && (
        <button
          className="index-more"
          onClick={() => {
            firstNew.current = results[limit].id
            setLimit(limit + batch)
          }}
        >
          Load more
        </button>
      )}
    </div>
  )
}
