import test from 'node:test'
import assert from 'node:assert/strict'
import { graph, terrain, survey, course, json } from '../tools/mountain.js'
import { resort } from '@nbonamy/3d-snow-sim'
import { visiblePeaks } from '@nbonamy/3d-snow-sim/explore/peaks.js'
import { pin } from '../src/projection.js'

test('all marked geometry comes from the same Les Arcs survey', () => {
  assert.equal(survey.area, 'dec537b602584db89d89ab114a619f1ae356398e')
  assert.deepEqual(survey.origin, terrain.origin)
  const segments = new Set()
  for (const { points } of Object.values(survey.lines)) {
    for (let i = 1; i < points.length; i++) {
      segments.add(points[i - 1] + ' ' + points[i])
      segments.add(points[i] + ' ' + points[i - 1])
    }
  }
  const crossing = graph.nodes.get('hub/belvedere-arpette')
  assert.deepEqual(crossing.point, survey.lines['47503c'].points[63])
  assert.deepEqual(crossing.point, survey.lines.a1f373.points[95])
  const terminals = new Set(graph.queues.flatMap(l => [l.from, l.to]))
  for (const edge of graph.edges.values()) {
    if (!edge.piste) continue
    for (let i = 1; i < edge.points.length; i++) {
      if (segments.has(edge.points[i - 1] + ' ' + edge.points[i])) continue
      // Only the first or last span of a station approach may move to
      // the snow beside the lift instead of ending under its machinery.
      const offset = (i === 1 && terminals.has(edge.from)) ||
        (i === edge.points.length - 1 && terminals.has(edge.to))
      assert.ok(offset, edge.id + ' segment ' + i)
    }
  }
  for (const lift of graph.lifts.values()) {
    const row = survey.lifts[graph.catalog.lifts[lift.id].source]
    if (row.type === 'chair_lift') {
      const kind = graph.catalog.lifts[lift.id].fixed ? 'fixed' : 'detachable'
      assert.equal(resort.installations[kind][lift.name], row.seats)
    }
    assert.deepEqual(lift.points, row.points)
    assert.equal(row.type, lift.type)
  }
})

test('the 4 m terrain matches the archived line elevations', () => {
  assert.deepEqual(terrain.levels.map(l => l.step), [4, 32, 128])
  const [west, south, east, north] = terrain.bounds
  const errors = []
  for (const line of [...Object.values(survey.lines), ...Object.values(survey.lifts)]) {
    if (!line.approximate) assert.equal(line.elevations.length, line.points.length)
    for (const [i, [x, y]] of line.points.entries()) {
      assert.ok(x > west && x < east && y > south && y < north)
      if (line.approximate) continue
      const delta = Math.abs(terrain.sample(x, y) - line.elevations[i])
      assert.ok(delta < (line === survey.lines.c07ccc ? 7 : 3), line.id + '/' + i + ' differs by ' + delta + ' m')
      errors.push(delta)
    }
  }
  assert.ok(errors.length > 6700)
  assert.ok(errors.sort((a, b) => a - b)[Math.floor(errors.length * .95)] < 1.1)
})

test('both maps use the same positions and colours as the snow surface', () => {
  const overview = json('overview')
  const plot = ([e, n]) => pin(e, n, course.ground(e, n))
  const paths = [...graph.edges.values()].filter(e => e.sign)
  assert.deepEqual(overview.pistes, paths.map(e => [e.piste, e.sign[2], e.points.map(plot)]))
  assert.deepEqual(overview.lifts, [...graph.lifts.values()].map(l => [l.id, l.points.map(plot)]))
  for (const s of resort.starts) {
    const top = graph.lifts.get(s.lift).to
    assert.deepEqual(s.at, plot(top.point))
    if (graph.lifts.get(s.lift).exit.sign) assert.ok(overview.pistes.some(([, , pts]) => String(pts[0]) === String(s.at)))
  }
})

test('the valley contains both roads and streams, with buildings clear of the pistes', () => {
  assert.ok(terrain.blocks.length > 2400)
  for (const { x, y } of terrain.blocks) {
    const pos = graph.locate(x, y)
    if (pos) assert.ok(pos.distance > pos.edge.width / 2 + 8)
  }
  let streets = 0, streams = 0
  const [west, south, east, north] = terrain.bounds
  for (let x = west; x < east; x += 8) for (let y = south; y < north; y += 8) {
    const ground = terrain.floor(x, y)
    if (ground > .2) streets++
    if (ground < -.2) streams++
  }
  assert.ok(streets > 0 && streams > 0)
})

test('the mountain skyline includes Mont Blanc and the ridge from Arpette to Aiguille Rouge', () => {
  for (const peak of course.terrain.peaks) assert.ok(Math.abs(peak.altitude - peak.height) < 7, peak.name)
  const seen = new Set()
  let montBlanc = 0
  for (const { name, to } of graph.lifts.values()) {
    const view = visiblePeaks(course.terrain, ...to.point, to.height + 2.5)
    for (const peak of view) seen.add(peak.name)
    const summit = view.find(p => p.name === 'Mont Blanc')
    if (summit) {
      montBlanc++
      assert.ok(summit.distance > 24000 && summit.distance < 34000, name)
    }
    if (['Arpette', 'Cachette', 'Carreley', 'Mont-Blanc'].includes(name)) assert.ok(summit, name)
    if (name === 'Arpette') assert.ok(view.some(p => p.name === 'Aiguille Rouge'))
    if (name === 'Carreley') assert.ok(view.some(p => p.name === 'Mont Pourri'))
  }
  assert.ok(montBlanc >= 45)
  assert.equal(course.terrain.peaks.length, 34)
  assert.deepEqual(course.terrain.peaks.filter(p => !seen.has(p.name)).map(p => p.name), [])
})
