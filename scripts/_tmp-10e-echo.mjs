// 10E smoke — tap the orb and capture each beat of the utterance-echo arc.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 2,
})
await page.goto('http://localhost:5173/#chat-feedback-10e')
await page.waitForSelector('#app-viewport')
await page.waitForTimeout(800)

const shot = (name) =>
  page.locator('#app-viewport').screenshot({ path: `screens/10e/${name}.png` })

await shot('1-idle')

// Tap the orb; beats per timings in ChatFeedbackEcho.
const t0 = Date.now()
await page.click('button[aria-label="Ask about the results"]')
const at = async (ms, name) => {
  const wait = ms - (Date.now() - t0)
  if (wait > 0) await page.waitForTimeout(wait)
  await shot(name)
  console.log(name, 'at', Date.now() - t0, 'ms')
}

await at(700, '2-listening-partial')
await at(1600, '3-utterance-settled')
await at(2500, '4-card-working')
await at(5800, '5-reply-streaming')
await at(7200, '6-reply-full')
await at(10800, '7-melted-idle')

await browser.close()
console.log('done')
