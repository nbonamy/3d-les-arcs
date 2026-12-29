import assert from 'node:assert/strict'
import { restaurant } from '../../src/sectors/peisey-vallandry/lunch.js'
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

// At full extent, the two high villages sit beside the starting lift's
// callout. Include each pin's painted disc, excluding its larger hit area.
async function checkLabels(page) {
  const obscured = await page.evaluate(async () => {
    await document.fonts.ready
    const box = e => e.getBoundingClientRect()
    const villages = [...document.querySelectorAll('#villages span')]
    const labels = villages.map(box)
    const pins = [...document.querySelectorAll('#routes .pin:not([hidden])')].map(p => {
      const { x, y, width, height } = box(p)
      const size = parseFloat(getComputedStyle(p, '::before').width)
      return new DOMRect(x + (width - size) / 2, y + (height - size) / 2, size, size)
    })
    pins.push(...['#routes [aria-pressed=true] b', '#map-links', '#map-tools', '#open-passport']
      .map(selector => box(document.querySelector(selector))))
    return labels.flatMap((r, i) => {
      const overlaps = b => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top
      return r.left < 0 || r.right > innerWidth || [...pins, ...labels.slice(i + 1)].some(overlaps)
        ? [villages[i].textContent] : []
    })
  })
  assert.deepEqual(obscured, [])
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
    await page.setViewportSize({ width: 568, height: 320 })
    await page.tap('#map-fit')
    await page.waitForFunction(() => document.querySelector('#panorama').clientWidth === innerWidth)
    await shot(page, 'phone-landscape')
    await checkLabels(page)
    await page.setViewportSize(viewport)
    await page.tap('#map-fit')
    await page.waitForFunction(() => document.querySelector('#domain').classList.contains('overview'))
    await shot(page, 'phone-map')
    await checkLabels(page)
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
    await page.tap('#guide')
    await tick(page)
    await page.tap('#map-teleport')
    await page.tap('#restaurant-route')
    assert.equal((await tick(page)).prompt, 'Lunch at ' + restaurant.name)
    await controls(page, ['#board'])
    await page.tap('#board')
    await tick(page)
    await page.waitForSelector('#lunch[open]')
    await shot(page, 'phone-menu')
    await controls(page, restaurant.dishes.map((_, i) => '#ardoise button:nth-child(' + (i + 1) + ')'))
    for (const [i, dish] of restaurant.dishes.entries()) {
      if (i) await page.tap('#order')
      const box = await page.locator('#ardoise').boundingBox()
      await page.touchscreen.tap(box.x + box.width * .42, box.y + box.height * (.30 + .092 * i))
      await tick(page)
      assert.equal(await page.textContent('#dish-name'), dish)
    }
    await controls(page, ['#order', '#leave-table'])
    await shot(page, 'phone-table')
    await page.tap('#leave-table')
    assert.equal((await tick(page)).line, restaurant.exit)
    local.check()
    return { viewport, state, dishes: restaurant.dishes.length }
  } catch (error) {
    await shot(page, 'phone-failure')
    console.error(local.errors)
    throw error
  } finally {
    await local.context.close()
  }
}
