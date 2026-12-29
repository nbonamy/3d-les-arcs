import assert from 'node:assert/strict'
import { course, graph } from '../../tools/mountain.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'
import { station, descent, follow, slalom, viaEdge } from '../routes.js'
import { downhill, rideLift, saved, steering } from './lap.js'
import { begin, shot, tick, url } from './harness.js'

async function approachTerrace(page) {
  const top = station('vallandry')
  const { restaurant } = graph
  const path = descent(top, restaurant, top.exit.id)
  const { drive } = follow([...path, ...descent({ to: restaurant.from }, 'vallandry')])
  const steer = steering(page)
  let r = await teleport(page, top)
  const distance = r.travelled
  for (let frame = 0; frame < 450 && !r.prompt; frame++) {
    await steer(drive(r).input)
    r = await tick(page)
  }
  await steer()
  assert.equal(r.prompt, 'Lunch at ' + restaurant.name)
  assert.ok(r.travelled - distance > 140)
  await shot(page, 'terrace')
  return Math.round(r.travelled - distance)
}

async function teleport(page, lift) {
  await page.keyboard.press('l')
  await tick(page)
  await page.click('#map-teleport')
  await page.click('#show-lifts')
  const row = page.locator('#lift-list [data-lift="' + lift.id + '"]')
  assert.equal(await row.count(), 1)
  await row.click()
  return tick(page, 34)
}

export async function parks(page) {
  const results = []
  for (const [id, piste] of Object.entries(graph.catalog.mapPistes)) {
    const { from, route } = viaEdge(graph.edges.get(id))
    const start = id === 'arc-1600/spark' ? 'snowpark' : 'transarc-2'
    assert.equal(from, station(start))
    if (results.length) await page.clock.resume()
    await page.goto(url + '?basic&start=' + start)
    await page.waitForSelector('#start')
    if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
    await begin(page, 'board')
    const destination = course.travel.pistes.find(item => item.id === id)
    const jump = treasures(graph).all.find(p => p.id === id && p.jump)
    assert.ok(jump)
    const result = await downhill(page, route, 0, id.split('/')[1], { piste: destination, jump })
    assert.ok(result.labels.includes(piste.name), result.labels.join(', '))
    assert.equal(result.action, start === 'snowpark' ? 'Take Snowpark' : 'Take Arcabulle')
    await tick(page, 300)
    const book = await saved(page)
    assert.ok(!book.pistes.includes(id))
    assert.ok(book.stars.includes(id), 'Missing jump star on ' + id)
    results.push(result)
  }
  return results
}

export async function stadium(page) {
  const training = slalom()
  const { from, route } = viaEdge(training.edge)
  assert.equal(from, station('charmettoger'))
  await page.goto(url + '?basic&start=charmettoger')
  await page.waitForSelector('#start')
  if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
  await begin(page, 'skis')
  const piste = course.travel.pistes.find(item => item.id === training.edge.piste)
  const result = await downhill(page, route, 0, 'tetras', { ...training, piste })
  assert.equal(result.action, 'Take Charmettoger')
  assert.deepEqual(result.gateCounts, Array.from({ length: 15 }, (_, i) => i + ' / 14 gates'))
  await tick(page, 300)
  const book = await saved(page)
  assert.equal(book.tetras, 14)
  assert.ok(book.pistes.includes(piste.id))
  return { ...result, gates: book.tetras }
}

export async function activities(page) {
  await page.goto(url + '?basic&start=funiculaire')
  await page.waitForSelector('#start')
  if (await page.isVisible('#welcome-map')) await page.click('#welcome-map')
  await begin(page, 'skis')
  const granges = graph.queues.find(q => q.from.id === 'arc-1600/les-granges')
  const runs = descent('funiculaire', granges)
  const trips = [await downhill(page, runs, 0, 'les-granges', {})]
  for (const id of ['funiculaire', 'televillage', 'dahu', 'cabriolet']) {
    const lift = station(id)
    if (id !== 'funiculaire') await teleport(page, lift)
    const reverse = lift.to.lifts.find(q => q.id === lift.id)
    trips.push(await rideLift(page, reverse, id + '-down'))
    trips.push(await rideLift(page, lift, id + '-up'))
    const s = await tick(page, 300)
    assert.equal(s.boards, trips.length)
    const record = await saved(page)
    assert.equal(record.lifts.filter(key => key === lift.id).length, 1)
    console.log(id, s.boards, 'trips')
  }
  const approach = await approachTerrace(page)
  const { restaurant } = graph
  await page.keyboard.press('e')
  await tick(page)
  await page.waitForSelector('#lunch[open]')
  await shot(page, 'lunch')
  // Test the painted words as click targets, not just keyboard shortcuts.
  for (const [i, dish] of restaurant.dishes.entries()) {
    if (i) await page.click('#order')
    const rect = await page.locator('#ardoise').boundingBox()
    await page.mouse.click(rect.x + rect.width * .42, rect.y + rect.height * (.30 + .092 * i))
    await tick(page)
    assert.equal(await page.textContent('#dish-name'), dish)
    assert.equal(await page.getAttribute('#dish', 'aria-label'), dish)
    await shot(page, 'plate-' + i)
  }
  await page.click('#leave-table')
  let r = await tick(page, 300)
  assert.ok((await saved(page)).stamps.includes('lunch'))
  assert.equal(r.line, restaurant.exit.id)

  r = await teleport(page, station('aiguille-rouge'))
  assert.equal(r.prompt, 'Hike to Aiguille Rouge')
  await page.keyboard.press('e')
  r = await tick(page, 34)
  assert.equal(r.exit, graph.hike.id)
  assert.equal(r.boards, trips.length)
  await shot(page, 'summit')
  for (let i = 0; i < 80 && !r.name; i++) r = await tick(page)
  assert.equal(r.name, 'Aiguille Rouge')
  await tick(page, 300)
  assert.ok((await saved(page)).stamps.includes('aiguille-summit'))
  await page.keyboard.press('v')
  await tick(page, 300)
  assert.ok(await page.isVisible('#lookout[open]'))
  const peaks = await page.locator('#skyline strong').allTextContents()
  assert.ok(peaks.includes('Mont Blanc'), peaks.join(', '))
  await page.click('#peak-right')
  await tick(page, 900)
  await shot(page, 'panorama')
  await page.keyboard.press('v')
  await tick(page)
  return { trips, approach, dishes: restaurant.dishes, hike: r.name, peaks }
}
