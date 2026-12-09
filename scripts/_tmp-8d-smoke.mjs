import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

// 8D thread: Airbnb deck fronted by the LA home card
await page.goto('http://localhost:49488/#list-results-8d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)
await page.screenshot({ path: 'screens/_smoke-8d-thread.png', clip: await frameClip() })

// View More — the map + sheet surface morphs open at the half detent
await page.getByRole('button', { name: 'View More' }).click()
await page.waitForTimeout(1500)
await page.screenshot({ path: 'screens/_smoke-8d-map-half.png', clip: await frameClip() })

// Re-source to Vrbo on the sheet — rows and pins rewrite
await page.getByRole('button', { name: 'Vrbo' }).last().click()
await page.waitForTimeout(1200)
await page.screenshot({ path: 'screens/_smoke-8d-map-vrbo.png', clip: await frameClip() })

// Drag the sheet down to the docked detent — the map owns the screen
const handle = await page.locator('[data-stays-handle]').boundingBox()
await page.mouse.move(handle.x + handle.width / 2, handle.y + 10)
await page.mouse.down()
await page.mouse.move(handle.x + handle.width / 2, handle.y + 500, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(900)
await page.screenshot({ path: 'screens/_smoke-8d-map-docked.png', clip: await frameClip() })

console.log('done')
await browser.close()
