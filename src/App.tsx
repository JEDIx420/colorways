import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { forms, formIndex, nextVariation, featuredVariation } from './art/catalog'
import { Gallery } from './Gallery'
import { Book } from './Book'
import { AppearancePicker, appearanceLabels } from './AppearancePicker'
import { Opening, shouldOpen } from './Opening'
import { About } from './About'
import { Detail } from './Detail'
import { Index } from './Index'
import { Icon, Arrow } from './Icon'
import { Modal } from './Modal'
import { emptyFilters, filterPalettes, getPalette, number, palettes, today, type Filters } from './data'
import {
  preferencesKey,
  query,
  readPrefs,
  readRoute,
  writePrefs,
  type Appearance,
  type Route,
} from './lib/state'

type Page = Route & { collection: Filters; direction: number }
function current(): Page {
  return {
    ...readRoute(location.search),
    collection: history.state?.collection ?? emptyFilters,
    direction: 0,
  }
}

export function App() {
  const [page, setPage] = useState(current)
  const [prefs, setPrefs] = useState(readPrefs)
  const [filters, setFilters] = useState((history.state?.draft as Filters) ?? page.collection)
  const [notice, say] = useState('')
  const [replay, setReplay] = useState(0)
  const [bands, setBands] = useState(false)
  const [session, setSession] = useState(0)
  const { id, view, color, art = 0 } = page
  const [opening, setOpening] = useState<'first' | 'replay' | false>(() =>
    shouldOpen() ? 'first' : false,
  )
  const replayButton = useRef<HTMLButtonElement | null>(null)
  useLayoutEffect(() => {
    if (!opening && replayButton.current) {
      replayButton.current.focus({ preventScroll: true })
      replayButton.current = null
    }
  }, [opening])

  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key === preferencesKey || e.key === null) setPrefs(readPrefs())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const finish = useCallback(() => setOpening(false), [])
  const { saved, appearance, warning } = prefs
  const requested = new URLSearchParams(location.search).get('palette')
  const unknown = requested !== null && (!/^\d+$/.test(requested) || Number(requested) !== id)
  const palette = getPalette(id)
  const matched = filterPalettes(page.collection, saved)
  // A removed bookmark or an old history entry must never strand the reader.
  const valid = matched.includes(palette)
  const collection = valid ? page.collection : emptyFilters
  const list = valid ? matched : palettes
  const position = list.indexOf(palette)
  const progress = list.length < 2 ? 50 : (position / (list.length - 1)) * 100

  useEffect(() => {
    function restore() {
      const restored = current()
      setOpening(false)
      setPage(restored)
      if (restored.view) setSession((n) => n + 1)
      if (restored.id !== id) setFilters(history.state?.draft ?? restored.collection)
      say(restored.id === id ? '' : 'Combination ' + number(restored.id))
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [id])

  // With enlarged type the page controls may sit below the fold.
  useLayoutEffect(() => {
    const control = document.activeElement
    if (!control?.matches('.foot button:focus-visible')) return
    const { top, bottom } = control.getBoundingClientRect()
    if (top < 0 || bottom > innerHeight) control.scrollIntoView({ block: 'nearest' })
  }, [id])

  function go(next: Page, replace = false, draft = filters) {
    const overBook = Boolean(next.view && (replace ? history.state?.overBook : !view))
    history[replace ? 'replaceState' : 'pushState'](
      { overBook, collection: next.collection, draft },
      '',
      query(next),
    )
    if (next.view && next.view !== view) setSession((n) => n + 1)
    finish()
    setPage(next)
    setFilters(draft)
    say('')
  }

  function open(viewName: Route['view'], member = 0, draft = filters) {
    go({ ...page, view: viewName, color: member }, Boolean(view), draft)
  }

  function close() {
    if (!view) return
    if (history.state?.overBook) {
      history.replaceState({ ...history.state, draft: filters }, '')
      history.back()
    } else go({ ...page, view: '', color: 0 }, true)
  }

  function select(next: number, group: Filters, direction = 1, daily = false) {
    go(
      {
        id: next,
        art: next === id ? art : featuredVariation(next),
        view: '',
        color: 0,
        collection: group,
        direction,
      },
      Boolean(view),
      group,
    )
    say((daily ? 'Today’s palette. ' : '') + 'Combination ' + number(next))
    if (view || matchMedia('(max-width:899px) and (min-height:500px)').matches) window.scrollTo(0, 0)
  }

  function surprise() {
    // Uniform choice over the full collection, skipping the open page.
    const index = Math.floor(Math.random() * (palettes.length - 1))
    const next = palettes[index >= palettes.indexOf(palette) ? index + 1 : index]
    select(next.id, emptyFilters, next.id > id ? 1 : -1)
  }

  function chooseMotion(next: number) {
    if (next === art && view) {
      setReplay((n) => n + 1)
      return close()
    }
    go({ ...page, view: '', art: next }, true)
    say('Composition changed to ' + forms[formIndex(id, next)] + '.')
  }

  function turn(step: number) {
    if (list.length > 1) {
      select(list[(position + step + list.length) % list.length].id, collection, step)
    }
  }

  function bookmark() {
    const update = new Set(saved)
    const removing = update.delete(id)
    if (!removing) update.add(id)
    const warning = writePrefs(update, appearance)
    setPrefs({ saved: update, appearance, warning })
    const reset = removing && collection.saved
    if (reset) go({ ...page, collection: emptyFilters }, true)
    say(
      [
        removing ? 'Bookmark removed.' : 'Bookmarked.',
        warning,
        reset ? 'Reading all combinations.' : '',
      ].join(' '),
    )
  }

  function theme(next: Appearance) {
    const warning = writePrefs(saved, next)
    setPrefs({ saved, appearance: next, warning })
    say(appearanceLabels[next] + ' appearance. ' + warning)
  }

  return (
    <div
      className="desk"
      onClickCapture={(e) => {
        // Safari does not focus buttons on pointer activation. Give the dialog a return target.
        if (e.target instanceof Element) e.target.closest('button')?.focus({ preventScroll: true })
      }}
    >
      <div className="wrap">
        {opening && <Opening replay={opening === 'replay'} finish={finish} />}
        <header inert={!!opening}>
          <div className="identity">
            <div className="identity-copy">
              <button
                className="wordmark"
                title="Replay opening"
                aria-label="colorways. Replay opening"
                onClick={(event) => {
                  replayButton.current = event.currentTarget
                  setOpening('replay')
                }}
              >
                colorways<span>.</span>
              </button>
              <a
                className="creator-support"
                href="https://buymeacoffee.com/jayanand"
                target="_blank"
                rel="noopener noreferrer"
              >
                Buy me a coffee <Icon name="out" />
              </a>
            </div>
            <button
              className="ribbon"
              onClick={bookmark}
              aria-label={'Bookmark combination ' + number(palette.id)}
              title={saved.has(id) ? 'Remove bookmark' : 'Bookmark this page'}
              aria-pressed={saved.has(id)}
            >
              <span>
                <Icon name={saved.has(id) ? 'check' : 'save'} />
              </span>
            </button>
          </div>
          <nav aria-label="Discover">
            <button className="named" onClick={() => open('index')} aria-label="Index">
              <Icon name="index" />
              Index
            </button>
            <button
              className="named"
              onClick={() => select(today(new Date()), emptyFilters, 1, true)}
              aria-label="Today’s palette"
              aria-current={id === today(new Date()) || undefined}
            >
              <Icon name="today" />
              Today
            </button>
            <button
              onClick={() => open('index', 0, { ...emptyFilters, saved: true })}
              aria-label={saved.size ? 'Bookmarks ' + saved.size : 'Bookmarks'}
            >
              <Icon name="save" filled={!!saved.size} />
              <span className="extra">Bookmarks</span>{' '}
              {saved.size > 0 && <span className="tally">{saved.size}</span>}
            </button>
            <button onClick={() => open('about')} aria-label="About">
              <Icon name="about" />
              <span className="extra">About</span>
            </button>
            <AppearancePicker appearance={appearance} change={theme} />
          </nav>
        </header>
        {unknown && <p className="warning">Unknown combination. Opened 176 instead.</p>}
        {warning && <p className="warning">{warning}</p>}
        <main
          inert={!!opening}
          onKeyDown={(e) => {
            if (
              view ||
              e.repeat ||
              e.altKey ||
              e.ctrlKey ||
              e.metaKey ||
              e.shiftKey ||
              !window.getSelection()?.isCollapsed
            )
              return
            const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
            if (!step || list.length === 1) return
            e.preventDefault()
            if ((e.target as Element).closest('.book')) {
              e.currentTarget.querySelector<HTMLButtonElement>(step < 0 ? '.previous' : '.next')?.focus()
            }
            turn(step)
          }}
        >
          <Book
            key={id}
            palette={palette}
            variation={art}
            replay={replay}
            remix={() => chooseMotion(nextVariation(id, art))}
            motions={() => open('motions')}
            detail={(color) => open('detail', color)}
            direction={page.direction}
          />
          <div className="foot">
            <div className="draw">
              <button className="surprise" onClick={surprise}>
                <Icon name="surprise" />
                Surprise me
              </button>
              {list.length !== palettes.length && (
                <div className="filtered">
                  {collection.group || (collection.saved ? 'Bookmarks' : 'Filtered index')}
                  <button
                    onClick={(e) => {
                      e.currentTarget
                        .closest('.draw')
                        ?.querySelector<HTMLButtonElement>('.surprise')
                        ?.focus()
                      select(id, emptyFilters)
                    }}
                  >
                    Read all 348 <Icon name="out" />
                  </button>
                </div>
              )}
            </div>
            <nav className="paging" aria-label="Turn pages">
              <button
                className="previous"
                aria-label="Previous page"
                disabled={list.length === 1}
                onClick={() => turn(-1)}
              >
                <Arrow />
                <span>Previous</span>
              </button>
              <div
                className="position"
                aria-label={`Position ${position + 1} of ${list.length}`}
                role="group"
              >
                <span className="ruler" aria-hidden="true">
                  <i style={{ left: progress + '%' }} />
                </span>
                {position + 1}
                <span>/</span>
                {list.length}
              </div>
              <button
                className="next"
                aria-label="Next page"
                disabled={list.length === 1}
                onClick={() => turn(1)}
              >
                <span>Next page</span>
                <Arrow />
              </button>
            </nav>
          </div>
          <div className="sr" role="status">
            {!view && notice}
          </div>
        </main>
      </div>
      <Modal
        view={opening ? '' : view}
        close={close}
        message={notice}
        title={
          view === 'index' ? (
            <>
              Palette <em>index</em>
            </>
          ) : view === 'motions' ? (
            <>
              Motion <em>studies</em>
            </>
          ) : view === 'about' ? (
            'About Colorways'
          ) : (
            'Combination ' + number(id)
          )
        }
      >
        {view === 'motions' && <Gallery palette={palette} art={art} choose={chooseMotion} />}
        {view === 'index' && (
          <Index
            key={session}
            filters={filters}
            setFilters={setFilters}
            saved={saved}
            active={id}
            art={art}
            bands={bands}
            setBands={setBands}
            warning={warning}
            select={(id) => select(id, filters)}
          />
        )}
        {view === 'detail' && (
          <Detail
            art={art}
            key={session}
            palette={palette}
            color={color}
            choose={(color) => open('detail', color)}
            related={(member) => open('index', 0, { ...emptyFilters, member })}
            saved={saved.has(id)}
            bookmark={bookmark}
            warning={warning}
          />
        )}
        {view === 'about' && (
          <>
            <About />
            {warning && <p>{warning}</p>}
          </>
        )}
      </Modal>
    </div>
  )
}
