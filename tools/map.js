import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog, graph, course, survey } from './mountain.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'
import { competition } from './tour/map.js'
import { pin } from '../src/projection.js'

const { sectors, pistes, lifts } = catalog
const counts = {
  pistes: Object.keys(pistes).length,
  blacks: Object.values(pistes).filter(p => p.colour === 'black').length,
  lifts: Object.keys(lifts).length,
}
function plot([e, n]) {
  const pos = pin(e, n, course.ground(e, n))
  assert.ok(pos.every(v => v > 0 && v < 10000), 'Map edge clips the route ' + [e, n, ...pos])
  return pos
}

const atlas = { pistes: [], lifts: [], 'cachette-race': competition() }
for (const e of graph.edges.values()) {
  if (e.piste) atlas.pistes.push([e.piste, e.sign[2], e.points.map(plot)])
}
const starts = []
const installations = {
  fixed: {}, detachable: {}, custom: [],
  cabins: {
    'Transarc 1': 'graphite', 'Transarc 2': 'graphite', Villaroger: 'graphite',
    Vallandry: 'graphite', Villards: 'white', Varet: 'red', 'Aiguille Rouge': 'red', Cabriolet: 'white',
  },
}
// Some stations face a transfer apron. Describe the next landmark or
// onward connection without assigning a piste name to unmarked snow.
const connections = {
  tommelet: 'Front de neige', dahu: 'Traversée 1', 'transarc-1': 'Col du Grand Renard',
  'transarc-2': 'Col de la Chal', vagere: 'Arpette 3', varet: 'Aiguille Rouge',
  marmottes: 'Chalets', 'lac-des-combes': 'Lac des Combes', rhodos: 'Arc 2000',
  'fil-plan-vert': 'Edelweiss', cabriolet: 'Arc 2000', villaroger: 'Les Lys',
  televillage: 'Plan Peisey', peisey: 'Cabri',
}
for (const lift of graph.lifts.values()) {
  const { id, name, type, to, exit } = lift
  const [sector, slug] = id.split('/')
  const key = slug.replace(/^(ts|tc|tk|tp)-/, '')
  const piste = exit.sign?.[1] ?? connections[key]
  assert.ok(piste, 'Missing station connection ' + id)
  starts.push({
    id: key, name, resort: sectors[sector], altitude: Math.round(to.height), departure: exit.id,
    piste, at: plot(to.point), lift: id, type,
  })
  if (type === 'chair_lift') {
    const { seats } = survey.lifts[lifts[id].source]
    assert.equal(seats, lifts[id].seats)
    installations[lifts[id].fixed ? 'fixed' : 'detachable'][name] = seats
  }
  if (type === 'funicular') installations.custom.push(id)
  atlas.lifts.push([id, lift.points.map(plot)])
}
assert.deepEqual(new Set(atlas.pistes.map(([id]) => id)), new Set(Object.keys(graph.pistes)))
assert.deepEqual(new Set(atlas.lifts.map(([id]) => id)), new Set(Object.keys(lifts)))
assert.equal(new Set(starts.map(s => s.id)).size, counts.lifts)
function save(file, value, pretty = false) {
  const path = new URL('../' + file, import.meta.url)
  const json = JSON.stringify(value, null, pretty ? 2 : 0) + '\n'
  if (process.argv.includes('--check')) {
    assert.ok(readFileSync(path, 'utf8') === json, 'Run npm run map to refresh ' + file)
  } else writeFileSync(path, json)
}
const hints = {}
for (const item of treasures(graph).all) {
  hints[item.id] = [item.edge.sign[1], Math.round(course.ground(item.x, item.s))]
}
save('src/domain.json', { sectors, counts, starts, installations, hints }, true)
save('public/les-arcs/overview.json', atlas)
