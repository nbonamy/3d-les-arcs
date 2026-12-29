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
    for (let i = 1; i < points.length; i++) segments.add(points[i - 1] + ' ' + points[i])
  }
  const crossing = graph.nodes.get('hub/belvedere-arpette')
  assert.deepEqual(crossing.point, survey.lines.arpette.points[63])
  assert.deepEqual(crossing.point, survey.lines.belvedere.points[95])
  for (const edge of graph.edges.values()) {
    if (!edge.piste) {
      assert.equal(edge.to.lifts.length, 1)
      assert.ok(edge.length < 75)
      continue
    }
    for (let i = 1; i < edge.points.length; i++) {
      assert.ok(segments.has(edge.points[i - 1] + ' ' + edge.points[i]), edge.id + ' segment ' + i)
    }
  }
  for (const lift of graph.lifts.values()) {
    const row = survey.lifts[graph.catalog.lifts[lift.id].source]
    assert.equal(resort.installations.detachable[lift.name], row.seats)
    assert.deepEqual(lift.points, row.points)
    assert.equal(row.type, 'chair_lift')
  }
})

test('the 4 m terrain matches the archived line elevations', () => {
  assert.deepEqual(terrain.levels.map(l => l.step), [4, 32, 128])
  const [west, south, east, north] = terrain.bounds
  const errors = []
  for (const line of [...Object.values(survey.lines), ...Object.values(survey.lifts)]) {
    assert.equal(line.elevations.length, line.points.length)
    for (const [i, [x, y]] of line.points.entries()) {
      assert.ok(x > west && x < east && y > south && y < north)
      const delta = Math.abs(terrain.sample(x, y) - line.elevations[i])
      assert.ok(delta < 2, line.id + '/' + i + ' differs by ' + delta + ' m')
      errors.push(delta)
    }
  }
  assert.equal(errors.length, 729)
  assert.ok(errors.sort((a, b) => a - b)[Math.floor(errors.length * .95)] < 1)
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
    assert.ok(overview.pistes.some(([, , pts]) => String(pts[0]) === String(s.at)))
  }
})

test('the valley contains both roads and streams, with buildings clear of the pistes', () => {
  assert.ok(terrain.blocks.length > 250)
  for (const { x, y } of terrain.blocks) {
    const pos = graph.locate(x, y)
    if (pos) assert.ok(pos.distance > pos.edge.width / 2 + 8)
  }
  let streets = 0, streams = 0
  for (let x = -3072; x < 1024; x += 8) for (let y = -1024; y < 3840; y += 8) {
    const ground = terrain.floor(x, y)
    if (ground > .2) streets++
    if (ground < -.2) streams++
  }
  assert.ok(streets > 0 && streams > 0)
})

test('Mont Blanc is visible at the four starts and Arpette looks across to Aiguille Rouge', () => {
  for (const peak of course.terrain.peaks) assert.ok(Math.abs(peak.altitude - peak.height) < 7, peak.name)
  for (const { name, to } of graph.lifts.values()) {
    const view = visiblePeaks(course.terrain, ...to.point, to.height + 2.5)
    const summit = view.find(p => p.name === 'Mont Blanc')
    assert.ok(summit && summit.distance > 26000 && summit.distance < 30500, name)
    assert.ok(summit.heading > 0 && summit.heading < .2)
    if (name === 'Arpette') assert.ok(view.some(p => p.name === 'Aiguille Rouge'))
    if (name === 'Carreley') assert.ok(view.some(p => p.name === 'Mont Pourri'))
  }
})
