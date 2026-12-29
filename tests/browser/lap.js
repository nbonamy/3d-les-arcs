import assert from 'node:assert/strict'
import { graph } from '../../tools/mountain.js'
import { follow, station, descent, circuit } from '../routes.js'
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
  assert.equal(await page.textContent('#show-lifts small'), '0/52')
  assert.equal(await page.textContent('#show-pistes small'), '0/' + Object.keys(graph.pistes).length)
  assert.ok((await page.textContent('#lift-list')).includes(lift.name))
  assert.equal(await page.isVisible('#restaurant-route'), true)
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

const prompt = l => 'Take ' + l.name + (l.direction ? ' ' + l.direction : '')
async function chooseDestination(page, item) {
  const kind = item.colour ? 'piste' : 'lift'
  await page.keyboard.press('l')
  await tick(page)
  await page.click('#show-' + kind + 's')
  await page.click('#lift-list [data-' + kind + '="' + item.id + '"]')
  await tick(page)
  assert.equal(await page.isVisible('#resort-map'), false)
}

export async function rideLift(page, lift, prefix, pause = false) {
  let r = await snapshot(page)
  assert.equal(r.prompt, prompt(lift))
  assert.ok(graph.boarding(r.x, r.s, lift.id) === lift)
  // Stay in a pen for a full second and verify that the game waits for E.
  if (pause) {
    const { leg, name, colour } = r
    for (let i = 0; i < 10; i++) {
      r = await tick(page)
      assert.equal(r.leg, leg)
      assert.equal(r.prompt, prompt(lift))
      assert.equal(r.name, name)
      assert.equal(r.colour, colour)
    }
  }
  await shot(page, prefix + '-queue')
  const before = r
  await page.keyboard.press('e')
  r = await tick(page, 34)
  assert.equal(r.leg, before.leg + 1)
  assert.equal(r.boards, before.boards + 1)
  assert.equal(r.exit, lift.exit.id)
  assert.equal(r.name, lift.exit.sign?.[1] ?? null)
  if (r.name) assert.equal(r.colour, lift.exit.sign[2])
  assert.equal(r.air, 0)
  assert.ok(Math.abs(r.y - r.ground) < .02)
  assert.ok(Math.hypot(r.x - lift.to.point[0], r.s - lift.to.point[1]) < 1)
  const target = lift.exit.at(22)
  const heading = Math.atan2(target.e - lift.to.point[0], target.n - lift.to.point[1])
  assert.ok(Math.cos(r.heading - heading) > .999)
  assert.ok(r.travelled - before.travelled < 1)
  assert.ok(r.time - before.time < .05)
  await shot(page, prefix + '-exit')
  return {
    action: before.prompt, queue: Math.round(before.y), exit: Math.round(r.y), heading: rounded(degrees(r.heading)),
    seconds: rounded(r.time - before.time), leg: r.leg,
  }
}

export function steering(page) {
  const keys = new Set()
  return async function steer({ turn = 0, brake = false, tuck = false } = {}) {
    const next = new Set()
    if (turn) next.add(turn < 0 ? 'ArrowLeft' : 'ArrowRight')
    if (brake) next.add('ArrowDown')
    if (tuck) next.add('ArrowUp')
    for (const key of keys) if (!next.has(key)) {
      await page.keyboard.up(key)
      keys.delete(key)
    }
    for (const key of next) if (!keys.has(key)) {
      await page.keyboard.down(key)
      keys.add(key)
    }
  }
}

export async function downhill(page, route, leg, prefix, options) {
  const { drive, lift } = follow(route, options)
  const steer = steering(page)
  const labels = [], expected = [], transitions = []
  const gateCounts = new Set()
  for (const id of route) {
    const e = graph.edges.get(id)
    if (e.piste && e.sign[1] !== expected.at(-1)) expected.push(e.sign[1])
  }
  let r = await snapshot(page)
  const initial = r.travelled
  const { jump } = options
  let jumped = false
  const target = options.piste ?? lift
  if (options.pin || options.piste) await chooseDestination(page, target)
  let max = 0
  for (let frame = 0; frame < 11000; frame++) {
    assert.equal(r.leg, leg)
    assert.equal(r.boards, leg)
    const edge = graph.edges.get(r.line)
    const labelled = graph.edges.get(r.label)
    assert.equal(r.name, labelled?.sign[1] ?? null, r.line)
    if (labelled) assert.equal(r.colour, labelled.sign[2], r.line)
    if (edge) assert.equal(r.sector, graph.catalog.sectors[edge.sector])
    if (r.gates) {
      assert.equal(edge?.training, true)
      gateCounts.add(r.gates)
    }
    if (r.name && labels.at(-1) !== r.name) {
      labels.push(r.name)
      if (options.piste && r.name === options.piste.name) await shot(page, prefix + '-entrance')
    }
    const { input, deviation, remaining } = drive(r)
    max = Math.max(max, deviation)
    assert.ok(deviation < 14, JSON.stringify(r))
    if (r.prompt === prompt(lift) && remaining < 30) break
    if (!frame && (!leg || options.guide)) {
      const guide = await page.textContent('#guide')
      assert.ok(guide.includes(target.name), prefix + ' expected ' + target.name + ' in ' + guide)
    }
    if (options.album && edge?.sign && !options.album.has(edge.sector) && !r.air && !r.prompt) {
      await steer()
      await photo(page, edge.sector)
      options.album.add(edge.sector)
    }
    if (jump && !jumped && r.line === jump.id && Math.hypot(r.x - jump.x, r.s - jump.s) < r.speed * .55) {
      await page.keyboard.press('Space')
      jumped = true
    }
    await steer(input)
    const before = r
    r = await tick(page)
    if (jumped && r.air && !before.air && r.line === jump.id) await shot(page, prefix + '-jump')
    if (r.gates === '14 / 14 gates' && r.gates !== before.gates) await shot(page, prefix + '-gates')
    if (r.sector !== before.sector) {
      assert.ok(r.travelled > before.travelled && r.time > before.time)
      assert.ok(Math.abs(before.speed - r.speed) < 3)
      assert.ok(Math.hypot(before.x - r.x, before.s - r.s) < 4)
      transitions.push({ from: before.sector, to: r.sector, at: Math.round(r.y), speed: [before.speed, r.speed].map(rounded) })
      await shot(page, prefix + '-crossing-' + transitions.length)
    }
    if (frame % 1000 === 0) console.log(prefix, r.name, remaining, 'm left')
  }
  await steer()
  if (options.strict) {
    assert.deepEqual(labels, expected)
    assert.equal(transitions.length, route.filter((id, i) => i &&
      graph.edges.get(id).sector !== graph.edges.get(route[i - 1]).sector).length)
  }
  const result = {
    labels, transitions, metres: Math.round(r.travelled - initial), maxDeviation: rounded(max),
    gateCounts: [...gateCounts],
    ...await rideLift(page, lift, prefix, options.strict),
  }
  console.log(prefix, result.action, result.metres, result.maxDeviation)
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
    for (const [id, count] of [['deux-arcs', 4], ['grand-tour', 10], ['hideouts', 5]]) {
      await page.locator('[data-badge="' + id + '"] button').click()
      assert.equal(await page.locator('#remaining-list [data-id]').count(), count)
      await shot(page, id)
      await page.click('#remaining-back')
    }
    await page.click('#close-passport')
    await shot(page, 'map')
    await credits(page)
  }
  assert.equal(await page.textContent('#modes [data-run=explore] small'), 'Pistes & lifts')
  const state = await begin(page, ride)
  assert.equal(state.slope, start)
  assert.equal(state.mode, basic ? 'basic' : 'hdr')
  await shot(page, ride + '-start')
  if (photos) await liveMap(page, follow(routes[0]).lift)
  await page.keyboard.press('e')
  assert.equal((await tick(page)).leg, 0)
  const results = []
  for (const [i, route] of routes.entries()) {
    if (photos) await photo(page, route[0].split('/')[0])
    results.push(await downhill(page, route, i, (pin ? start : ride) + '-' + i, { ...options, strict: true }))
  }
  const r = await tick(page, 300)
  assert.equal(r.exit, station(start).exit.id)
  assert.ok(r.travelled > 5000)
  const book = await saved(page)
  assert.ok(book.tour >= 2)
  assert.equal(book.rideMetres[ride], 5000)
  assert.ok(book.rides.includes(ride))
  assert.ok(['arc-1600', 'arc-1800'].every(s => book.photos.includes(s)))
  if (collect) assert.ok(book.stamps.includes('sprint'))
  if (collect) assert.ok(['arc-1600', 'arc-1800'].every(s => book.secrets.includes(s)))
  for (const route of routes) assert.ok(book.lifts.includes(follow(route).lift.id))
  return { state, results, distance: Math.round(r.travelled), book }
}

export async function fullCircuit(page, { ride = 'skis', basic = false } = {}) {
  await page.goto(url + (basic ? '?basic&' : '?') + 'start=cachette')
  await page.waitForSelector('#start')
  if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
  const state = await begin(page, ride)
  const results = []
  const album = new Set((await saved(page))?.photos ?? [])
  for (let i = 1; i < circuit.length; i++) {
    const to = station(circuit[i])
    const route = descent(circuit[i - 1], circuit[i])
    const prefix = ride + '-tour-' + i
    if (route.length) results.push(await downhill(page, route, i - 1, prefix, { album, pin: i === 1, guide: true }))
    else results.push(await rideLift(page, to, prefix))
  }
  const r = await tick(page, 300)
  const book = await saved(page)
  assert.equal(r.exit, station('cachette').exit.id)
  assert.equal(r.leg, circuit.length - 1)
  assert.equal(r.boards, r.leg)
  assert.equal(book.tour, 5)
  assert.ok(r.travelled > 20000)
  assert.deepEqual(new Set(book.photos), new Set(Object.keys(graph.catalog.sectors)))
  for (const id of circuit) assert.ok(book.lifts.includes(station(id).id))
  console.log('Full circuit', ride, r.travelled, r.boards, book.photos)
  return { state, results, distance: Math.round(r.travelled), book }
}
