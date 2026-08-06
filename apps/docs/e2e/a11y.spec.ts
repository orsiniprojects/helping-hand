import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('a11y', () => {
  test.skip(({ isMobile }) => !!isMobile)

  test('keyboard-only journey: trigger → proxy → explainer → back out', async ({ page }) => {
    await page.goto('/playground/')
    await page.locator('[data-hh-trigger]').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('html')).toHaveAttribute('data-hh-active', '')
    await expect(page.locator('[data-hh-live]')).toContainText('Explore mode on')
    await page.keyboard.press('Tab') // overlay mounts after the FAB — next tabbable is proxy #1
    const proxy = page.locator('[data-hh-highlight]:focus')
    await expect(proxy).toHaveCount(1)
    const zoneId = await proxy.getAttribute('data-zone-id')
    expect(zoneId).toBeTruthy()
    await page.keyboard.press('Enter') // open → focus INTO the explainer (rec #2a, keyboard path)
    await expect(page.locator('[data-hh-explainer]')).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.closest('[data-hh-explainer]') !== null))
      .toBe(true)
    await page.keyboard.press('Escape') // close → focus back on the SAME proxy
    await expect(page.locator('[data-hh-explainer]')).toHaveCount(0)
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-zone-id')))
      .toBe(zoneId)
    await page.keyboard.press('Escape') // exit → focus back on the trigger
    await expect(page.locator('html')).not.toHaveAttribute('data-hh-active', '')
    await expect(page.locator('[data-hh-trigger]')).toBeFocused()
  })

  test('pointer open also moves focus into the explainer (rec #2a, click path)', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    await page.getByTestId('card-counter').getByRole('heading').click()
    await expect(page.locator('[data-hh-explainer]')).toBeVisible()
    // Base UI default initialFocus: first tabbable in the popup — the "Show me" button.
    await expect(page.getByRole('button', { name: 'Show me the modal' })).toBeFocused()
  })

  test('proxies carry the contract semantics', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    const proxy = page.locator('[data-hh-highlight][data-zone-id="pg-counter"]')
    await expect(proxy).toHaveAttribute('role', 'button')
    await expect(proxy).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(proxy).toHaveAttribute('aria-expanded', 'false')
    await page.getByTestId('card-counter').getByRole('heading').click()
    await expect(proxy).toHaveAttribute('aria-expanded', 'true')
  })

  test('axe: landing — idle, mode active, explainer open', async ({ page }) => {
    await page.goto('/')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.click('[data-hh-trigger]')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.locator('.hero').click()
    await expect(page.locator('[data-hh-explainer]')).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]) // axe ON explainers
  })

  test('axe: playground with mode active', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
})
