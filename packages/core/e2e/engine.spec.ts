import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test.describe('desktop', () => {
  test.skip(({ isMobile }) => !!isMobile)

  test('suppresses app handlers while active; restores them after', async ({ page }) => {
    await page.click('#counter-btn')
    await expect(page.locator('#count')).toHaveText('1')
    await page.click('#toggle')
    const before = await page.evaluate(() => window.__earlyCapture)
    await page.click('#counter-btn')
    await expect(page.locator('#count')).toHaveText('1')                       // suppressed
    expect(await page.evaluate(() => window.__lastOpen)).toBe('counter')       // routed to zone
    expect(await page.evaluate(() => window.__earlyCapture)).toBe(before + 1)  // documented edge: earlier capture listener still fires
    await page.click('#toggle')
    await page.click('#counter-btn')
    await expect(page.locator('#count')).toHaveText('2')
  })

  test('a closing miss is silent, a true miss reports; Esc ladder works', async ({ page }) => {
    await page.click('#toggle')
    await page.click('#counter-btn')
    await page.click('body', { position: { x: 5, y: 500 } })
    expect(await page.evaluate(() => window.__lastOpen)).toBeNull()
    expect(await page.evaluate(() => window.__misses.length)).toBe(0)  // closing click ≠ telemetry
    await page.click('body', { position: { x: 5, y: 500 } })
    expect(await page.evaluate(() => window.__misses.length)).toBe(1)
    await page.click('#counter-btn')
    await page.keyboard.press('Escape')
    expect(await page.evaluate(() => window.__lastOpen)).toBeNull()
    await page.keyboard.press('Escape')
    await expect(page.locator('html')).not.toHaveAttribute('data-hh-active', '')
  })

  test('native scrolling survives: page AND inner container', async ({ page }) => {
    await page.click('#toggle')
    await page.mouse.move(400, 300)
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    const box = (await page.locator('#scrollbox').boundingBox())!
    await page.mouse.move(box.x + 20, box.y + 20)
    await page.mouse.wheel(0, 200)
    await expect.poll(() => page.evaluate(() => document.querySelector('#scrollbox')!.scrollTop)).toBeGreaterThan(0)
  })

  test('highlights track zones through scroll; nesting resolves deepest', async ({ page }) => {
    await page.click('#toggle')
    const proxy = page.locator('[data-hh-highlight][data-zone-id="card"]')
    const zoneBox = (await page.locator('#card').boundingBox())!
    const proxyBox = (await proxy.boundingBox())!
    expect(Math.abs(proxyBox.x - zoneBox.x)).toBeLessThan(2)
    expect(Math.abs(proxyBox.y - zoneBox.y)).toBeLessThan(2)
    await page.mouse.wheel(0, 300)
    await expect.poll(async () => {
      const z = (await page.locator('#card').boundingBox())!
      const p = (await proxy.boundingBox())!
      return Math.abs(p.y - z.y)
    }).toBeLessThan(2)
    await page.click('#chart')                        // chart is nested inside card
    expect(await page.evaluate(() => window.__lastOpen)).toBe('chart')
  })

  test('keyboard journey: shortcut in, Tab redirect, Enter opens, form keys suppressed', async ({ page }) => {
    await page.keyboard.press('Shift+Slash')
    await expect(page.locator('html')).toHaveAttribute('data-hh-active', '')
    await page.keyboard.press('Tab')                  // Tab-away → focus redirected to first proxy
    await expect.poll(() =>
      page.evaluate(() => document.activeElement?.getAttribute('data-zone-id') ?? null),
    ).toBe('counter')
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => window.__lastOpen)).toBe('counter')
    expect(await page.evaluate(() => window.__submits)).toBe(0)
    await page.evaluate(() => (document.querySelector('#field') as HTMLInputElement).focus())
    await page.keyboard.type('hello')
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => window.__submits)).toBe(0)
    expect(await page.evaluate(() => (document.querySelector('#field') as HTMLInputElement).value)).toBe('')
  })

  test('active mode has no axe violations', async ({ page }) => {
    await page.click('#toggle')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(results.violations).toEqual([])
  })
})

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile)

  test('tap opens zones without firing app handlers; touch scroll still works', async ({ page }) => {
    await page.tap('#toggle')
    await page.tap('#counter-btn')
    await expect(page.locator('#count')).toHaveText('0')
    expect(await page.evaluate(() => window.__lastOpen)).toBe('counter')
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.synthesizeScrollGesture', { x: 200, y: 400, yDistance: -300, speed: 800 })
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })
})
