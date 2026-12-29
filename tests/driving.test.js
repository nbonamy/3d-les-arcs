import assert from 'node:assert/strict'
import test from 'node:test'
import { graph, terrain } from '../tools/mountain.js'
import { chantel, frettes, arpette, sides, follow } from './routes.js'
import { rides } from '@nbonamy/3d-snow-sim/rides.js'
import { start, advance } from '@nbonamy/3d-snow-sim/run.js'
import { openCourse } from '@nbonamy/3d-snow-sim/explore/course.js'
import { passport } from '@nbonamy/3d-snow-sim/explore/adventure/passport.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'

function run(route, ride, book, collect = false) {
  const slope = openCourse(graph, terrain, route[0])
  const r = start('explore', slope, ride)
  const { drive, lift } = follow(route, collect)
  const visible = [], expected = []
  const jumps = treasures(graph).all.filter(p => p.jump && route.includes(p.edge.id))
  const seen = new Set()
  for (const id of route) {
    const label = graph.edges.get(id).sign?.[1]
    if (label && label !== expected.at(-1)) expected.push(label)
  }
  book.track(r)
  for (let frame = 0; frame < 6000; frame++) {
    assert.equal(r.leg, 0)
    const { input, deviation } = drive(r)
    const marker = slope.piste(r)
    assert.ok(deviation < 7 && marker, ride + ' ' + r.line)
    seen.add(r.line)
    if (visible.at(-1) !== marker[1]) visible.push(marker[1])
    if (r.line === route.at(-1) && graph.boarding(r.x, r.s) === lift && !r.air) break
    if (collect && jumps.some(p => r.line === p.edge.id && Math.hypot(r.x - p.x, r.s - p.s) < r.speed * .55)) input.jump = !r.air
    for (let j = 0; j < 12; j++) advance(r, input)
    book.track(r)
  }
  assert.equal(graph.boarding(r.x, r.s)?.id, lift.id)
  assert.deepEqual(visible, expected, ride + ' ' + route.join(' '))
  const distance = r.travelled
  advance(r, { lift: lift.number })
  book.track(r)
  assert.equal(r.exit, lift.exit.id)
  assert.equal(r.travelled, distance)
  return seen
}

for (const ride of rides) {
  test(ride + ' can reach every branch, earn every piste and board all four chairs', () => {
    const book = passport()
    const seen = new Set()
    for (const route of [chantel, frettes, arpette, ...sides]) {
      for (const id of run(route, ride, book)) seen.add(id)
    }
    assert.deepEqual(seen, new Set(graph.edges.keys()))
    assert.deepEqual(book.data.pistes, new Set(Object.keys(graph.pistes)))
    assert.ok(book.earned('blacks'))
    assert.ok(book.earned('lifts'))
  })
}

test('stars, jumps and both secrets are within reach from a real departure', () => {
  const book = passport()
  for (const route of [chantel, frettes, arpette, ...sides.slice(0, 2)]) run(route, 'skis', book, true)
  const left = treasures(graph).all.filter(p => !book.data[p.secret ? 'secrets' : 'stars'].has(p.id))
  assert.deepEqual(left.map(p => p.id), [])
  assert.ok(book.earned('air') && book.earned('hideouts') && book.earned('constellation'))
})
