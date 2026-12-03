import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const appearance = (page: Page) =>
  page.getByRole('banner').getByRole('combobox', { name: 'Appearance', exact: true })

// Compare the rendered surfaces, independent of preference names or token values.
function surfaces(page: Page) {
  return page.locator('.wrap').evaluate((paper) => ({
    desk: getComputedStyle(paper.closest('.desk')!).backgroundColor,
    paper: getComputedStyle(paper).backgroundColor,
    text: getComputedStyle(paper.querySelector('h1')!).color,
  }))
}

function inks(page: Page) {
  return page.locator('.book').evaluate((book) => ({
    swatches: Array.from(
      book.querySelectorAll('.swatch .patch'),
      (el) => getComputedStyle(el).backgroundColor,
    ),
    artwork: Array.from(book.querySelectorAll('svg.art [fill]'), (el) => getComputedStyle(el).fill),
  }))
}

test('System follows the device, overrides survive reload and inks stay exact', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('?palette=344&art=18')
  const select = appearance(page)
  const selected = select.locator('option:checked')
  await expect(selected).toHaveText('System')
  const light = await surfaces(page)
  const original = await inks(page)
  expect(original.swatches).toEqual([
    'rgb(253, 197, 126)',
    'rgb(28, 66, 134)',
    'rgb(163, 106, 165)',
    'rgb(17, 19, 20)',
  ])
  expect(new Set(original.artwork)).toEqual(new Set(original.swatches))

  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => surfaces(page)).not.toEqual(light)
  const dark = await surfaces(page)
  expect(dark.desk).not.toBe(light.desk)
  expect(dark.paper).not.toBe(light.paper)
  expect(dark.text).not.toBe(light.text)
  expect(await inks(page)).toEqual(original)

  await select.selectOption({ label: 'Light' })
  await expect.poll(() => surfaces(page)).toEqual(light)
  await select.selectOption({ label: 'Dark' })
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => surfaces(page)).toEqual(dark)
  await page.reload()
  await expect(selected).toHaveText('Dark')
  expect(await surfaces(page)).toEqual(dark)
  expect(await inks(page)).toEqual(original)
  await select.selectOption({ label: 'System' })
  await expect.poll(() => surfaces(page)).toEqual(light)
})

test.describe('phone appearance control', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('the native selector stays reachable at narrow widths', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto('./')
    const select = appearance(page)
    await expect(select).toBeInViewport({ ratio: 1 })
    // Check the touch target without opening an OS-specific menu.
    await select.tap({ trial: true })
    await select.selectOption({ label: 'Dark' })
    await expect(select.locator('option:checked')).toHaveText('Dark')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test('dark paper and the colour specimen pass the accessibility checks', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('?palette=344')
  await appearance(page).selectOption({ label: 'Dark' })
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations).toEqual([])
  }
  await audit()
  await page.getByRole('button', { name: /^Inspect Black/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveCSS('background-color', (await surfaces(page)).paper)
  await expect(dialog.locator('.specimen-art.patch')).toHaveCSS('background-color', 'rgb(17, 19, 20)')
  await audit()
})

test('appearance stays in sync across tabs and applies before React loads', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('?palette=179&art=18')
  await page.getByRole('button', { name: 'Bookmark combination 179' }).click()
  const other = await context.newPage()
  await other.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await other.goto('?palette=344')
  await appearance(other).selectOption({ label: 'Dark' })
  await expect(appearance(page).locator('option:checked')).toHaveText('Dark')
  await expect(page.getByRole('button', { name: 'Bookmark combination 179' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await other.close()
  // A saved override should reach the viewport even before the bundle arrives.
  await page.route('**/assets/*.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  )
  await page.reload()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('.book')).toHaveCount(0)
})
