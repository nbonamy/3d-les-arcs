import assert from 'node:assert/strict'
import { webkit } from 'playwright'
import { localContext, url, snapshot, shot } from './harness.js'
import { station } from '../routes.js'

// Run with the normal WebKit clock. Use touch input for every change of
// location, including the restaurant's illustrated menu.
const browser = await webkit.launch()
const local = await localContext(browser, {
  viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
})
const page = await local.context.newPage()
const prompt = name => page.locator('#board').filter({ hasText: name }).waitFor({ timeout: 30000 })
const train = station('funiculaire')
try {
  await page.goto(url + '?basic&start=funiculaire')
  await page.locator('#slopes[open]').waitFor()
  if (await page.isVisible('#welcome-map')) await page.tap('#welcome-map')
  assert.equal(await page.textContent('#selected-start b'), train.name)
  await page.tap('#rides [data-ride="board"]')
  await page.tap('#start')
  await prompt('Funiculaire downhill')
  await page.tap('#board')
  await prompt('Funiculaire uphill')
  const down = await snapshot(page)
  assert.equal(down.boards, 1)
  assert.equal(down.exit, train.to.lifts.find(q => q.id === train.id).exit.id)
  await shot(page, 'webkit-bourg')
  await page.tap('#board')
  await prompt('Funiculaire downhill')
  const up = await snapshot(page)
  assert.equal(up.boards, 2)
  assert.equal(up.exit, train.exit.id)
  await page.tap('#guide')
  await page.tap('#map-teleport')
  await page.tap('#restaurant-route')
  await prompt('Lunch at')
  await page.tap('#board')
  await page.locator('#lunch[open]').waitFor()
  const menu = await page.locator('#ardoise').boundingBox()
  await page.touchscreen.tap(menu.x + .41 * menu.width, menu.y + .392 * menu.height)
  await page.locator('#dish-name').filter({ hasText: 'Tartiflette' }).waitFor()
  await shot(page, 'webkit-lunch')
  await page.tap('#leave-table')
  await page.waitForFunction(() => window.readRider().name === 'Forêt 2')
  await page.tap('#passport-button')
  await page.locator('#passport[open]').waitFor()
  await shot(page, 'webkit-passport')
  local.check()
  console.log('WebKit', browser.version(), down.exit, up.exit, up.boards, 'Tartiflette', 'Forêt 2')
} catch (error) {
  console.error(local.errors)
  await shot(page, 'webkit-failure')
  throw error
} finally {
  await browser.close()
}
