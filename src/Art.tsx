import type { Palette } from './data'

const plates: Record<number, number> = {
  6: 1,
  55: 4,
  99: 5,
  176: 0,
  177: 4,
  178: 1,
  179: 5,
  227: 3,
  344: 2,
  348: 4,
}

// One visible point per ink, in source order, for the swatch focus marker.
const points = [
  [
    [205, 132],
    [60, 70],
    [330, 286],
    [86, 316],
  ],
  [
    [430, 140],
    [170, 110],
    [280, 310],
    [170, 256],
  ],
  [
    [136, 305],
    [200, 50],
    [358, 190],
    [506, 210],
  ],
  [
    [418, 120],
    [142, 72],
    [420, 237],
    [120, 326],
  ],
  [
    [130, 104],
    [312, 300],
    [260, 120],
    [495, 255],
  ],
  [
    [120, 103],
    [76, 285],
    [298, 290],
    [474, 264],
  ],
]

export function Art({ palette, highlight = -1 }: { palette: Palette; highlight?: number }) {
  const template = plates[palette.id] ?? palette.id % 6
  const [a, b, third, fourth] = palette.colors.map((c) => c.hex)
  const c = third ?? a
  const d = fourth ?? b
  const spot = points[template][highlight]
  let drawing
  switch (template) {
    case 0:
      drawing = (
        <>
          <circle className="rise" cx="221" cy="210" r="164" fill={a} />
          <path d="M0 213h620v147H0z" fill={c} />
          <g className="drift">
            <path d="M390 360V147a85 85 0 0 1 170 0v213" fill={c} />
            <path d="M421 360V192a54 54 0 0 1 108 0v168" fill={b} />
          </g>
          <path className="slide" d="M32 257h112v103H32z" fill={fourth ?? (third ? a : b)} />
        </>
      )
      break
    case 1:
      drawing = (
        <>
          <circle className="rise" cx="434" cy="148" r="119" fill={a} />
          <path d="M0 216h620v144H0z" fill={third ?? b} />
          <path
            className="slide"
            d="M94 246h405v17H94zM309 286h143v6H309zM372 319h59v3h-59z"
            fill={fourth ?? a}
          />
        </>
      )
      break
    case 2:
      drawing = (
        <>
          <path className="drift" d="M239 360V154a114 114 0 0 1 228 0v206" fill={c} />
          <path d="M66 360V100h59v63h59v63h59v63h59v71" fill={a} />
          <path className="slide" d="M408 360V187h73V118h73v242" fill={d} />
          <circle className="rise" cx="351" cy="136" r="34" fill={d} />
        </>
      )
      break
    case 3:
      drawing = (
        <>
          <circle className="rise" cx="415" cy="156" r="122" fill={a} />
          <path d="M0 201h620v159H0z" fill={third ?? b} />
          <path d="M0 269h620v91H0z" fill={fourth ?? a} />
          <path className="drift" d="M151 132h84v228h-84z" fill={third ? a : b} />
          <path className="slide" d="M279 269h272a136 75 0 0 1-272 0" fill={b} />
        </>
      )
      break
    case 4:
      drawing = (
        <>
          <circle className="rise" cx="127" cy="108" r="78" fill={a} />
          <path d="M49 195h156v156A156 156 0 0 1 49 195" fill={third ?? a} />
          <path className="slide" d="M226 0h156v50a156 156 0 0 1-156 156" fill={c} />
          <path
            className="drift"
            d="M409 210V166A156 156 0 0 1 565 10v44a156 156 0 0 1-156 156"
            fill={a}
          />
          <path d="M409 360A156 156 0 0 1 565 204v156" fill={fourth ?? c} />
        </>
      )
      break
    default:
      drawing = (
        <>
          <path className="slide" d="M-20 0h372L-20 315" fill={a} />
          <path d="M181 360V225L448 0v360" fill={c} />
          <path d="M448 0h172v360H448" fill={d} />
          <circle className="rise" cx="448" cy="141" r="87" fill={a} />
          <path className="rise" d="M448 54a87 87 0 1 0 0 174" fill={b} />
        </>
      )
  }
  return (
    <svg className="art" viewBox="0 0 620 360" aria-hidden="true">
      <path fill={b} d="M0 0h620v360H0z" />
      {drawing}
      {spot && (
        <g className="marker" transform={`translate(${spot.join(' ')})`}>
          <circle r="11" fill="none" stroke="black" strokeWidth="4" />
          <circle r="11" fill="none" stroke="white" strokeWidth="2" />
        </g>
      )}
    </svg>
  )
}
