import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

for (const [tag, id] of [
  ['10a', 'chat-feedback-10a'],
  ['10b', 'chat-feedback-10b'],
  ['10c', 'chat-feedback-10c'],
  ['10d', 'chat-feedback-10d'],
]) {
  await page.goto(`http://localhost:49488/#${id}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `screens/_smoke-${tag}-idle.png`, clip: await frameClip() })

  // Tap the orb — the run begins; catch the status chip mid-cycle.
  await page.getByRole('button', { name: 'Ask the assistant' }).click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: `screens/_smoke-${tag}-working.png`, clip: await frameClip() })

  // Second status beat.
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `screens/_smoke-${tag}-working2.png`, clip: await frameClip() })

  // The reply card, mid-stream (statuses total ~3.7s; stream starts after).
  await page.waitForTimeout(2600)
  await page.screenshot({ path: `screens/_smoke-${tag}-reply.png`, clip: await frameClip() })

  // After the hold the card melts and the turn lands in the thread.
  await page.waitForTimeout(5200)
  await page.screenshot({ path: `screens/_smoke-${tag}-settled.png`, clip: await frameClip() })
}

await browser.close()
