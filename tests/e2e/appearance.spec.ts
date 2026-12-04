import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const appearance = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: /^Appearance, / })

const item = (page: Page, name: string) =>
  page.getByRole('menu').getByRole('menuitemradio', { name, exact: true })

async function choose(page: Page, name: string) {
  await appearance(page).click()
  await item(page, name).click()
  await expect(appearance(page)).toHaveAccessibleName('Appearance, ' + name)
}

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
  await expect(appearance(page)).toHaveAccessibleName('Appearance, System')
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

  await choose(page, 'Light')
  await expect.poll(() => surfaces(page)).toEqual(light)
  await choose(page, 'Dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => surfaces(page)).toEqual(dark)
  await page.reload()
  await expect(appearance(page)).toHaveAccessibleName('Appearance, Dark')
  expect(await surfaces(page)).toEqual(dark)
  expect(await inks(page)).toEqual(original)
  await choose(page, 'System')
  await expect.poll(() => surfaces(page)).toEqual(light)
})

test('the appearance menu separates keyboard navigation from choosing an option', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const trigger = appearance(page)
  const menu = page.getByRole('menu')
  await trigger.press('Enter')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(item(page, 'System')).toBeFocused()
  for (const [key, name] of [
    ['ArrowUp', 'Dark'],
    ['ArrowDown', 'System'],
    ['ArrowDown', 'Light'],
    ['End', 'Dark'],
    ['Home', 'System'],
    ['l', 'Light'],
    ['s', 'System'],
    ['d', 'Dark'],
  ]) {
    await page.keyboard.press(key)
    await expect(item(page, name)).toBeFocused()
  }
  await expect(item(page, 'System')).toHaveAttribute('aria-checked', 'true')
  await expect(item(page, 'Dark')).toHaveAttribute('aria-checked', 'false')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAccessibleName('Appearance, System')

  await page.keyboard.press('Enter')
  await expect(item(page, 'System')).toBeFocused()
  await page.keyboard.press('End')
  await expect(item(page, 'Dark')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAccessibleName('Appearance, Dark')
  await trigger.click()
  await expect(item(page, 'Dark')).toBeFocused()
  await expect(item(page, 'Dark')).toHaveAttribute('aria-checked', 'true')
  await page.locator('h1').click()
  await expect(menu).toBeHidden()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test.describe('phone appearance control', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('the logo, coffee link and appearance menu remain usable at 320px', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto('./')
    const trigger = appearance(page)
    await expect(trigger).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const target of [
      page.getByRole('button', { name: 'colorways. Replay opening' }),
      page.getByRole('link', { name: 'Buy me a coffee' }),
      trigger,
    ]) {
      await expect(target).toBeInViewport({ ratio: 1 })
      const box = (await target.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      await target.tap({ trial: true })
    }
    await trigger.tap()
    await expect(page.getByRole('menu')).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await item(page, 'Dark').tap()
    await expect(trigger).toHaveAccessibleName('Appearance, Dark')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})

test('dark paper and the colour specimen pass the accessibility checks', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('?palette=344')
  await choose(page, 'Dark')
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations).toEqual([])
  }
  await appearance(page).click()
  await expect(page.getByRole('menu')).toBeVisible()
  await audit()
  await page.keyboard.press('Escape')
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
  await choose(other, 'Dark')
  await expect(appearance(page)).toHaveAccessibleName('Appearance, Dark')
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
