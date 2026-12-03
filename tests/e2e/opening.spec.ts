import { expect, test, type Page } from '@playwright/test'

const replay = (page: Page) => page.getByRole('button', { name: 'colorways. Replay opening' })

// Check immediately after mounting, before an unintended opening could play to completion.
async function expectNoOpening(page: Page) {
  await page.locator('.opening, .book').first().waitFor({ state: 'attached' })
  expect(await page.locator('.opening').isVisible()).toBe(false)
}

test('a fresh home visit reveals the book automatically', async ({ page }) => {
  await page.goto('./')
  const opening = page.locator('.opening')
  await expect(opening).toBeVisible()
  await expect(opening).toBeHidden({ timeout: 6000 })
  await expect(page.getByRole('article', { name: 'Combination 176' })).toBeVisible()
})

test('the opening is remembered from the start and limited to its tab', async ({ page, context }) => {
  await page.goto('?palette=344')
  await expect(page.locator('.opening')).toBeVisible()
  // Interrupt before completion. The new document should already know it played.
  await page.reload()
  await expectNoOpening(page)
  await expect(page.getByRole('article', { name: 'Combination 344' })).toBeVisible()
  await page.goto('./')
  await expectNoOpening(page)
  await expect(page.getByRole('article', { name: 'Combination 176' })).toBeVisible()

  const other = await context.newPage()
  await other.goto('?palette=344')
  await expect(other.locator('.opening')).toBeVisible()
  await other.locator('.opening').click()
  await expect(other.locator('.opening')).toBeHidden({ timeout: 1000 })
  await expect(other.getByRole('article', { name: 'Combination 344' })).toBeVisible()
  await other.close()
})

test('a fresh specimen link waits for the opening and retains its selected colour', async ({ page }) => {
  await page.goto('?palette=344&view=detail&color=159')
  const opening = page.locator('.opening')
  const dialog = page.getByRole('dialog', { name: 'Combination 344' })
  await expect(opening).toBeVisible()
  expect(await dialog.isVisible()).toBe(false)
  await expect(opening).toBeHidden({ timeout: 6000 })
  await expect(dialog.getByRole('heading', { name: 'Black' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('article', { name: 'Combination 344' })).toBeVisible()
})

test('Escape skips the opening when session storage is blocked', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() {
        throw new DOMException('Storage blocked', 'SecurityError')
      },
    })
  })
  await page.goto('./')
  await expect(page.locator('.opening')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.opening')).toBeHidden({ timeout: 1000 })
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByRole('article', { name: 'Combination 177' })).toBeVisible()
  expect(errors).toEqual([])
})

test('reduced motion opens a deep link immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('?palette=6&view=motions')
  await expectNoOpening(page)
  await expect(page.getByRole('dialog', { name: 'Motion studies' })).toBeVisible({ timeout: 1000 })
})

test('keyboard replay restores the logo focus and keeps the selected palette, motion and history', async ({
  page,
}) => {
  await page.goto('?palette=344&art=22')
  const opening = page.locator('.opening')
  await expect(opening).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(opening).toBeHidden()
  const locationState = () =>
    page.evaluate(() => ({ url: location.href, length: history.length, state: history.state }))
  const before = await locationState()

  await replay(page).focus()
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key)
    await expect(page.getByRole('button', { name: 'Skip opening' })).toBeVisible()
    if (key === 'Enter') await page.keyboard.press('Escape')
    await expect(opening).toBeHidden({ timeout: key === 'Enter' ? 1000 : 6000 })
    await expect(replay(page)).toBeFocused()
    await expect(page.getByRole('article', { name: 'Combination 344' })).toBeVisible()
    await expect(page.locator('.motion-link')).toContainText('Portal')
    expect(await locationState()).toEqual(before)
  }
  await page.reload()
  await expectNoOpening(page)
})

test.describe('phone opening', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('one tap skips without activating the underlying artwork', async ({ page }) => {
    await page.goto('?palette=227')
    const opening = page.locator('.opening')
    await expect(opening).toBeVisible()
    await opening.tap()
    await expect(opening).toBeHidden({ timeout: 1000 })
    await expect(page.getByRole('article', { name: 'Combination 227' })).toBeVisible()
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  for (const mode of ['reduced motion', 'forced colours'] as const) {
    test(`manual replay with ${mode} holds the open fan until dismissed`, async ({ page }) => {
      await page.emulateMedia(
        mode === 'reduced motion' ? { reducedMotion: 'reduce' } : { forcedColors: 'active' },
      )
      await page.clock.install()
      await page.goto('?palette=227&art=19')
      await expectNoOpening(page)
      await replay(page).tap()
      const leave = page.getByRole('button', { name: 'Return to book' })
      await expect(leave).toBeVisible()
      await expect(page.locator('.opening-page')).toHaveCSS('animation-name', 'none')
      const fan = await page.locator('.opening-title svg g').first().boundingBox()
      expect(fan!.height).toBeGreaterThan(fan!.width / 2)
      await page.clock.fastForward(6000)
      await expect(leave).toBeVisible()
      if (mode === 'reduced motion') await leave.tap()
      else await page.keyboard.press('Escape')
      await expect(page.locator('.opening')).toBeHidden()
      await expect(replay(page)).toBeFocused()
      await expect(page.getByRole('article', { name: 'Combination 227' })).toBeVisible()
      await expect(page.locator('.motion-link')).toContainText('Drum')
    })
  }
})

test('a background tab waits for visibility and responds to motion changes', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(document, 'hidden', { configurable: true, value: true }),
  )
  await page.goto('?palette=179&art=22')
  const cover = page.locator('.opening-page')
  await expect(cover).toHaveCSS('animation-play-state', 'paused')
  expect(await page.evaluate(() => sessionStorage.getItem('colorways.opened'))).toBeNull()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(cover).toHaveCSS('animation-play-state', 'running')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(cover).toHaveCount(0, { timeout: 1000 })
  await expect(page.locator('.motion-link')).toContainText('Portal')
})
