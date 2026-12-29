import assert from 'node:assert/strict'
import test from 'node:test'
import { graph, terrain, course, catalog, survey } from '../tools/mountain.js'
import { resort, startFrom } from '@nbonamy/3d-snow-sim'
import { rides } from '@nbonamy/3d-snow-sim/rides.js'
import { start, advance } from '@nbonamy/3d-snow-sim/run.js'
import { itinerary, hint } from '@nbonamy/3d-snow-sim/explore/routing.js'
import { loadingSigns } from '@nbonamy/3d-snow-sim/explore/lift-signs.js'
import { boards } from '@nbonamy/3d-snow-sim/explore/wayfinding.js'

const distance = ([x, y], [e, n]) => Math.hypot(x - e, y - n)

test('Les Arcs has one survey, two sectors and its own inventory', () => {
  assert.equal(resort.id, 'les-arcs')
  assert.equal(resort.data, resort.id)
  assert.equal(terrain.id, resort.id)
  assert.deepEqual(terrain.origin, [6.81, 45.57])
  assert.deepEqual(rides, ['skis', 'board'])
  assert.deepEqual(resort.sectors, { 'arc-1600': 'Arc 1600', 'arc-1800': 'Arc 1800' })
  assert.deepEqual(catalog.sectors, resort.sectors)
  const pistes = Object.values(catalog.pistes)
  assert.equal(new Set(pistes.map(p => p.name)).size, pistes.length)
  assert.equal(new Set([...graph.lifts.values()].map(l => l.name)).size, graph.lifts.size)
  assert.deepEqual(resort.counts, {
    pistes: pistes.length, blacks: pistes.filter(p => p.colour === 'black').length, lifts: graph.lifts.size,
  })
  assert.deepEqual(new Set(Object.keys(catalog.lifts)), new Set(graph.lifts.keys()))
  assert.deepEqual(new Set(resort.starts.map(s => s.lift)), new Set(graph.lifts.keys()))
  assert.equal(startFrom(''), 'cachette')
  assert.equal(startFrom('?start=carreley'), 'carreley')
  for (const row of [...Object.values(survey.lines), ...Object.values(survey.lifts)]) {
    assert.match(row.id, /^[0-9a-f]{40}$/)
    assert.ok(row.osm.length)
  }
})

test('all pistes connect a lift exit to a queue and can earn 100 m of credit', () => {
  const first = graph.lifts.get('arc-1600/ts-cachette').to
  for (const node of graph.nodes.values()) {
    if (node === first) continue
    assert.ok(itinerary(first, node).length && itinerary(node, first).length, node.id)
  }
  const eligible = new Set()
  for (const e of graph.edges.values()) {
    if (e.length >= 100 && e.piste) eligible.add(e.piste)
    assert.ok(e.drop > -1, e.id + ' climbs ' + -e.drop)
    for (let d = 0; d < e.length; d += 4) {
      const p = e.at(d)
      const h = course.ground(p.e, p.n)
      assert.ok(h > 1600 && h < 2430, e.id)
      assert.ok(graph.locate(p.e, p.n).distance < .01, e.id)
    }
  }
  assert.deepEqual(eligible, new Set(Object.keys(catalog.pistes)))
})

test('the two continuous routes meet at the same snow and point towards opposite bases', () => {
  const crossing = graph.nodes.get('hub/belvedere-arpette')
  assert.equal(crossing.in.length, 2)
  assert.equal(crossing.out.length, 2)
  assert.ok(Math.abs(crossing.height - 2070) < 3)
  for (const [a, b] of [['arc-1600/ts-cachette', 'arc-1800/ts-carreley'], ['arc-1800/ts-carreley', 'arc-1600/ts-cachette']]) {
    const { exit } = graph.lifts.get(a)
    const target = graph.lifts.get(b)
    assert.equal(hint(graph, exit), target)
    const path = [exit, ...itinerary(exit.to, target.from)]
    assert.ok(path.some(e => e.to === crossing))
    assert.ok(path.every(e => e.segments), 'the next chair is reachable on snow')
    assert.ok(path.reduce((m, e) => m + e.length, 0) > 2000)
  }
  const signs = boards(graph, course.ground).filter(b => b.edge.to === crossing)
  assert.equal(signs.length, 2)
  for (const { blades } of signs) assert.deepEqual(new Set(blades.map(b => b.name)), new Set(['Arpette 1', 'Belvédère 2']))
})

test('chairs have clear loading signs, deliberate boarding and downhill departures', () => {
  const signs = loadingSigns(graph, course.ground)
  assert.equal(signs.length, graph.lifts.size)
  for (const s of resort.starts) {
    const lift = graph.lifts.get(s.lift)
    const { from, to, points, exit, id } = lift
    assert.equal(s.departure, exit.id)
    assert.equal(s.name, lift.name)
    assert.equal(s.piste, exit.sign[1])
    assert.equal(s.altitude, Math.round(to.height))
    assert.equal(s.resort, resort.sectors[id.split('/')[0]])
    assert.ok(lift.rise > 360, id)
    assert.ok(distance(from.point, points[0]) >= 12, id)
    assert.ok(distance(to.point, points.at(-1)) >= 17, id)
    assert.equal(graph.boarding(...from.point), lift)
    assert.equal(graph.boarding(...to.point), null)
    const sign = signs.find(p => p.lift === lift)
    assert.ok(distance([sign.e, sign.n], points[0]) > 7)
    for (let d = 0; d <= 45; d++) {
      const ahead = exit.at(d)
      assert.ok(distance([ahead.e, ahead.n], points.at(-1)) > 14, id)
      for (const incoming of from.in) {
        const q = incoming.at(incoming.length - d)
        assert.ok(distance([q.e, q.n], points[0]) >= 11, incoming.id)
      }
    }
    const p = exit.at(45)
    assert.ok(course.ground(p.e, p.n) < to.height, id)
    for (const ride of rides) {
      const r = start('explore', course, ride)
      advance(r, { lift: lift.number })
      assert.equal(r.leg, 0)
      ;[r.x, r.s] = from.point
      r.air = 0
      advance(r, { lift: lift.number })
      assert.equal(r.leg, 1)
      assert.equal(r.exit, s.departure)
      assert.equal(r.label, exit.id)
      assert.equal(r.y, course.ground(...to.point))
      const q = exit.at(22)
      assert.ok(Math.cos(r.heading - Math.atan2(q.e - r.x, q.n - r.s)) > .999)
    }
  }
})
