import { expect, test } from '@playwright/test'

test('dashboard shows the active users tile within 3 s at 360 px', async ({ page, context, baseURL }) => {
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: (5 * 1024 * 1024) / 8,
    uploadThroughput: (5 * 1024 * 1024) / 8,
  })

  const origins = new Set<string>()
  page.on('request', (request) => origins.add(new URL(request.url()).origin))

  const start = Date.now()
  await page.goto('./')

  const heading = page.getByRole('heading', { level: 1, name: 'Cursor usage dashboard' })
  const region = page.getByRole('region', { name: 'Active users' })
  const value = region.getByText('10', { exact: true })
  await expect(heading).toBeVisible()
  await expect(value).toBeVisible()
  expect(Date.now() - start).toBeLessThanOrEqual(3000)

  expect([...origins]).toEqual([new URL(baseURL!).origin])

  await expect(page).toHaveTitle('Cursor usage dashboard')
  await expect(region).toContainText('users')
  const range = region.getByText('1 Nov 2026 – 30 Nov 2026')
  await expect(range).toBeVisible()
  const label = page.getByText('Sample data')
  await expect(label).toBeVisible()
  await expect(label).toBeInViewport()
  await expect(page.getByRole('region')).toHaveCount(1)
  await expect(page.locator('a, button, input, select, textarea, [tabindex]')).toHaveCount(0)

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  for (const element of [heading, label, region, value, range]) {
    const box = (await element.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(360)
  }
})
