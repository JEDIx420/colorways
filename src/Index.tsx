import { useRef, useState } from 'react'
import { Art } from './Art'
import { Icon } from './Icon'
import { colors, emptyFilters, entry, filterPalettes, groups, label, number, type Filters } from './data'
import './styles/index.css'

const batch = 24

interface Props {
  filters: Filters
  setFilters: (f: Filters) => void
  saved: Set<number>
  active: number
  select: (id: number) => void
  warning: string
}

export function Index({ filters, setFilters, saved, active, select, warning }: Props) {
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
          const title = entry(p).title.replace(/\n/g, ' ')
          const current = active === p.id
          const marked = saved.has(p.id)
          return (
            <button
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
              <Art palette={p} />
              <span className="index-number">
                {number(p.id)} {marked && <Icon name="save" filled />} {current && <span>Current</span>}
              </span>{' '}
              <span className="index-title">{title}</span>
            </button>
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
