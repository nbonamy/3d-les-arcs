import assert from 'node:assert/strict'
import { course, graph } from '../tools/mountain.js'
import { resort } from '@nbonamy/3d-snow-sim'
import { itinerary, search } from '@nbonamy/3d-snow-sim/explore/routing.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'
import { trainingLines } from '@nbonamy/3d-snow-sim/explore/stadium.js'

export const station = id => graph.lifts.get(resort.starts.find(s => s.id === id).lift)

// Use the same junction choices as the in-game guide between waypoints.
// An unrequested lift in a descent would hide a missing piece of snow.
export function descent(a, b, ...via) {
  const from = typeof a === 'string' ? station(a) : a
  const to = typeof b === 'string' ? station(b) : b
  const route = []
  let current = from.to
  for (const id of via) {
    const next = graph.edges.get(id)
    assert.ok(next, id)
    route.push(...itinerary(current, next.from), next)
    current = next.to
  }
  route.push(...itinerary(current, to.from))
  assert.ok(route.every(e => e.segments), from.name + ' to ' + to.name)
  assert.equal((route.at(-1)?.to ?? from.to).id, to.from.id)
  return route.map(e => e.id)
}

export const chantel = descent('cachette', 'carreley')
export const frettes = descent('carreley', 'cachette')
export const arpette = search(station('carreley').to, n => n === station('cachette').from,
  e => e.segments && (!e.sign || ['green', 'blue'].includes(e.sign[2])) ? e.length : Infinity).route.map(e => e.id)
export const montBlancToArpette = descent('mont-blanc', 'arpette')
export const clairBlanc = descent('arpette', 'mont-blanc')
export const circuit = ['cachette', 'grizzly', 'transarc-1', 'transarc-2', 'varet', 'aiguille-rouge',
  'villaroger', 'droset', 'comborciere', 'cachette']

// For the inventory tests, choose a real upstream lift, ski through the
// requested branch, then continue to a boarding point. Cache the approaches
// so star collection, piste coverage and lift checks can share them.
const approach = new Map()
const onSnow = e => e.segments ? e.length : Infinity
export function viaEdge(edge, destination) {
  const head = edge.from
  if (!approach.has(head)) {
    const paths = []
    for (const lift of graph.lifts.values()) {
      const match = search(lift.to, n => n === head, onSnow)
      if (match) paths.push({
        from: lift, path: match.route,
        distance: match.route.reduce((d, e) => d + e.length, 0),
      })
    }
    approach.set(head, paths)
  }
  const options = approach.get(head)
  const score = o => o.distance + ((o.path[0] ?? edge) === o.from.exit ? 0 : 2000)
  const [best] = options.slice().sort((a, b) => score(a) - score(b))
  assert.ok(best, 'No departure for ' + edge.id)
  const tail = destination ? [] : search(edge.to, n => n.lifts.length > 0, onSnow).route
  return { from: best.from, route: [...best.path, edge, ...tail].map(e => e.id) }
}

const angle = radians => Math.atan2(Math.sin(radians), Math.cos(radians))

export function slalom() {
  const edge = graph.edges.get(resort.stadium.edge)
  const flags = trainingLines(graph, course.ground)
  assert.equal(flags.filter(f => f.kind === 'gate').length, 14)
  assert.equal(flags.at(-1).kind, 'finish')
  const targets = [[0, 0], ...flags.map(({ s, posts }) => [s, (posts[0].offset + posts[1].offset) / 2])]
  return { edge, targets, limit: 16 }
}

// Ease between successive gate centres or the approach to a side hit.
function aim(targets, d) {
  const a = targets.findLast(([s]) => s <= d)
  const b = targets.find(([s]) => s > d)
  if (!a || !b) return 0
  const t = (d - a[0]) / (b[0] - a[0])
  return a[1] + (b[1] - a[1]) * (.5 - .5 * Math.cos(Math.PI * t))
}

// A test rider reads the same lines as the map. Steer at a point just
// ahead and brake before bends. No position, speed or heading overrides.
export function follow(route, { collect = false, edge: activity, targets, limit: cap = 24 } = {}) {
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
      if (edge === activity) offset += aim(targets, d)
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
      const speed = r.line === activity?.id ? cap : 24
      const limit = Math.max(7, Math.min(speed, 15 / Math.max(curve, .01), 6 / Math.max(Math.abs(delta), .01)))
      const brake = r.speed > limit || r.speed > 13 && points.length - cursor < 48
      const remaining = points.length - cursor
      const tuck = remaining > 11 && (!!graph.boarding(r.x, r.s) || r.speed < 6 ||
        Math.hypot(r.x - graph.restaurant.from.point[0], r.s - graph.restaurant.from.point[1]) < 24)
      return { input: { turn, brake, tuck }, deviation: best, remaining }
    },
  }
}
