import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('sheet on mobile', () => {
  test.skip(({ isMobile }) => !isMobile)

  test.beforeEach(async ({ page }) => {
    await page.goto('/playground/')
    await page.tap('[data-hh-trigger]')
    await page.getByTestId('card-counter').tap()
    await expect(page.locator('[data-presentation="sheet"]')).toBeVisible()
  })

  test('auto presentation resolves to the sheet at phone width', async ({ page }) => {
    await expect(page.locator('[data-presentation="popover"]')).toHaveCount(0)
    await expect(page.locator('[data-hh-close]')).toBeVisible()
  })

  test('sheet swipes closed (rec #2b — Drawer default swipeDirection "down")', async ({ page }) => {
    const popup = page.locator('[data-presentation="sheet"]')
    const box = (await popup.boundingBox())!
    const x = box.x + box.width / 2
    const startY = box.y + 12 // the drag-handle strip (popup-direct, not Drawer.Content)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: startY }] })
    for (let step = 1; step <= 10; step++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: startY + step * 45 }] })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('[data-hh-explainer]')).toHaveCount(0) // dismissed by swipe
    await expect(page.locator('html')).toHaveAttribute('data-hh-active', '') // mode itself stays on
  })

  test('the close button closes the sheet and hands focus back', async ({ page }) => {
    await page.tap('[data-hh-close]')
    await expect(page.locator('[data-hh-explainer]')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-zone-id')))
      .toBe('pg-counter') // finalFocus → the zone proxy
  })

  test('axe: open sheet state', async ({ page }) => {
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
})
