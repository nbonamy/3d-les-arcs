import assert from 'node:assert/strict'
import { begin, localContext, shot, tick, url } from './harness.js'

// Check the actual tap targets at their centre, including overlap by a dialog.
async function controls(page, selectors) {
  const hidden = await page.evaluate(list => list.filter(sel => {
    const button = document.querySelector(sel)
    if (!button) return true
    const box = button.getBoundingClientRect()
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return !button.contains(hit) || box.width < 24 || box.height < 24 ||
      box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight
  }), selectors)
  assert.deepEqual(hidden, [])
}

export async function phone(browser) {
  const viewport = { width: 390, height: 844 }
  const local = await localContext(browser, { viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const page = await local.context.newPage()
  try {
    await page.clock.install()
    await page.goto(url + '?basic')
    await page.locator('#welcome-map').waitFor()
    await shot(page, 'phone-welcome')
    await controls(page, ['#welcome-map', '#discover-passport'])
    await page.tap('#welcome-map')
    await page.tap('#map-fit')
    await page.waitForFunction(() => document.querySelector('#domain').classList.contains('overview'))
    await shot(page, 'phone-map')
    await controls(page, ['#summit-search label', '#start', '#map-fit', '#open-passport', '#rides [data-ride="skis"]',
      '#rides [data-ride="board"]', '#weather [data-weather="snow"]', '#night'])
    await page.tap('#summit-search label')
    await page.fill('#start-search', 'Mont-Blanc')
    await page.tap('[data-start="mont-blanc"]')
    await page.tap('[data-weather="snow"]')
    await page.tap('#night')
    assert.equal(await page.textContent('#selected-start b'), 'Mont-Blanc')
    await shot(page, 'phone-selected')
    const state = await begin(page, 'board')
    assert.equal(state.mode, 'basic')
    assert.equal(state.weather, 'snow')
    assert.equal(state.night, 'true')
    assert.equal(state.slope, 'mont-blanc')
    const r = await tick(page)
    assert.equal(r.name, 'Belvédère 3')
    assert.equal(r.colour, 'blue')
    await shot(page, 'phone-snow')
    await controls(page, ['#jump', '#guide', '#photo-button', '#passport-button'])
    await page.tap('#guide')
    await tick(page)
    await shot(page, 'phone-directions')
    await controls(page, ['#map-close', '#lift-search', '#show-lifts', '#show-pistes'])
    await page.tap('#map-close')
    assert.ok((await tick(page)).travelled > r.travelled)
    local.check()
    return { viewport, state }
  } catch (error) {
    await shot(page, 'phone-failure')
    console.error(local.errors)
    throw error
  } finally {
    await local.context.close()
  }
}
