// Screenshot the Airbnb-leaning StayDetailsView: open 8D, tap the front deck
// card, capture the sheet sections and the split dock (Reserve now + orb),
// then tap the docked CTA to confirm the Apple Pay lane still raises.
import { chromium } from 'playwright-core'

const shot = async (page, name, clip) => {
  await page.screenshot({ path: `screens/${name}.png`, clip })
  console.log('shot', name)
}

const run = async () => {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
  await page.goto('http://localhost:49488/#list-results-8d')
  await page.waitForTimeout(2600)

  const viewport = await page.locator('#app-viewport').boundingBox()

  // Tap the front stay card to drill in.
  await page.locator('[data-stay-card]').first().click()
  await page.waitForTimeout(1000)
  await shot(page, '_smoke-8d-details-rev-top', viewport)

  const sheet = page.locator('#app-screen .overflow-y-auto').last()
  await sheet.evaluate((el) => el.scrollTo({ top: 480 }))
  await page.waitForTimeout(500)
  await shot(page, '_smoke-8d-details-rev-mid', viewport)

  await sheet.evaluate((el) => el.scrollTo({ top: 1000 }))
  await page.waitForTimeout(500)
  await shot(page, '_smoke-8d-details-rev-low', viewport)

  await sheet.evaluate((el) => el.scrollTo({ top: 4000 }))
  await page.waitForTimeout(500)
  await shot(page, '_smoke-8d-details-rev-bottom', viewport)

  // The docked CTA raises the Apple Pay sheet.
  await page.getByRole('button', { name: /Reserve now/ }).click()
  await page.waitForTimeout(700)
  await shot(page, '_smoke-8d-details-rev-pay', viewport)

  await browser.close()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
