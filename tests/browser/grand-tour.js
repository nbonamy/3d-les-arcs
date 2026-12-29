import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { circuit, station } from '../routes.js'
import { launch, localContext, output, shot } from './harness.js'
import { fullCircuit } from './lap.js'

// A new player should be able to finish the entire checklist on the
// snowboard with one choice of destination and no previous stamps.
const browser = await launch()
const local = await localContext(browser)
const page = await local.context.newPage()
try {
  await page.clock.install()
  const lap = await fullCircuit(page, { ride: 'board', basic: true })
  assert.equal(lap.state.mode, 'basic')
  assert.deepEqual(new Set(lap.book.lifts), new Set(circuit.map(id => station(id).id)))
  await page.keyboard.press('b')
  await page.locator('#passport[open]').waitFor()
  const badge = page.locator('[data-badge="grand-tour"]')
  await badge.scrollIntoViewIfNeeded()
  assert.equal(await badge.getAttribute('class'), 'earned')
  await shot(page, 'snowboard-grand-tour')
  local.check()
  writeFileSync(output + '/grand-tour.json', JSON.stringify(lap, null, 2) + '\n')
} catch (error) {
  console.error(local.errors)
  await shot(page, 'snowboard-failure')
  throw error
} finally {
  await browser.close()
}
