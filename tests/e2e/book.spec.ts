import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Page } from '@playwright/test'
import { featuredVariation, forms } from '../../src/art/catalog'

const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await use(page)
    expect(errors).toEqual([])
  },
})

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true })

const palette = (page: Page, id: number) =>
  expect(page).toHaveURL(
    (url) => url.pathname === '/colorways/' && Number(url.searchParams.get('palette')) === id,
  )

test('keyboard inspection returns focus and rapid turns survive back and forward', async ({
  page,
  browserName,
}) => {
  await page.goto('./')
  await button(page, 'Skip opening').press('Enter')
  await expect(page.locator('.opening')).toHaveCount(0)
  const art = button(page, /^Look closer/i)
  const close = button(page, 'Close')
  await expect(button(page, /^Inspect Hermosa Pink/i)).toBeVisible()
  await art.focus()
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key)
    await expect(close).toBeFocused()
    // WebKit on macOS uses Option+Tab to include buttons with default keyboard settings.
    let tab = 'Tab'
    await page.keyboard.press(tab)
    if (
      browserName === 'webkit' &&
      process.platform === 'darwin' &&
      (await page.evaluate(() => document.activeElement === document.body))
    ) {
      await close.focus()
      tab = 'Alt+Tab'
      await page.keyboard.press(tab)
    }
    await expect(button(page, 'Composition')).toBeFocused()
    await page.keyboard.press('Shift+' + tab)
    await expect(close).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(art).toBeFocused()
  }

  const next = button(page, 'Next page')
  await next.focus()
  for (const key of ['Enter', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowLeft']) {
    await page.keyboard.press(key)
  }
  await palette(page, 177)
  await expect(next).toBeFocused()
  await page.goBack()
  await palette(page, 178)
  await page.goForward()
  await palette(page, 177)
  await expect(button(page, /^Inspect Pale Burnt Lake/i)).toBeVisible()
})

test('direct detail links reload and close locally, even with an invalid colour', async ({ page }) => {
  await page.goto('?palette=176&view=detail&color=1')
  await page.reload()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(/#f9c1ce/i)
  await expect(dialog).toContainText(/249,?\s+193,?\s+206/)
  await button(page, 'Close').click()
  await palette(page, 176)
  await expect(dialog).toBeHidden()

  await page.goto('?palette=348&view=detail&color=1&unknown=true')
  await expect(dialog).toBeVisible()
  await expect(dialog).not.toContainText('Hermosa Pink')
  await page.keyboard.press('Escape')
  await button(page, 'Next page').click()
  await palette(page, 1)
  await button(page, 'Previous page').click()
  await palette(page, 348)
})

test('index combines filters, keeps the selected collection and restores bookmarks', async ({
  page,
}) => {
  await page.goto('./')
  const bookmark = button(page, 'Bookmark combination 176')
  await bookmark.click()
  await page.reload()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true')

  const index = button(page, 'Index')
  const search = page.getByLabel('Search palettes')
  const results = button(page, /^Open combination /)
  await index.click()
  await search.fill('Hermosa')
  await search.press('ArrowRight')
  await expect(results).toHaveCount(3)
  await button(page, 'Two colours').click()
  await expect(results).toHaveCount(0)
  await button(page, 'Reset filters').click()
  await search.fill('#F9C1CE')
  await button(page, 'Three colours').click()
  await expect(results).toHaveCount(2)
  await button(page, 'Swatches').click()
  await expect(results.locator('.bands')).toHaveCount(2)
  await button(page, 'Art').click()
  await expect(results.locator('svg.art')).toHaveCount(2)
  await button(page, /^Open combination 227/).click()
  await palette(page, 227)
  expect(Number(new URL(page.url()).searchParams.get('art'))).toBe(featuredVariation(227))
  await button(page, 'Next page').click()
  await palette(page, 176)
  await index.click()
  await expect(search).toHaveValue('#F9C1CE')
  await button(page, 'Saved only').click()
  await expect(results).toHaveCount(1)
  await results.click()
  await expect(button(page, 'Next page')).toBeDisabled()
  await expect(button(page, 'Previous page')).toBeDisabled()
})

test('Surprise me leaves a single-result collection and records each discovery', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('?view=index')
  await page.getByLabel('Search palettes').fill('176')
  await button(page, /^Open combination 176/).click()
  await expect(button(page, 'Next page')).toBeDisabled()

  const surprise = button(page, 'Surprise me')
  const discoveries = [176]
  for (const key of ['Enter', 'Space']) {
    await surprise.press(key)
    await expect(page).toHaveURL((url) => {
      const id = Number(url.searchParams.get('palette'))
      return Number.isInteger(id) && id >= 1 && id <= 348 && id !== discoveries.at(-1)
    })
    const id = Number(new URL(page.url()).searchParams.get('palette'))
    discoveries.push(id)
    await expect(page.getByRole('group', { name: `Position ${id} of 348` })).toBeVisible()
    await expect(surprise).toBeFocused()
  }
  await page.goBack()
  await palette(page, discoveries[1])
  await page.goBack()
  await palette(page, 176)
  await expect(button(page, 'Next page')).toBeDisabled()
  await page.goForward()
  await palette(page, discoveries[1])
  await expect(button(page, 'Next page')).toBeEnabled()
})

test('Remix redraws the composition and preserves its source swatches', async ({ page }) => {
  await page.goto('?palette=344')
  const art = button(page, /^Look closer/i).locator('svg.art')
  const swatches = button(page, /^Inspect /)
  const before = await art.innerHTML()
  const labels = await swatches.allTextContents()
  await button(page, 'Remix').click()
  await expect.poll(() => art.innerHTML()).not.toBe(before)
  await palette(page, 344)
  await expect(swatches).toHaveText(labels)
  const ink = await art
    .locator('[fill]')
    .evaluateAll((shapes) => shapes.map((shape) => shape.getAttribute('fill')?.toLowerCase()))
  expect(new Set(ink)).toEqual(new Set(['#fdc57e', '#1c4286', '#a36aa5', '#111314']))
})

test('the motion gallery selects a study by keyboard and preserves it on reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('?palette=344')
  const motions = button(page, /^Motions/)
  const gallery = page.getByRole('dialog', { name: 'Motion studies' })
  const art = button(page, /^Look closer/i).locator('svg.art')
  const original = await art.innerHTML()
  const swatches = await button(page, /^Inspect /).allTextContents()

  await motions.press('Enter')
  await expect(gallery.locator('.motion-grid .preview')).toHaveCount(24)
  // This legacy link opened Tide before the expanded catalogue.
  await expect(button(page, 'Tide')).toHaveAttribute('aria-current', 'true')
  await button(page, forms[23]).press('Space')
  await expect(gallery).toBeHidden()
  await expect(motions).toBeFocused()
  await expect(page).toHaveURL((url) => url.searchParams.get('art') === '23')
  await palette(page, 344)
  await expect(button(page, /^Inspect /)).toHaveText(swatches)
  await expect.poll(() => art.innerHTML()).not.toBe(original)

  await page.reload()
  await motions.press('Enter')
  await expect(button(page, forms[23])).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  await expect(motions).toBeFocused()
})

test('the opening page fits common laptop, desktop, and phone viewports', async ({ page }) => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 720],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    await expect(button(page, /^Inspect Hermosa Pink/i)).toBeVisible()
    await checkReflow(page)
    const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight)
    expect(scrollHeight, `${width} × ${height}`).toBeLessThanOrEqual(height)
    await expect(button(page, 'Next page')).toBeInViewport({ ratio: 1 })
  }
})

test('copy failure leaves readable values and downloads contain the original quartet', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Permission denied')) },
    })
  })
  await page.goto('?palette=344')
  await button(page, /^Inspect Black/i).click()
  await button(page, 'Copy HEX').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(/manually|couldn.t copy|select and copy|clipboard/i)
  await expect(dialog.getByLabel('HEX', { exact: true })).toHaveValue('#111314')
  await button(page, 'Copy link').click()
  await expect(dialog.getByRole('link')).toHaveAttribute('href', /\/colorways\/\?palette=344$/)
  for (const type of ['JSON', 'SVG']) {
    const pending = page.waitForEvent('download')
    await button(page, 'Download ' + type).click()
    const download = await pending
    const contents = await readFile(await download.path(), 'utf8')
    expect(download.suggestedFilename()).toMatch(new RegExp('\\.' + type + '$', 'i'))
    for (const value of ['344', 'Wada', 'Cinnamon Buff', '#fdc57e', '#1c4286', '#a36aa5', '#111314']) {
      expect(contents.toLowerCase()).toContain(value.toLowerCase())
    }
    if (type === 'JSON') expect(JSON.parse(contents)).toBeTruthy()
    else {
      const valid = await page.evaluate((xml) => {
        const doc = new DOMParser().parseFromString(xml, 'image/svg+xml')
        return doc.documentElement.localName === 'svg' && !doc.querySelector('parsererror')
      }, contents)
      expect(valid).toBe(true)
    }
  }
})

test('navigation tolerates denied storage, missing transitions and motion changes', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', { value: undefined })
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError')
      },
    })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await button(page, 'Bookmark combination 176').click()
  await expect(page.locator('body')).toContainText(
    /unavailable|couldn.t save|this session|reload|temporar/i,
  )
  await button(page, 'Next page').click()
  await palette(page, 177)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await button(page, /^Look closer/i).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('Escape')
  await button(page, 'Previous page').click()
  await palette(page, 176)
})

async function checkReflow(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const overflow = await page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll('dialog[open], button')]
      .filter((element) => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1)
      .map((element) => element.outerHTML.slice(0, 120)),
  )
  expect(overflow).toEqual([])
}

test.describe('touch and reflow', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('first tap opens a quartet on a narrow page and a rotated sheet', async ({
    page,
    browserName,
  }) => {
    await page.goto('?palette=348')
    const art = button(page, /^Look closer/i)
    await expect(art).toBeVisible()
    await checkReflow(page)
    await art.tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await checkReflow(page)
    await page.setViewportSize({ width: 844, height: 390 })
    await checkReflow(page)
    await button(page, 'Close').tap()
    await page.setViewportSize({ width: 390, height: 844 })
    await button(page, /^Inspect Cotinga Purple/i).tap()
    await expect(page.getByRole('dialog')).toContainText(/#501345/i)
    await button(page, 'Close').tap()
    await page.addStyleTag({ content: 'html {font-size: 200% !important}' })
    await checkReflow(page)
    await button(page, /^Motions/).tap()
    await checkReflow(page)
    await button(page, 'Close').tap()
    await button(page, 'Index').tap()
    await checkReflow(page)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await page.setViewportSize({ width: 320, height: 568 })
    const next = button(page, 'Next page')
    // Safari on macOS can require Option+Tab to include all controls.
    const slider = page.getByRole('slider', { name: 'Page position' })
    for (const [from, to] of [
      [button(page, 'Previous page'), slider],
      [slider, next],
    ]) {
      await from.focus()
      await page.keyboard.press('Tab')
      if (
        browserName === 'webkit' &&
        process.platform === 'darwin' &&
        !(await to.evaluate((el) => el === document.activeElement))
      ) {
        await from.focus()
        await page.keyboard.press('Alt+Tab')
      }
      await expect(to).toBeFocused()
    }
    await expect(next).toBeFocused()
    await page.keyboard.press('Enter')
    await palette(page, 1)
    await expect(next).toBeInViewport()
  })
})

test('axe checks the spread and each modal surface', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } })
  })
  await page.goto('./')
  await button(page, 'Bookmark combination 176').click()
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations).toEqual([])
  }
  await audit()
  await button(page, /^Inspect Hermosa Pink/i).click()
  await button(page, 'Copy RGB').click()
  await expect(page.getByRole('dialog')).toContainText('Copied RGB')
  await audit()
  await button(page, /3 combinations with this colour/i).click()
  await expect(button(page, /^Open combination /)).toHaveCount(3)
  await audit()
  await page.keyboard.press('Escape')
  await button(page, /^Motions/).click()
  await expect(page.getByRole('dialog', { name: 'Motion studies' })).toBeVisible()
  await audit()
  await page.keyboard.press('Escape')
  await button(page, 'About').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await audit()
})

test('every study moves, settles and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('?palette=179')
  await button(page, 'Skip opening').click()
  const svg = page.locator('.plate svg.art')
  const seen = new Set<number>()
  for (let step = 0; step < forms.length; step++) {
    const variation = Number(new URL(page.url()).searchParams.get('art'))
    seen.add(variation)
    const moved = await svg.evaluate((el) => {
      const animation = el.getAnimations().find((a) => a instanceof CSSAnimation)
      if (!animation) return false
      const pose = () =>
        Array.from(el.querySelectorAll('.contour'), (g) => getComputedStyle(g).transform).join('|')
      animation.currentTime = 80
      const start = pose()
      animation.finish()
      return pose() !== start
    })
    expect(moved, 'art=' + variation).toBe(true)
    await button(page, 'Remix').press('Enter')
    await expect(page).toHaveURL((url) => Number(url.searchParams.get('art')) !== variation)
  }
  expect(seen.size).toBe(forms.length)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(svg).toHaveCSS('animation-name', 'none')
  await button(page, 'Remix').press('Enter')
  await expect(svg.locator('.contour').first()).toHaveCSS('transform', 'none')
})
