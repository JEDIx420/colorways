import { test, expect, type Page } from '@playwright/test'

const ruler = (page: Page) => page.getByRole('slider', { name: 'Page position' })
const spread = (page: Page, id: number) =>
  expect(page).toHaveURL((url) => Number(url.searchParams.get('palette')) === id)

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('horizontal scroll previews once per burst and yields to vertical scroll and zoom', async ({
  page,
}) => {
  await page.goto('?palette=176')
  const slider = ruler(page)
  const preview = await slider.evaluate((el: HTMLInputElement) => {
    const wheel = (data: WheelEventInit) =>
      el.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, ...data }))
    const scroll = wheel({ deltaY: 140, deltaX: 8 })
    const zoom = wheel({ deltaX: 120, ctrlKey: true })
    const before = el.valueAsNumber
    wheel({ deltaX: 2, deltaMode: 1 })
    wheel({ deltaX: 2, deltaMode: 1 })
    return { scroll, zoom, before, value: el.valueAsNumber, url: location.search }
  })
  expect(preview).toEqual({ scroll: true, zoom: true, before: 176, value: 180, url: '?palette=176' })
  await spread(page, 180)
  await page.goBack()
  await spread(page, 176)
  await expect(slider).toHaveValue('176')
  await slider.dispatchEvent('wheel', { shiftKey: true, deltaY: -20000 })
  await spread(page, 1)
})

test('dragging previews the count and commits the destination on release', async ({ page }) => {
  await page.goto('?palette=1')
  const slider = ruler(page)
  await slider.scrollIntoViewIfNeeded()
  const box = (await slider.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + 2, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 1, y, { steps: 6 })
  await expect(page.getByRole('group', { name: 'Position 348 of 348' })).toBeVisible()
  await expect(page.locator('.ruler-preview')).toHaveText('348')
  await expect(page.locator('.ruler-inks span')).toHaveCount(4)
  // Simulate a preference change delivered from another tab mid-gesture.
  await page.evaluate(() => {
    const key = 'colorways.preferences.v1'
    localStorage.setItem(key, JSON.stringify({ saved: [], appearance: 'night' }))
    window.dispatchEvent(new StorageEvent('storage', { key }))
  })
  await expect(page.getByRole('button', { name: 'Appearance, Dark' })).toBeVisible()
  await expect(page.locator('.ruler-preview')).toHaveText('348')
  await spread(page, 1)
  await page.mouse.up()
  await spread(page, 348)
  await expect(page.locator('.ruler-preview')).toBeHidden()
  await page.goBack()
  await spread(page, 1)
})

test('range keys follow filtered positions and clamp without double turns', async ({ page }) => {
  await page.goto('?view=index')
  await page.getByLabel('Search palettes').fill('Hermosa')
  await page.getByRole('button', { name: /^Open combination 176/ }).click()
  const slider = ruler(page)
  await slider.press('ArrowRight')
  await spread(page, 227)
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute('aria-valuetext', '2 of 3, combination 227')
  await slider.press('End')
  await slider.press('ArrowRight')
  await spread(page, 273)
  await slider.press('Home')
  await spread(page, 176)
  await page.getByRole('button', { name: 'Index', exact: true }).click()
  await page.getByLabel('Search palettes').fill('344')
  await page.getByRole('button', { name: /^Open combination 344/ }).click()
  await expect(slider).toBeDisabled()
  await expect(slider).toHaveAttribute('aria-valuetext', '1 of 1, combination 344')
})

test.describe('narrow phone', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('the compact ruler accepts one tap to jump', async ({ page }) => {
    await page.goto('?palette=176')
    const slider = ruler(page)
    await slider.scrollIntoViewIfNeeded()
    const box = (await slider.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    await slider.tap({ position: { x: 1, y: 14 } })
    await spread(page, 1)
  })
})
