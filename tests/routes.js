import assert from 'node:assert/strict'
import { graph } from '../tools/mountain.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'

const arc16 = list => list.split(' ').map(id => 'arc-1600/' + id)
const arc18 = list => list.split(' ').map(id => 'arc-1800/' + id)

export const chantel = [...arc16('belvedere'), ...arc18('belvedere belvedere-low chantel to-carreley')]
export const frettes = [
  ...arc18('carreley-exit arpette-high frettes-high frettes-low arpette-join arpette-north'),
  ...arc16('arpette-forest cachette-low front to-cachette'),
]
const forest = [...arc18('arpette-middle arpette-north'), ...arc16('arpette-forest arpette-low mont-blanc-low front to-cachette')]
export const arpette = [
  ...arc18('carreley-exit arpette-high arpette-south arpette-lacet arpette-traverse arpette-bend'),
  ...forest,
]
export const montBlancToArpette = [
  ...arc16('mont-blanc-exit belvedere-high belvedere'), ...arc18('belvedere to-arpette'),
]
export const clairBlanc = [
  ...arc18('arpette-exit arpette-ridge'), ...arc16('clair-blanc clair-blanc-low'),
  ...forest.slice(0, -1), ...arc16('to-mont-blanc'),
]

const fontaine = arc18('carreley-exit arpette-high arpette-south arpette-long fontaine-high')
export const sides = [
  arc16('mont-blanc-exit mont-blanc-high mont-blanc-low front to-mont-blanc'),
  arc16('mont-blanc-exit belvedere-high cachette-high cachette-low front to-cachette'),
  [...chantel.slice(0, 2), ...arc18('to-arpette')],
  [...arc18('arpette-exit'), ...arc16('fond-blanc clair-blanc-low'), ...forest],
  [...arc18('arpette-exit arpette-ridge'), ...arc16('clair-blanc clair-blanc-low'), ...forest],
  arc18('arpette-exit arpette-ridge arpette-pass arpette-high arpette-south arpette-long arpette-link arpette-traverse arpette-bend arpette-middle arpette-west to-arpette'),
  [...fontaine, ...arc18('fontaine-middle fontaine-low fontaine-finish to-arpette')],
  [...fontaine, ...arc18('carreley fontaine-finish to-arpette')],
  [...fontaine, ...arc18('fontaine-middle arpette-shortcut arpette-join arpette-north'), ...arc16('arpette-forest cachette-low front to-mont-blanc')],
]

const angle = radians => Math.atan2(Math.sin(radians), Math.cos(radians))

// A test rider reads the same lines as the map. Steer at a point just
// ahead and brake before bends. No position, speed or heading overrides.
export function follow(route, collect = false) {
  const edges = route.map(id => graph.edges.get(id))
  const points = []
  for (const [i, edge] of edges.entries()) {
    if (i) assert.equal(edge.from.id, edges[i - 1].to.id)
    const secret = collect && treasures(graph).all.find(t => t.secret && t.edge === edge)
    for (let d = 0; d < edge.length; d++) {
      const p = edge.at(d)
      // Take the left side of the shallow fork to stay on Froide Fontaine.
      let offset = edge.id === 'arc-1800/fontaine-low' ? -3 * Math.max(0, 1 - d / 65) : 0
      if (secret) {
        const weight = Math.max(0, 1 - Math.abs(d - secret.metre) / 78)
        offset = weight * (secret.offset - 5 * Math.sign(secret.offset))
      }
      p.e += offset * Math.cos(p.bearing)
      p.n -= offset * Math.sin(p.bearing)
      points.push(p)
    }
  }
  const last = edges.at(-1)
  points.push(last.at(last.length))
  const lift = last.to.lifts[0]
  assert.ok(lift)
  let cursor = 0
  return {
    lift,
    drive(r) {
      let best = Infinity
      for (let i = Math.max(0, cursor - 3), end = Math.min(points.length, cursor + 32); i < end; i++) {
        const d = Math.hypot(points[i].e - r.x, points[i].n - r.s)
        if (d < best) {
          best = d
          cursor = i
        }
      }
      const ahead = d => points[Math.min(points.length - 1, cursor + Math.round(d))]
      const target = ahead(Math.max(7, r.speed * .84))
      const delta = angle(Math.atan2(target.e - r.x, target.n - r.s) - r.heading)
      const error = delta - .17 * r.turn
      const turn = r.air || Math.abs(error) < .065 ? 0 : Math.sign(error)
      const curve = Math.max(...[6, 14, 24, 35].map(d => Math.abs(angle(ahead(d).bearing - r.heading))))
      const limit = Math.max(7, Math.min(24, 15 / Math.max(curve, .01), 6 / Math.max(Math.abs(delta), .01)))
      const brake = r.speed > limit || r.speed > 13 && points.length - cursor < 48
      return { input: { turn, brake }, deviation: best, remaining: points.length - cursor }
    },
  }
}
