import assert from 'node:assert/strict'
import test from 'node:test'
import { graph, terrain, course, catalog, survey } from '../tools/mountain.js'
import { station, circuit } from './routes.js'
import { resort, startFrom } from '@nbonamy/3d-snow-sim'
import { rides } from '@nbonamy/3d-snow-sim/rides.js'
import { start, advance } from '@nbonamy/3d-snow-sim/run.js'
import { itinerary, hint } from '@nbonamy/3d-snow-sim/explore/routing.js'
import { loadingSigns } from '@nbonamy/3d-snow-sim/explore/lift-signs.js'
import { boards } from '@nbonamy/3d-snow-sim/explore/wayfinding.js'

const distance = ([x, y], [e, n]) => Math.hypot(x - e, y - n)

test('the winter inventory is exactly 115 named downhill pistes, Tétras and 52 lifts', () => {
  assert.equal(resort.id, 'les-arcs')
  assert.equal(resort.data, resort.id)
  assert.equal(terrain.id, resort.id)
  assert.deepEqual(terrain.origin, [6.81, 45.57])
  assert.deepEqual(rides, ['skis', 'board'])
  assert.deepEqual(catalog.sectors, resort.sectors)
  const totals = {
    'arc-1600': [21, 10], 'arc-1800': [23, 10], 'arc-2000': [40, 18],
    villaroger: [7, 4], 'peisey-vallandry': [25, 10],
  }
  assert.deepEqual(Object.keys(catalog.sectors), Object.keys(totals))
  for (const [sector, counts] of Object.entries(totals)) {
    const entries = group => Object.keys(group).filter(id => id.startsWith(sector + '/'))
    assert.deepEqual([entries(catalog.pistes).length, entries(catalog.lifts).length], counts)
  }
  assert.deepEqual(resort.counts, { pistes: 116, blacks: 17, lifts: 52 })
  assert.deepEqual(Object.keys(catalog.mapPistes), ['arc-1600/spark', 'arc-2000/boarder-bleu', 'arc-2000/boarder-rouge'])
  assert.equal(Object.values(catalog.pistes).filter(p => p.training).length, 1)
  assert.equal(Object.values(catalog.pistes).filter(p => p.colour === 'black').length, 17)
  assert.deepEqual(new Set(Object.keys(catalog.lifts)), new Set(graph.lifts.keys()))
  assert.deepEqual(new Set(resort.starts.map(s => s.lift)), new Set(graph.lifts.keys()))
  assert.equal(startFrom(''), 'cachette')
  assert.equal(startFrom('?start=carreley'), 'carreley')
  for (const row of [...Object.values(survey.lines), ...Object.values(survey.lifts)]) {
    if (row.approximate) assert.ok(row.source.length > 30)
    else {
      assert.match(row.id, /^[0-9a-f]{40}$/)
      assert.ok(row.osm.length)
    }
  }
})

test('all junctions link in both directions and each marked line meets its visit distance', () => {
  const first = graph.lifts.get('arc-1600/ts-cachette').to
  for (const node of graph.nodes.values()) {
    if (node === first) continue
    assert.ok(itinerary(first, node).length && itinerary(node, first).length, node.id)
  }
  const eligible = new Set()
  for (const e of graph.edges.values()) {
    if (e.piste) {
      const goal = graph.pistes[e.piste].visitMetres ?? 100
      assert.ok(goal > 0 && goal <= 100)
      if (e.length >= goal) eligible.add(e.piste)
      assert.ok(e.drop > -1, e.id + ' climbs ' + -e.drop)
    }
    for (let d = 0; d < e.length; d += 4) {
      const p = e.at(d)
      const h = course.ground(p.e, p.n)
      assert.ok(h > 780 && h < 3230, e.id)
      assert.ok(graph.locate(p.e, p.n).distance < .01, e.id)
    }
  }
  assert.deepEqual(eligible, new Set(Object.keys(graph.pistes)))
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

test('after choosing Grizzly once, the guide carries the tour through to Cachette', () => {
  for (const [edge, id] of Object.entries(resort.liftHints)) {
    assert.ok(graph.edges.has(edge) && graph.lifts.has(id), edge)
  }
  for (let i = 1; i < circuit.length - 1; i++) {
    const { exit, to } = station(circuit[i])
    const next = station(circuit[i + 1])
    if (to.lifts.includes(next)) continue
    const suggested = hint(graph, exit)
    assert.equal(suggested?.id, next.id, exit.id)
    assert.ok(itinerary(exit.to, next.from).every(e => e.segments), exit.id)
  }
})

test('every start uses its surveyed lift and every loading area chooses the right direction', () => {
  const signs = loadingSigns(graph, course.ground)
  assert.equal(signs.length, 57)
  assert.equal(graph.queues.length, 57)
  for (const s of resort.starts) {
    const { exit, type, to, name, rise } = graph.lifts.get(s.lift)
    assert.equal(startFrom('?start=' + s.id), s.id)
    assert.equal(s.departure, exit.id)
    assert.equal(s.type, type)
    assert.equal(s.name, name)
    if (exit.sign) assert.equal(s.piste, exit.sign[1])
    assert.equal(s.altitude, Math.round(to.height))
    assert.equal(s.resort, resort.sectors[s.lift.split('/')[0]])
    assert.ok(rise > 0, name)
  }
  for (const queue of graph.queues) {
    const { from, to, points, exit, id } = queue
    const base = graph.lifts.get(id)
    assert.equal(base.number, queue.number)
    assert.ok(distance(from.point, points[0]) <= 26, from.id)
    assert.ok(distance(to.point, points.at(-1)) <= 48, to.id)
    assert.ok(distance(from.point, points[0]) >= 5, from.id)
    assert.ok(signs.some(p => p.lift === queue), id)
    for (const preferred of [undefined, id]) {
      const located = graph.boarding(...from.point, preferred)
      assert.equal(located?.id, id)
      assert.equal(located?.from.id, from.id)
      assert.equal(located?.exit.id, exit.id)
    }
    for (const ride of rides) {
      const r = start('explore', course, ride)
      advance(r, { lift: queue.number })
      assert.equal(r.leg, 0)
      ;[r.x, r.s] = from.point
      r.air = 0
      advance(r, { lift: queue.number })
      assert.equal(r.leg, 1)
      assert.equal(r.exit, exit.id)
      assert.equal(r.label, exit.sign ? exit.id : '')
      assert.equal(r.y, course.ground(...to.point))
      const q = exit.at(22)
      assert.ok(Math.cos(r.heading - Math.atan2(q.e - r.x, q.n - r.s)) > .999)
    }
  }
})
