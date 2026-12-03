import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Route } from './lib/state'
import { Icon } from './Icon'

// Match the open plate to its origin. Unsupported browsers get the same dialog.
function unfold(dialog: HTMLDialogElement, origin: HTMLElement) {
  const from = origin.querySelector('.art, .patch')
  const to = dialog.querySelector('.specimen-art')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (!from || !to?.animate || motion.matches || document.hidden) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  if (!b.width || !b.height || a.top > innerHeight || a.bottom < 0) return
  const animation = to.animate(
    [
      {
        transformOrigin: '0 0',
        transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width},${a.height / b.height})`,
      },
      { transformOrigin: '0 0', transform: 'none' },
    ],
    {
      duration: Number(getComputedStyle(dialog).getPropertyValue('--unfold-ms')) || 360,
      easing: 'cubic-bezier(.2,.65,.2,1)',
    },
  )
  const cancel = () => animation.cancel()
  motion.addEventListener('change', cancel)
  return () => {
    cancel()
    motion.removeEventListener('change', cancel)
  }
}

export function Modal({
  view,
  title,
  close,
  message,
  children,
}: {
  view: Route['view']
  title: ReactNode
  close: () => void
  message: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const last = useRef({ view, title, children })

  // Keep the last sheet painted during CSS's discrete top-layer exit.
  useLayoutEffect(() => {
    if (view) last.current = { view, title, children }
  })
  useLayoutEffect(() => {
    const dialog = ref.current!
    if (!view) {
      if (!dialog.open) return
      dialog.close()
      const target = opener.current
      if (target?.isConnected) target.focus({ preventScroll: true })
      else document.querySelector<HTMLButtonElement>('.ribbon')?.focus()
      opener.current = null
      return
    }
    if (!dialog.open) {
      const focused = document.activeElement
      opener.current = focused instanceof HTMLElement && focused !== document.body ? focused : null
      dialog.showModal()
    }
    dialog.scrollTop = 0
    dialog.querySelector<HTMLButtonElement>('.close')!.focus({ preventScroll: true })
    if (view === 'detail' && opener.current) return unfold(dialog, opener.current)
  }, [view])

  const shown = view ? { view, title, children } : last.current
  return (
    <dialog
      ref={ref}
      inert={!view}
      className={'sheet ' + shown.view}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target !== ref.current) return
        const { left, top, right, bottom } = ref.current.getBoundingClientRect()
        if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) close()
      }}
    >
      <div className="sheet-head">
        <h2 id="sheet-title">{shown.title}</h2>
        <button className="close" aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {shown.children}
      <div role="status" className="sr">
        {view && message}
      </div>
    </dialog>
  )
}
