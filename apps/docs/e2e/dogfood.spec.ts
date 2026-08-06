import { expect, test } from '@playwright/test'

test.describe('rsc + dogfood', () => {
  test.skip(({ isMobile }) => !!isMobile)

  test('zones wrap server-rendered content in the static HTML', async ({ request }) => {
    for (const [path, marker] of [
      ['/', 'Freeze your app'],
      ['/docs/getting-started/', 'Peer dependencies'],
    ] as const) {
      const html = await (await request.get(path)).text()
      expect(html, `${path} should server-render its copy`).toContain(marker)
      expect(html, `${path} should server-render zone markup`).toContain('data-hh-zone')
    }
  })

  test('hydrates with zero console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(String(error)))
    for (const path of ['/', '/playground/']) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
    }
    expect(errors).toEqual([])
  })

  test('explore mode enforces the click table on a real app page', async ({ page }) => {
    await page.goto('/playground/')
    await page.getByTestId('increment').click()
    await expect(page.getByTestId('counter-value')).toHaveText('1') // control: app live while off
    await page.click('[data-hh-trigger]')
    await expect(page.locator('html')).toHaveAttribute('data-hh-active', '')
    await page.getByTestId('increment').click()
    await expect(page.getByTestId('counter-value')).toHaveText('1') // suppressed…
    await expect(page.locator('[data-hh-explainer]')).toBeVisible() // …and routed to the zone
    await page.getByTestId('card-sheet').click() // another zone: explainer switches
    await expect(page.locator('[data-presentation="sheet"]')).toBeVisible()
    await page.mouse.click(8, 500) // empty space, explainer open: closes, SILENTLY
    await expect(page.locator('[data-hh-explainer]')).toHaveCount(0)
    await expect(page.getByTestId('miss-log')).toHaveText('0')
    await page.mouse.click(8, 500) // empty space, nothing open: telemetry
    await expect(page.getByTestId('miss-log')).toHaveText('1')
    await page.keyboard.press('Escape') // ladder with nothing open: exit
    await expect(page.locator('html')).not.toHaveAttribute('data-hh-active', '')
    await page.getByTestId('increment').click()
    await expect(page.getByTestId('counter-value')).toHaveText('2') // app restored
  })

  test('mode survives client-side navigation via an explainer link', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    await page.getByTestId('card-nav').getByRole('heading').click()
    await page.getByTestId('take-me-there').click() // our UI — exempt, real navigation
    await expect(page).toHaveURL(/\/docs\/getting-started\/$/)
    await expect(page.locator('html')).toHaveAttribute('data-hh-active', '') // still exploring
    await expect(page.locator('[data-hh-highlight]').first()).toBeVisible() // new page's zones live
  })

  test('zones register live from interactive explainer content', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    await expect(page.locator('[data-hh-highlight][data-zone-id^="pg-item-"]')).toHaveCount(3)
    await page.getByTestId('card-list').getByRole('heading').click() // heading → the LIST zone, not an item
    await page.getByRole('button', { name: 'Add item' }).click() // inside the explainer
    await expect(page.locator('[data-hh-highlight][data-zone-id^="pg-item-"]')).toHaveCount(4)
  })

  test('render-prop element swap keeps the zone registered and tracked', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    const proxy = page.locator('[data-hh-highlight][data-zone-id="pg-swap"]')
    await expect(proxy).toBeVisible()
    const before = (await proxy.boundingBox())!
    await page.evaluate(() => window.dispatchEvent(new Event('pg:swap')))
    await expect(page.getByTestId('card-swap')).toHaveAttribute('data-swapped', '')
    await expect
      .poll(async () => (await proxy.boundingBox())!.height, { message: 'proxy tracks the swapped, taller element' })
      .toBeGreaterThan(before.height)
  })

  test('a modal frozen open stays explorable; app state untouched on exit', async ({ page }) => {
    await page.goto('/playground/')
    await page.getByTestId('open-modal').click()
    await expect(page.getByTestId('modal')).toBeVisible()
    await page.click('[data-hh-trigger]') // the FAB floats above the backdrop
    await page.getByTestId('modal').getByRole('heading').click()
    await expect(page.locator('[data-hh-explainer]')).toBeVisible()
    await page.keyboard.press('Escape') // close explainer
    await page.keyboard.press('Escape') // exit mode
    await expect(page.getByTestId('modal')).toBeVisible() // freeze never touched app state
    await page.getByTestId('close-modal').click()
    await expect(page.getByTestId('modal')).toHaveCount(0)
  })

  test('"Show me" content buttons drive app state while the app stays frozen', async ({ page }) => {
    await page.goto('/playground/')
    await page.click('[data-hh-trigger]')
    await page.getByTestId('card-counter').getByRole('heading').click()
    await page.getByTestId('increment').click() // suppressed: same-zone click, counter frozen
    await expect(page.getByTestId('counter-value')).toHaveText('0')
    await page.getByRole('button', { name: 'Show me the modal' }).click() // sanctioned hatch
    await expect(page.getByTestId('modal')).toBeVisible()
  })
})
