import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog, graph, course, survey } from './mountain.js'
import area from '../src/area.js'
import { pin } from '../src/projection.js'

const { pistes, lifts } = catalog
assert.deepEqual(area.counts, {
  pistes: Object.keys(pistes).length,
  blacks: Object.values(pistes).filter(p => p.colour === 'black').length,
  lifts: Object.keys(lifts).length,
})
assert.deepEqual(area.sectors, catalog.sectors)
function plot([e, n]) {
  const pos = pin(e, n, course.ground(e, n))
  assert.ok(pos.every(v => v > 0 && v < 10000), 'Map edge clips the route')
  return pos
}

const atlas = { pistes: [], lifts: [] }
for (const e of graph.edges.values()) {
  if (e.piste) atlas.pistes.push([e.piste, e.sign[2], e.points.map(plot)])
}
for (const lift of graph.lifts.values()) {
  const { id, name, type, to, exit } = lift
  const start = area.starts.find(s => s.lift === id)
  assert.equal(start.departure, exit.id)
  assert.equal(start.name, name)
  assert.equal(start.type, type)
  assert.equal(area.installations.detachable[name], survey.lifts[lifts[id].source].seats)
  assert.equal(start.altitude, Math.round(to.height))
  assert.deepEqual(start.at, plot(to.point), name + ' pin moved')
  atlas.lifts.push([id, lift.points.map(plot)])
}
assert.deepEqual(new Set(atlas.pistes.map(([id]) => id)), new Set(Object.keys(pistes)))
assert.deepEqual(new Set(atlas.lifts.map(([id]) => id)), new Set(Object.keys(lifts)))
const path = new URL('../public/les-arcs/overview.json', import.meta.url)
const json = JSON.stringify(atlas) + '\n'
if (process.argv.includes('--check')) {
  assert.ok(readFileSync(path, 'utf8') === json, 'Run npm run map to refresh the overlays')
} else writeFileSync(path, json)
