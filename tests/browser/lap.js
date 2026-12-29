import assert from 'node:assert/strict'
import { graph } from '../../tools/mountain.js'
import { follow } from '../routes.js'
import { begin, shot, snapshot, tick, url } from './harness.js'

export const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('les-arcs.passport.v1')))
const degrees = r => r * 180 / Math.PI
const rounded = n => Number(n.toFixed(2))

async function credits(page) {
  const popup = page.waitForEvent('popup')
  await page.click('#credits')
  const tab = await popup
  await tab.locator('h1').waitFor()
  assert.equal(tab.url(), url + 'les-arcs/credits.html')
  assert.equal(await tab.title(), 'Map credits · Les Arcs')
  assert.match(await tab.textContent('main'), /OpenStreetMap contributors/)
  const assets = await tab.evaluate(async () => {
    const links = [...document.querySelectorAll('main a')].filter(a => a.origin === location.origin)
    return Promise.all(links.map(async a => {
      const response = await fetch(a.href)
      const bytes = await response.arrayBuffer()
      return [a.pathname, response.ok && bytes.byteLength > 0 && !response.headers.get('content-type').includes('html')]
    }))
  })
  assert.ok(assets.some(([path]) => path.endsWith('/survey.json')))
  assert.ok(assets.some(([path]) => path.endsWith('/terrain.bin')))
  for (const [path, available] of assets) assert.ok(available, path)
  await shot(tab, 'credits')
  await tab.close()
}

async function photo(page, sector) {
  await page.keyboard.press('f')
  await tick(page)
  assert.ok(await page.locator('#lookout.photograph[open]').isVisible())
  if (sector === 'arc-1800') await page.keyboard.press('x')
  await tick(page)
  await page.keyboard.press('Space')
  await tick(page)
  await page.locator('#photo-result:not([hidden])').waitFor()
  assert.equal(await page.textContent('#photo-result span'), 'Saved to passport')
  await tick(page, 300) // allow the debounced local save to finish
  assert.ok((await saved(page)).photos.includes(sector))
  await shot(page, 'photo-' + sector)
  await page.keyboard.press('f')
}

async function liveMap(page, lift) {
  await page.keyboard.press('l')
  await tick(page)
  assert.ok(await page.locator('#resort-map[open]').isVisible())
  assert.equal(await page.textContent('#show-lifts small'), '0/4')
  assert.equal(await page.textContent('#show-pistes small'), '0/13')
  assert.ok((await page.textContent('#lift-list')).includes(lift.name))
  assert.equal(await page.isVisible('#restaurant-route'), false)
  await shot(page, 'directions')
  await page.locator('#show-pistes').click()
  await page.fill('#lift-search', 'Arpette')
  await tick(page)
  assert.equal(await page.locator('#lift-list button').count(), 3)
  await page.fill('#lift-search', 'unmapped')
  await tick(page)
  assert.equal(await page.locator('#lift-list button').count(), 0)
  await page.click('#map-close')
}

async function downhill(page, route, leg, prefix, options) {
  const { drive, lift } = follow(route, options.collect)
  const keys = new Set()
  async function steer({ turn = 0, brake = false } = {}) {
    const next = new Set()
    if (turn) next.add(turn < 0 ? 'ArrowLeft' : 'ArrowRight')
    if (brake) next.add('ArrowDown')
    for (const key of keys) if (!next.has(key)) {
      await page.keyboard.up(key)
      keys.delete(key)
    }
    for (const key of next) if (!keys.has(key)) {
      await page.keyboard.down(key)
      keys.add(key)
    }
  }

  const labels = [], expected = [], transitions = []
  for (const id of route) {
    const e = graph.edges.get(id)
    if (e.piste && e.sign[1] !== expected.at(-1)) expected.push(e.sign[1])
  }
  let r = await snapshot(page)
  const initial = r.travelled
  const views = [
    ['arc-1800/belvedere', 65, 'arpette'],
    ['arc-1800/chantel', 205, 'edenarc'],
    ['arc-1600/front', 219, 'cascade'],
    ['arc-1800/arpette-north', 135, 'altiport'],
  ]
  const seen = new Set()
  if (options.pin) {
    await page.keyboard.press('l')
    await tick(page)
    await page.click('#show-lifts')
    await page.click('#lift-list [data-lift="' + lift.id + '"]')
    await tick(page)
    assert.equal(await page.isVisible('#resort-map'), false)
  }
  let max = 0
  for (let frame = 0; frame < 6000; frame++) {
    assert.equal(r.leg, leg)
    assert.equal(r.boards, leg)
    const edge = graph.edges.get(r.line)
    assert.ok(edge && route.includes(r.line), JSON.stringify(r))
    const labelled = graph.edges.get(r.label)
    assert.equal(r.name, labelled?.sign[1], r.line)
    assert.equal(r.colour, labelled?.sign[2], r.line)
    assert.equal(r.sector, graph.catalog.sectors[edge.sector])
    if (labels.at(-1) !== r.name) labels.push(r.name)
    const { input, deviation, remaining } = drive(r)
    if (prefix.startsWith('skis-')) for (const [id, at, name] of views) {
      if (r.line === id && !seen.has(id) && graph.locate(r.x, r.s).s >= at) {
        await shot(page, name)
        seen.add(id)
      }
    }
    max = Math.max(max, deviation)
    assert.ok(deviation < 7, JSON.stringify(r))
    if (r.prompt) {
      assert.equal(r.prompt, 'Take ' + lift.name)
      assert.equal(graph.boarding(r.x, r.s)?.id, lift.id)
      break
    }
    if (!frame && !leg) assert.ok((await page.textContent('#guide')).includes(lift.name))
    await steer(input)
    const before = r
    r = await tick(page)
    if (r.sector !== before.sector) {
      assert.ok(r.travelled > before.travelled && r.time > before.time)
      assert.ok(Math.abs(before.speed - r.speed) < 3 && r.speed > 4)
      assert.ok(Math.hypot(before.x - r.x, before.s - r.s) < 4)
      transitions.push({ from: before.sector, to: r.sector, at: Math.round(r.y), speed: [before.speed, r.speed].map(rounded) })
      await shot(page, prefix + '-crossing')
    }
    if (remaining > 0 && frame % 1000 === 0) console.log(prefix, r.name, remaining, 'm left')
  }
  await steer()
  assert.deepEqual(labels, expected)
  assert.equal(transitions.length, route.filter((id, i) => i &&
    graph.edges.get(id).sector !== graph.edges.get(route[i - 1]).sector).length)
  assert.equal(r.prompt, 'Take ' + lift.name)
  // A full second in the pen must not move the rider to the summit.
  for (let i = 0; i < 10; i++) {
    r = await tick(page)
    assert.equal(r.leg, leg)
    assert.equal(r.prompt, 'Take ' + lift.name)
    assert.equal(r.name, labels.at(-1))
    assert.equal(r.colour, graph.edges.get(r.label).sign[2])
  }
  await shot(page, prefix + '-queue')
  const before = r
  await page.keyboard.press('e')
  r = await tick(page, 34)
  assert.equal(r.leg, leg + 1)
  assert.equal(r.boards, leg + 1)
  assert.equal(r.exit, lift.exit.id)
  assert.equal(r.name, lift.exit.sign[1])
  assert.equal(r.colour, lift.exit.sign[2])
  assert.equal(r.air, 0)
  assert.ok(Math.abs(r.y - r.ground) < .02)
  assert.ok(Math.hypot(r.x - lift.to.point[0], r.s - lift.to.point[1]) < 1)
  const target = lift.exit.at(22)
  const heading = Math.atan2(target.e - lift.to.point[0], target.n - lift.to.point[1])
  assert.ok(Math.cos(r.heading - heading) > .999)
  assert.ok(r.travelled - before.travelled < 1)
  assert.ok(r.time - before.time < .05)
  await shot(page, prefix + '-exit')
  const result = {
    labels, transitions, metres: Math.round(before.travelled - initial), maxDeviation: rounded(max),
    action: before.prompt, queue: Math.round(before.y), exit: Math.round(r.y), heading: rounded(degrees(r.heading)),
    seconds: rounded(r.time - before.time), leg: r.leg,
  }
  console.log(prefix, result)
  return result
}

export async function lap(page, options) {
  const { ride, start, routes, basic, photos, pin, collect } = options
  await page.goto(url + (photos ? '' : '?' + (basic ? 'basic&' : '') + 'start=' + start))
  await page.locator('#start').waitFor()
  if (photos) {
    await page.locator('#welcome-map').waitFor()
    await shot(page, 'welcome')
    await page.click('#discover-passport')
    await page.locator('[data-badge="deux-arcs"] button').click()
    assert.equal(await page.locator('#remaining-list [data-id]').count(), 4)
    await shot(page, 'challenge')
    await page.click('#remaining-back')
    await page.locator('[data-badge="hideouts"] button').click()
    assert.equal(await page.locator('#remaining-list [data-id]').count(), 2)
    await shot(page, 'secret-places')
    await page.click('#close-passport')
    await shot(page, 'map')
    await credits(page)
  }
  assert.equal(await page.textContent('#modes [data-run=explore] small'), 'Pistes & lifts')
  assert.equal(await page.locator('#modes button:visible').count(), 1)
  assert.doesNotMatch(await page.textContent('#action-key'), /lunch|hike/i)
  const state = await begin(page, ride)
  assert.equal(state.slope, start)
  assert.equal(state.mode, basic ? 'basic' : 'hdr')
  assert.doesNotMatch(await page.textContent('#objective'), /lunch|hike/i)
  await shot(page, ride + '-start')
  if (photos) await liveMap(page, follow(routes[0]).lift)
  await page.keyboard.press('e')
  assert.equal((await tick(page)).leg, 0)
  const results = []
  for (const [i, route] of routes.entries()) {
    if (photos) await photo(page, route[0].split('/')[0])
    results.push(await downhill(page, route, i, (pin ? start : ride) + '-' + i, options))
  }
  const r = await tick(page, 300)
  assert.equal(r.exit, routes[0][0])
  assert.ok(r.travelled > 5000)
  const book = await saved(page)
  assert.equal(book.tour, 2)
  assert.equal(book.rideMetres[ride], 5000)
  assert.ok(book.rides.includes(ride))
  assert.deepEqual(book.photos.sort(), ['arc-1600', 'arc-1800'])
  if (collect) assert.deepEqual(book.secrets.sort(), ['arc-1600', 'arc-1800'])
  assert.deepEqual(book.lifts.sort(), pin ? [...graph.lifts.keys()].sort() : ['arc-1600/ts-cachette', 'arc-1800/ts-carreley'])
  return { state, results, distance: Math.round(r.travelled), book }
}
