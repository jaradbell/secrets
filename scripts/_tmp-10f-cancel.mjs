// Verify the UtteranceDial's ways out on 10F: slide off the hand (top,
// bottom, sides) cancels a live scrub, slide back re-arms, and a press
// outside the sticky dial only folds it (never lands underneath).
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const OUT = 'screens/10f-cancel'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

const ORDER = [
  'What\u2019s on this weekend?',
  'Find a dinner spot for Friday',
  'What\u2019s my next reservation?',
  'Plan a Saturday in the city',
]
const N = ORDER.length
const ROW = 36

await page.goto(`http://localhost:${process.env.PORT ?? 5188}/#chat-interactions-10f`)
await page.waitForTimeout(1800)

const line = page.locator('button[aria-label^="Say"][aria-label*="hold for more"]')
const sent = () => page.locator('#app-viewport div.self-end').count()
const dialOpen = () => page.locator('[role="listbox"]').count()
const selected = () =>
  page.locator('[role="option"][aria-selected="true"]').allTextContents()
const cursorIdx = async () => {
  const label = await line.getAttribute('aria-label')
  return ORDER.findIndex((t) => label.includes(t))
}

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}

/** Press and hold the line until the dial is up. Returns the press point
    and the row the thumb started on. */
const hold = async () => {
  await line.waitFor({ state: 'visible' })
  const cursor = await cursorIdx()
  const box = await line.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.waitForTimeout(480)
  return { x, y, cursor }
}

// ── 1. Scrub, slide off the side, slide back, slide off, release ─────
{
  const before = await sent()
  const { x, y, cursor } = await hold()
  const up = cursor < N - 1 ? 1 : -1 // one row toward the middle
  await page.mouse.move(x, y - up * ROW, { steps: 6 })
  await page.waitForTimeout(260)
  check('scrub arms a row', (await selected()).length === 1, (await selected()).join())
  await shot('1a-scrubbed')

  const col = await page.locator('[role="listbox"] > div').boundingBox()
  await page.mouse.move(col.x + col.width + 40, y - up * ROW, { steps: 8 })
  await page.waitForTimeout(260)
  check('slide off the side lets the thumb go', (await selected()).length === 0)
  await shot('1b-off-side')

  await page.mouse.move(x, y - up * ROW, { steps: 8 })
  await page.waitForTimeout(260)
  check('slide back re-arms', (await selected()).length === 1)

  await page.mouse.move(col.x - 40, y - up * ROW, { steps: 8 })
  await page.waitForTimeout(200)
  await page.mouse.up()
  await page.waitForTimeout(500)
  check('release off the side folds the dial', (await dialOpen()) === 0)
  check('release off the side sends nothing', (await sent()) === before)
}

// ── 2. Pull back down past the bottom row ────────────────────────────
{
  const before = await sent()
  const { x, y, cursor } = await hold()
  // Half a row past row 0, plus a hair.
  await page.mouse.move(x, y + cursor * ROW + ROW / 2 + 4, { steps: 8 })
  await page.waitForTimeout(260)
  check('past the bottom row lets the thumb go', (await selected()).length === 0)
  await shot('2-off-bottom')
  await page.mouse.up()
  await page.waitForTimeout(500)
  check('release past the bottom sends nothing', (await sent()) === before && (await dialOpen()) === 0)
}

// ── 3. Push up past the top row ──────────────────────────────────────
{
  const before = await sent()
  const { x, y, cursor } = await hold()
  const toTop = (N - 1 - cursor) * ROW
  await page.mouse.move(x, y - toTop, { steps: 10 })
  await page.waitForTimeout(260)
  check('top row arms', (await selected())[0]?.includes(ORDER[N - 1]) ?? false)
  // 12px past: the thumb leans toward the way out but still holds the row.
  await page.mouse.move(x, y - toTop - 12, { steps: 4 })
  await page.waitForTimeout(260)
  check('12px past the top still holds the row', (await selected()).length === 1)
  await shot('3a-lean-top')
  await page.mouse.move(x, y - toTop - ROW / 2 - 4, { steps: 4 })
  await page.waitForTimeout(260)
  check('past the top row lets the thumb go', (await selected()).length === 0)
  await shot('3b-off-top')
  await page.mouse.up()
  await page.waitForTimeout(500)
  check('release past the top sends nothing', (await sent()) === before && (await dialOpen()) === 0)
}

// ── 4. Sticky dial: a press outside only folds it ────────────────────
{
  const before = await sent()
  await hold()
  await page.mouse.up() // held in place → sticky
  await page.waitForTimeout(300)
  check('hold without a drag stays open', (await dialOpen()) === 1)
  await shot('4a-sticky')
  // The orb sits right under the dial and (on this stage) speaks the
  // armed suggestion when tapped — the press must not reach it.
  const orb = await page.locator('button[aria-label^="Say"]:not([aria-label*="hold for more"])').boundingBox()
  await page.mouse.click(orb.x + orb.width / 2, orb.y + orb.height / 2)
  await page.waitForTimeout(600)
  check('press outside folds the sticky dial', (await dialOpen()) === 0)
  check('press outside does not land on the orb', (await sent()) === before)
  await shot('4b-folded')
  // The very next press is live again.
  await page.mouse.click(orb.x + orb.width / 2, orb.y + orb.height / 2)
  await page.waitForTimeout(500)
  check('the next press lands normally', (await sent()) === before + 1)
  await page.waitForTimeout(11000) // let the scripted run settle
}

// ── 5. Regressions: scrub-release, sticky row tap, plain tap all send ─
{
  let before = await sent()
  const { x, y, cursor } = await hold()
  const up = cursor < N - 1 ? 1 : -1
  await page.mouse.move(x, y - up * ROW, { steps: 6 })
  await page.waitForTimeout(260)
  const picked = (await selected())[0] ?? ''
  await page.mouse.up()
  await page.waitForTimeout(500)
  check('scrub + release still sends the row', (await sent()) === before + 1, picked)
  await page.waitForTimeout(11000)

  before = await sent()
  await hold()
  await page.mouse.up()
  await page.waitForTimeout(300)
  await page.locator('[role="option"]').nth(2).click()
  await page.waitForTimeout(500)
  check('sticky row tap still sends', (await sent()) === before + 1)
  await page.waitForTimeout(11000)

  before = await sent()
  await line.click()
  await page.waitForTimeout(500)
  check('plain tap still sends', (await sent()) === before + 1)
}

await browser.close()
if (errors.length) console.log('page errors:', errors)
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length || errors.length ? 1 : 0)
