import { metadata, number, type Palette } from '../data'

const book = 'Sanzo Wada · A Dictionary of Color Combinations, Volume 1'
const dataCredit = 'Digital colours by Dain M. Blodorn Kim and Matt DesLauriers'

export function json(p: Palette): string {
  return JSON.stringify(
    {
      id: p.id,
      colors: p.colors,
      book,
      source: metadata.source,
      credits: metadata.credits,
      license: metadata.license,
      license_text: metadata.license_text,
    },
    null,
    2,
  )
}

export function css(p: Palette): string {
  const id = number(p.id)
  const props = p.colors.map((c, i) => `  --wada-${id}-${i + 1}: ${c.hex}; /* ${c.name} */`)
  return `/* ${book} · No. ${id} */
:root {
${props.join('\n')}
}

/* ${dataCredit}
${metadata.source}
${metadata.license_text}
*/`
}

function xml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Equal-area blocks on a new Colorways sheet. Their proportions don't describe
// a printed plate. The sheet uses only SVG text and geometry, with no web fonts.
export function svg(p: Palette): string {
  const title = `Combination ${number(p.id)}`
  const step = 1224 / p.colors.length
  const blocks = p.colors
    .map(
      (color, i) => `
  <g transform="translate(${60 + step * i} 142)">
    <rect width="${step - 24}" height="418" fill="${color.hex}"/>
    <text y="462" font-family="Georgia, serif" font-size="22">${xml(color.name)}</text>
    <text y="497" font-family="monospace" font-size="18">${color.hex}</text>
    <text y="527" font-family="monospace" font-size="18">rgb(${color.rgb.join(', ')})</text>
  </g>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="806" viewBox="0 0 1320 806" fill="#172e3b" font-family="sans-serif">
  <title>Colorways · ${title}</title>
  <desc>${xml(p.colors.map((c) => `${c.name} (${c.hex})`).join(', '))}</desc>
  <metadata>${xml(metadata.source)}
${xml(metadata.license_text)}</metadata>
  <rect width="1320" height="806" fill="#f9f6ee"/>
  <text x="60" y="91" font-size="50" font-family="Georgia, serif">colorways.</text>
  <text x="1260" y="91" font-size="35" text-anchor="end" font-family="Georgia, serif" font-style="italic">${title}</text>
${blocks}
  <path d="M60,710 H1260" stroke="#172e3b"/>
  <text x="60" y="754" font-size="17">${book}</text>
  <text x="1260" y="754" font-size="17" text-anchor="end">${dataCredit}</text>
</svg>`
}
