import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { buildTour, decode } from '@nbonamy/3d-snow-sim/tour/course.js'
import { pin } from '../../src/projection.js'
import { tour } from '../../src/tour/runs.js'

// Project the same centre used by the game. Stop at the arch before the runout.
export function competition() {
  const run = tour['cachette-race']
  const asset = new URL('../../public/' + run.terrain, import.meta.url)
  const data = decode(gunzipSync(readFileSync(asset)))
  if (data.id !== run.id || data.finish !== run.finish) throw Error('Run node tools/tour/bake.js')
  const course = buildTour(data, 'freeride', run)
  const line = []
  for (let d = 0; d < course.finish + 12; d += 12) {
    const s = Math.min(d, course.finish)
    const { e, n } = course.world(course.centre(s), s)
    line.push(pin(e, n, course.ground(e, n)))
  }
  return line
}
