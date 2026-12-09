import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}
await page.goto('http://localhost:49488/#list-results-8c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)
await page.getByRole('button', { name: 'View More' }).nth(1).click()
await page.waitForTimeout(1200)
for (const [sec, name] of [['113','tm-113'],['219','tm-219'],['231','tm-231']]) {
  await page.getByRole('button', { name: new RegExp(`View seats in section ${sec},`) }).click()
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `screens/_smoke-8c-hero-${name}.png`, clip: await frameClip() })
  await page.getByRole('button', { name: 'Close ticket details' }).click()
  await page.waitForTimeout(800)
}
await page.getByRole('button', { name: 'SeatGeek' }).last().click()
await page.waitForTimeout(900)
for (const [sec, name] of [['107','sg-107'],['215','sg-215'],['218','sg-218']]) {
  await page.getByRole('button', { name: new RegExp(`View seats in section ${sec},`) }).click()
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `screens/_smoke-8c-hero-${name}.png`, clip: await frameClip() })
  await page.getByRole('button', { name: 'Close ticket details' }).click()
  await page.waitForTimeout(800)
}
console.log('done')
await browser.close()
