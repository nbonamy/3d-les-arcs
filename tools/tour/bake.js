import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { catalog, graph, survey, terrain } from '../mountain.js'
import { tour } from '../../src/tour/runs.js'
import { relief } from './relief.js'

const settings = tour['cachette-race']
const high = graph.edges.get('arc-1600/cachette-high')
const low = graph.edges.get('arc-1600/cachette-low')
const front = graph.edges.get('arc-1600/front')
const start = high.segments[5].s
const bend = high.length - start, merge = bend + low.length
const finish = Math.round(merge + front.segments[5].s)
const extent = Math.round(merge + front.length)
assert.equal(settings.finish, finish)
assert.equal(settings.signs[1][0], Math.round(merge))

// Race from the lip below the chair apron to the 1,659 m contour. The
// start, the red/blue confluence and the arch are vertices of the survey.
function measured(s) {
  if (s < bend) return high.at(start + s)
  if (s < merge) return low.at(s - bend)
  if (s >= extent) return front.at(front.length)
  return front.at(s - merge)
}

// Round isolated sharp corners over a few ski lengths. Preserve the timing
// marks and give the rider a smooth local bearing through the surveyed bends.
function smooth(s) {
  const p = measured(s)
  let e = 0, n = 0, total = 0
  for (let i = -36; i <= 36; i += 2) {
    const near = measured(s + i)
    const weight = Math.exp(-.5 * (i / 13) ** 2)
    e += near.e * weight
    n += near.n * weight
    total += weight
  }
  const t = Math.min(1, s / 35, Math.abs(s - finish) / 35, (extent - s) / 35)
  const f = t * t * (3 - 2 * t)
  return [p.e + f * (e / total - p.e), p.n + f * (n / total - p.n)]
}

const intervals = Math.ceil(extent / 4)
const centres = Array.from({ length: intervals + 1 }, (_, i) => smooth(i * extent / intervals))
const stations = centres.map(([e, n], i) => {
  const a = centres[Math.max(0, i - 2)], b = centres[Math.min(i + 2, intervals)]
  const heading = Math.atan2(b[0] - a[0], b[1] - a[1])
  const s = i * extent / intervals
  function widen(at, before, after) {
    return (after - before) * Math.max(0, Math.min(1, .5 + (s - at) / 80))
  }
  const width = high.width + widen(bend, high.width, low.width) + widen(merge, low.width, front.width)
  return [+e.toFixed(2), +n.toFixed(2), +heading.toFixed(6), 0, +(width / 2).toFixed(2)]
})

const lifts = ['ts-cachette', 'ts-mont-blanc', 'ts-clocheret', 'ts-combettes', 'tk-vezaille', 'tk-tommelet']
  .map(slug => {
    const id = 'arc-1600/' + slug
    const { name, type, source } = catalog.lifts[id]
    return { id, name, type, points: survey.lifts[source].points }
  })

// Retain the original compressed row deltas at all resolutions. The local
// cover mask clears the neighbouring Explore pistes too, including Arpette.
const source = gunzipSync(readFileSync(new URL('../../public/les-arcs/terrain.bin', import.meta.url)))
const { tile, origin, sun, treeline } = terrain
const side = tile + 1, size = side * side
let offset = 4 + source.readUInt32LE(0)
const levels = [], chunks = []
for (const { step, count } of terrain.levels) {
  const level = { step, count: 0 }
  const span = tile * step
  for (let k = 0; k < count; k++) {
    const record = source.subarray(offset, offset + 8 + 3 * size)
    offset += record.length
    const e = record.readInt16LE(0) * span, n = record.readInt16LE(2) * span
    if (step === 4 && (e < -2048 || e >= 768 || n < 512 || n >= 3840)) continue
    if (step === 32 && (e < -8192 || e >= 8192 || n < -6144 || n >= 10240)) continue
    if (step === 4) {
      const cover = record.subarray(8 + 2 * size)
      for (let i = 0; i < size; i++) {
        const at = graph.locate(e + i % side * step, n + Math.floor(i / side) * step)
        if (!at) continue
        const signed = at.distance - at.edge.width / 2
        if (signed < 2) cover.writeInt8(Math.round(63 * Math.max(-1, (signed - 2) / 6)), i)
      }
    }
    level.count++
    chunks.push(record)
  }
  levels.push(level)
}
assert.equal(offset, source.length)

const meta = {
  id: settings.id, finish, runout: extent - finish, stations, lifts,
  origin, tile, levels, sun, treeline, sight: 28000,
  village: [[-1150, 3010, 88], [-1390, 2600, 110], [-1580, 2860, 130], [-2800, 4940, 260]],
  map: [-800, 2150, 65536, 6144 / 65536],
}
const header = Buffer.from(JSON.stringify(meta))
const length = Buffer.alloc(4)
length.writeUInt32LE(header.length)
const bytes = Buffer.concat([length, header, ...chunks])
const output = key => new URL('../../public/' + settings[key], import.meta.url)
writeFileSync(output('terrain'), gzipSync(bytes, { level: 9 }))
relief(bytes, output('texture'))
console.log(settings.name, finish, 'm plus', meta.runout, 'm of runout,', stations.length, 'stations')
