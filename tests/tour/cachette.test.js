import '../../src/setup.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { resort } from '@nbonamy/3d-snow-sim'
import { buildTour, decode } from '@nbonamy/3d-snow-sim/tour/course.js'
import { courseFor } from '@nbonamy/3d-snow-sim/tour/index.js'
import { advance, start } from '@nbonamy/3d-snow-sim/run.js'
import { rides } from '@nbonamy/3d-snow-sim/rides.js'
import { tour } from '../../src/tour/runs.js'
import { pin } from '../../src/projection.js'
import { competition } from '../../tools/tour/map.js'
import { graph, json, survey, terrain } from '../../tools/mountain.js'
import { drive } from './controller.js'

const setup = tour['cachette-race']
const asset = path => readFileSync(new URL('../../public/' + path, import.meta.url))
const data = decode(gunzipSync(asset(setup.terrain)))
const build = mode => buildTour(data, mode, setup)

test('the classic picker and local loader distinguish the course from the Cachette lift start', async t => {
  assert.equal(resort.classic, setup.id)
  assert.ok(resort.starts.some(start => start.id === 'cachette' && start.lift === 'arc-1600/ts-cachette'))
  assert.ok(!resort.starts.some(start => start.id === setup.id))
  const fetch = t.mock.method(globalThis, 'fetch', async path => {
    assert.equal(path, setup.terrain)
    return new Response(asset(path))
  })
  for (const mode of ['race', 'freeride', 'freestyle']) {
    assert.equal((await courseFor(setup.id, mode)).id, setup.id)
  }
  assert.equal(fetch.mock.callCount(), 1)
  assert.deepEqual(json('overview')[setup.id], competition())
})

test('the Cachette course stays on the surveyed red and the shared Arc 1600 snow front', () => {
  const c = build('freeride')
  assert.equal(c.id, setup.id)
  assert.equal(c.finish, setup.finish)
  assert.ok(c.finish > 1500 && data.runout >= 90)
  assert.equal(Math.round(c.height(0, 0)), setup.altitude)
  assert.equal(Math.round(c.height(c.centre(c.finish), c.finish)), 1659)
  assert.deepEqual(data.stations[0].slice(0, 2), survey.lines.d16e98.points[5])
  assert.deepEqual(data.stations.at(-1).slice(0, 2), survey.lines['740757'].points[21])
  const piste = ['arc-1600/cachette-high', 'arc-1600/cachette-low', 'arc-1600/front'].map(id => graph.edges.get(id))
  for (let s = 0; s <= c.finish + data.runout; s += 3) {
    const { e, n } = c.world(c.centre(s), s)
    assert.ok(piste.some(edge => edge.segments.some(seg => {
      const t = Math.max(0, Math.min(seg.size, (e - seg.e) * seg.de + (n - seg.n) * seg.dn))
      return Math.hypot(e - seg.e - t * seg.de, n - seg.n - t * seg.dn) < 3
    })), 'leaves the survey at ' + s)
    assert.ok(Math.abs(c.height(c.centre(s), s) - terrain.sample(e, n)) < 1)
    assert.ok(c.terrain.sample(e, n, true) < -.8, 'trees in lane at ' + s)
    if (s <= c.finish) for (const side of [-1, 1]) {
      const shoulder = c.world(c.centre(s) + side * c.width(s, side), s)
      assert.ok(shoulder.scale > .5, 'folded turn at ' + s)
      assert.ok(c.terrain.sample(shoulder.e, shoulder.n, true) <= 0, 'trees on shoulder at ' + s)
    }
  }
  const route = competition()
  assert.deepEqual(route[0], setup.at)
  const { e, n } = c.world(c.centre(c.finish), c.finish)
  const [east, north] = survey.lines['740757'].points[18]
  assert.ok(Math.hypot(e - east, n - north) < 1)
  assert.deepEqual(route.at(-1), pin(e, n, c.ground(e, n)))
  assert.equal(asset(setup.texture).toString('ascii', 8, 12), 'WEBP')
})

test('the game marks the active race or freestyle course on the same snow', () => {
  const free = build('freeride'), race = build('race'), park = build('freestyle')
  assert.equal(free.gates.length + park.gates.length, 0)
  assert.equal(race.gates.length, 29)
  assert.equal(race.hazards.filter(h => h.type === 'tower').length, 2)
  assert.deepEqual(data.lifts.find(l => l.name === 'Cachette').points, survey.lifts.bc2764.points)
  for (const g of race.gates) {
    assert.ok(Math.abs(g.x - race.centre(g.s)) + 4 < race.width(g.s))
    assert.ok(race.hazards.every(h => Math.hypot(h.s - g.s, h.x - g.x) > h.radius + 6))
  }
  const lips = park.jumps.filter(j => !j.roller)
  assert.equal(lips.length, setup.park.length)
  for (const j of lips) {
    assert.ok(Math.abs(j.x - park.centre(j.s)) + j.radius < park.width(j.s))
    assert.ok(park.hazards.every(h => Math.hypot(h.s - j.s, h.x - j.x) > h.radius + j.radius + 5))
    assert.equal(free.height(j.x, j.s), race.height(j.x, j.s))
    assert.ok(Math.abs(park.height(j.x, j.s) - free.height(j.x, j.s) - j.rise) < .001)
  }
})

for (const ride of rides) for (const mode of ['freeride', 'race', 'freestyle']) {
  test('Arc 1600 ' + mode + ' reaches the arch with keyboard input on ' + ride, () => {
    const c = build(mode)
    const r = start(mode, c, ride)
    while (!r.finished && r.time < 100) {
      const input = drive(r)
      for (let i = 0; i < 12 && !r.finished; i++) {
        advance(r, input)
        assert.ok(!r.blocked && Math.abs(r.x - c.centre(r.s)) < c.width(r.s))
      }
    }
    assert.ok(r.finished)
    assert.equal(r.s, c.finish)
    if (mode === 'race') assert.equal(r.hits, c.gates.length)
    if (mode === 'freestyle') {
      assert.equal(r.landings, setup.park.length)
      assert.ok(r.points > 0)
    }
  })
}
