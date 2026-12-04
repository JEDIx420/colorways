const paths = {
  system: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z M12 3v18a9 9 0 0 0 0-18Z',
  coffee: 'M3 8h14v4a7 7 0 0 1-14 0V8ZM17 9h2a3 3 0 0 1 0 6h-3M2 21h17M7 5c2-2-2-2 0-4m5 4c2-2-2-2 0-4',
  down: 'M5 9l7 7 7-7',
  bands: 'M3 4h18v16H3z M9 4v16M15 4v16',
  about: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.6',
  surprise: 'M12 2v20 M2 12h20 M5 5l14 14 M5 19 19 5 M8 3l8 18 M3 8l18 8 M8 21 16 3 M3 16 21 8',
  remix: 'M4 10a8 8 0 0 1 14-3l2 2 M20 4v5h-5 M20 14a8 8 0 0 1-14 3l-2-2 M4 20v-5h5',
  index: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  today: 'M2 18h20 M6.5 15a5.5 5.5 0 0 1 11 0 M12 3v3 M3 7l2.4 2.4 M21 7l-2.4 2.4 M1 13h2 M23 13h-2',
  save: 'M5.5 3h13v18L12 16.5 5.5 21z',
  check: 'm4 12 5 5L20 6',
  moon: 'M20.5 15.8A9.3 9.3 0 0 1 8.2 3.5a9.3 9.3 0 1 0 12.3 12.3Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 20l-1.5-1.5M20 4l-1.5 1.5M4 20l1.5-1.5',
  expand: 'M14 4h6v6m0-6-6.5 6.5M10 20H4v-6m0 6 6.5-6.5',
  close: 'M5 5l14 14M19 5 5 19',
  link: 'M8 16l8-8M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3',
  copy: 'M8 8h12v13H8z M4 16V3h11',
  download: 'M12 2v13M7 10l5 5 5-5M4 16v5h16v-5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7',
  out: 'M5 19 19 5M6 5h13v13',
}

export function Icon({ name, filled = false }: { name: keyof typeof paths; filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 34 18" className="arrow">
      <path fill="none" stroke="currentColor" strokeWidth="1.45" d="M1 9h31M24 1l8 8-8 8" />
    </svg>
  )
}
