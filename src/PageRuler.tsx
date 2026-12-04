import { useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { number, type Palette } from './data'
import type { Route } from './lib/state'
import './styles/ruler.css'

interface Props {
  list: readonly Palette[]
  position: number
  route: Route | null
  jump: (index: number) => void
}

export function PageRuler({ list, position, route, jump }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<number>()
  const dragging = useRef(false)
  const page = Math.min(preview ?? position + 1, list.length)
  // Theme updates can recreate the list and callback while the reader is dragging.
  const ids = useMemo(() => list.map((palette) => palette.id).join(','), [list])
  const turn = useEffectEvent(jump)

  useLayoutEffect(() => {
    const slider = input.current!
    const events = new AbortController()
    const options = { signal: events.signal }
    let timer: number | undefined
    let wheelPage = position + 1
    // A parent navigation during a drag invalidates that drag's remaining events.
    let cancelled = dragging.current

    function reset() {
      clearTimeout(timer)
      timer = undefined
      wheelPage = position + 1
      slider.value = String(position + 1)
      setPreview(undefined)
    }
    function commit() {
      const next = slider.valueAsNumber - 1
      const valid = !cancelled && !slider.disabled
      dragging.current = false
      cancelled = false
      reset()
      if (valid && next !== position) turn(next)
    }

    reset()
    slider.addEventListener(
      'pointerdown',
      () => {
        clearTimeout(timer)
        cancelled = false
        dragging.current = true
      },
      options,
    )
    slider.addEventListener(
      'pointercancel',
      () => {
        dragging.current = false
        cancelled = true
        reset()
      },
      options,
    )
    window.addEventListener(
      'pointerup',
      () => {
        if (!dragging.current) return
        dragging.current = false
        // Touch WebKit sometimes sends input without change. Let native change
        // cancel this fallback when it arrives in the same event sequence.
        timer = window.setTimeout(commit, 0)
      },
      options,
    )
    slider.addEventListener(
      'keydown',
      (e) => {
        // Let native range keys work without triggering the book's arrow shortcuts.
        e.stopPropagation()
        cancelled = false
        if (e.key === 'Escape') reset()
      },
      options,
    )
    slider.addEventListener(
      'input',
      () => {
        clearTimeout(timer)
        if (cancelled) reset()
        else setPreview(slider.valueAsNumber)
      },
      options,
    )
    // Native change fires on release. React's onChange would turn a page on every move.
    slider.addEventListener('change', commit, options)
    slider.addEventListener(
      'wheel',
      (event) => {
        if (slider.disabled || dragging.current || event.ctrlKey || event.metaKey || event.altKey)
          return
        const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        const delta = horizontal ? event.deltaX : event.shiftKey ? event.deltaY : 0
        if (!delta) return
        event.preventDefault()
        cancelled = false
        // Keep fractional trackpad movement and normalize line/page wheel units.
        const step = event.deltaMode === 1 ? 1 : event.deltaMode === 2 ? 10 : 1 / 36
        wheelPage = Math.max(1, Math.min(list.length, wheelPage + delta * step))
        slider.value = String(Math.round(wheelPage))
        setPreview(slider.valueAsNumber)
        clearTimeout(timer)
        timer = window.setTimeout(commit, 180)
      },
      { ...options, passive: false },
    )
    return () => {
      events.abort()
      clearTimeout(timer)
    }
  }, [ids, list.length, position, route])

  return (
    <div className="position" role="group" aria-label={`Position ${page} of ${list.length}`}>
      <input
        ref={input}
        className="ruler"
        type="range"
        min="1"
        max={list.length}
        step="1"
        defaultValue={position + 1}
        disabled={list.length === 1}
        aria-label="Page position"
        aria-valuetext={`${page} of ${list.length}, combination ${number(list[page - 1].id)}`}
        title="Drag or scroll horizontally to turn pages"
      />
      <span className="page-count" aria-hidden="true">
        {page} <span>/</span> {list.length}
      </span>
      {preview !== undefined && (
        <span className="ruler-preview" aria-hidden="true">
          {number(list[page - 1].id)}
          <span className="ruler-inks">
            {list[page - 1].colors.map((color) => (
              <span key={color.id} style={{ background: color.hex }} />
            ))}
          </span>
        </span>
      )}
    </div>
  )
}
