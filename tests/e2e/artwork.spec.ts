import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { aliases } from '../../src/data/editorial'
import type source from '../../references/data/sanzo-wada-palettes.json'

test('each displayed swatch and rasterized composition matches the source members', async ({ page }) => {
  const { palettes }: typeof source = JSON.parse(
    await readFile('references/data/sanzo-wada-palettes.json', 'utf8'),
  )
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  // Keep each burst below browser limits on frequent pushState calls.
  for (const size of [2, 3, 4]) {
    const batch = palettes.filter((p) => p.color_ids.length === size)
    await page.goto('?palette=' + batch[0].id)
    await page.locator('.book').waitFor()
    const issues = await page.evaluate(
      async ({ batch, aliases }) => {
        const canvas = document.createElement('canvas')
        canvas.width = 124
        canvas.height = 72
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!
        const errors: string[] = []
        for (const p of batch) {
          const book = document.querySelector('.book')!
          const patches = book.querySelectorAll('.swatch')
          if (+book.querySelector('.serial')!.textContent! !== p.id || patches.length !== p.hex.length) {
            errors.push('Unexpected spread at ' + p.id)
            break
          }
          const art = book.querySelector('svg.art')!
          for (const shape of art.querySelectorAll('[fill]')) {
            if (!p.hex.includes(shape.getAttribute('fill')!.toLowerCase())) {
              errors.push(p.id + ': unexpected artwork fill')
            }
          }
          const image = new Image()
          image.src =
            'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(art))
          await image.decode()
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
          const inks = new Set<number>()
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] === 255) inks.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2])
          }
          p.hex.forEach((hex, i) => {
            const value = parseInt(hex.slice(1), 16)
            const rgb = `rgb(${value >> 16}, ${(value >> 8) & 255}, ${value & 255})`
            const expected = aliases[p.color_ids[i]] ?? p.names[i]
            const patch = patches[i]
            if (
              patch.querySelector('.patch + span')?.textContent !== expected ||
              patch.querySelector('code')?.textContent?.toLowerCase() !== hex ||
              getComputedStyle(patch.querySelector('.patch')!).backgroundColor !== rgb
            ) {
              errors.push(p.id + ': wrong swatch for ' + expected)
            }
            if (!inks.has(value)) errors.push(p.id + ': missing ' + hex + ' in artwork')
          })
          document.querySelector<HTMLButtonElement>('.next')!.click()
          await Promise.resolve()
        }
        return errors
      },
      { batch, aliases },
    )
    expect(issues).toEqual([])
  }
})
