import '../src/setup.js'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { resort } from '@nbonamy/3d-snow-sim'
import { decode } from '@nbonamy/3d-snow-sim/tour/course.js'
import { buildNetwork } from '@nbonamy/3d-snow-sim/explore/graph.js'
import { openCourse } from '@nbonamy/3d-snow-sim/explore/course.js'
import { settlements } from '@nbonamy/3d-snow-sim/explore/valley.js'
import { valleyFloor } from '@nbonamy/3d-snow-sim/explore/landscape.js'

const read = file => readFileSync(new URL('../public/' + resort.data + '/' + file, import.meta.url))
export const json = file => JSON.parse(read(file + '.json'))
export const catalog = json('catalog')
export const survey = json('survey')
const packs = { hub: json('foundation') }
for (const id of Object.keys(catalog.sectors)) {
  const part = name => json('sectors/' + id + '/' + name)
  packs[id] = { ...part('network'), ...part('scenery') }
}

export const terrain = decode(gunzipSync(read('terrain.bin')))
export const graph = buildNetwork(catalog, survey, terrain.sample, packs)
terrain.floor = valleyFloor(gunzipSync(read('valley-floor.bin')))
terrain.blocks = settlements(graph, terrain.sample, json('valley'))
export const course = openCourse(graph, terrain, resort.starts.find(s => s.id === resort.defaultStart).departure)
