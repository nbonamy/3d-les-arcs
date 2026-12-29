import test from 'node:test'
import assert from 'node:assert/strict'
import { graph, course, terrain } from '../tools/mountain.js'
import { resort } from '@nbonamy/3d-snow-sim'
import { createModelBuilder } from '@nbonamy/3d'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'
import { labels } from '@nbonamy/3d-snow-sim/explore/scenery.js'
import { signLayout } from '@nbonamy/3d-snow-sim/tour/signs.js'
import { traffic, descents } from '@nbonamy/3d-snow-sim/explore/traffic.js'
import { encounters } from '@nbonamy/3d-snow-sim/explore/encounters.js'
import { encounters as scenes } from '../src/sectors/visitors.js'
import { decorations } from '../src/sectors/models.js'

test('all direction boards, pistes, lifts and local signs fit beside the village façades', () => {
  const keys = new Set()
  const signs = signLayout(10, 40)
  labels(graph, (name, colour, type, id = name) => {
    if (!keys.has(id)) signs.reserve(type === 'round')
    keys.add(id)
  })
  // Snow Sim keeps rows 39 and 40 for the valley buildings.
  assert.ok(signs.slots <= 380)
  for (const id of graph.lifts.keys()) assert.ok(keys.has('lift/' + id), id)
  for (const id of Object.keys(graph.pistes)) assert.ok(keys.has(id), id)
  for (const { name } of graph.sites) if (name) assert.ok(keys.has('site/' + name), name)
})

test('meshes fit their clearings and moving scenery tiles across sector boundaries', () => {
  assert.deepEqual(Object.keys(decorations), Object.keys(graph.catalog.sectors))
  const tiles = new Map()
  for (const site of graph.sites) {
    const [e, n] = site.at
    const ground = localGround(course.ground, e, n, (180 - site.front) * Math.PI / 180)
    const b = createModelBuilder(1)
    decorations[site.owner](b, site, () => {}, true, ground)
    const { position, normal, pigment } = b.finish().geometry.attributes
    for (const attr of [position, normal, pigment]) assert.ok(attr.array.every(Number.isFinite), site.model)
    for (let i = 0; i < position.count; i++) {
      const radius = Math.hypot(position.getX(i), position.getZ(i))
      assert.ok(radius <= site.clearance, site.model + ' extends ' + radius + ' m')
    }
    if (site.distant) {
      assert.ok(position.count < 3000)
      continue
    }
    const key = site.at.map(v => Math.floor(v / 192)).join(',')
    tiles.set(key, (tiles.get(key) ?? 0) + position.count)
  }
  for (const [key, count] of tiles) assert.ok(count <= 30000, key + ' has ' + count + ' vertices')
})

test('each sector has two left and two right powder banks between the piste markers', () => {
  const hits = Object.entries(resort.sideHits)
  assert.equal(course.bumps.length, hits.length)
  for (const sector of Object.keys(resort.sectors)) {
    const local = hits.filter(([id]) => id.startsWith(sector + '/'))
    assert.deepEqual(local.map(([, site]) => site.side).sort(), ['left', 'left', 'right', 'right'])
  }
  for (const [id, site] of hits) {
    const { edge, e, n, rise } = course.bumps.find(b => b.edge.id === site.edge)
    assert.equal(edge.piste, id)
    assert.equal((site.at - 23) % 32, 16)
    const here = graph.locate(e, n)
    assert.equal(here.edge.id, edge.id)
    assert.ok(Math.abs(here.distance - edge.width / 2 - .75) < .2)
    assert.ok(!graph.boarding(e, n))
    assert.ok(Math.abs(terrain.sample(e, n) - site.altitude) <= 5, site.edge)
    assert.ok(Math.abs(course.ground(e, n) - terrain.sample(e, n) - rise) < .01, site.edge)
  }
})

test('each park has a jump star framed by two pairs of uphill-facing pennants', () => {
  for (const id of Object.keys(graph.catalog.mapPistes)) {
    const edge = graph.edges.get(id)
    const flags = graph.sites.filter(site => site.line === id && site.model === 'pennant')
    assert.equal(flags.length, 4)
    const star = resort.trails[edge.sector].find(([name]) => name === id.split('/')[1])
    assert.equal(star[3], true)
    const sides = []
    for (const site of flags) {
      const here = graph.locate(...site.at)
      assert.equal(here.edge.id, edge.id)
      assert.ok(Math.cos(site.front * Math.PI / 180 - here.bearing) < -.93)
      assert.ok(here.distance - edge.width / 2 > 3)
      if (Math.abs(here.s - star[1]) < 1) {
        const { e, bearing } = edge.at(star[1])
        sides.push(Math.sign((site.at[0] - e) * Math.cos(bearing)))
      }
    }
    assert.deepEqual(sides.sort(), [-1, 1])
  }
})

test('visitors split at Arpette and lessons follow both nursery lanes', () => {
  const routes = descents(graph)
  const riders = traffic(course, 73700)
  const paths = routes.slice(0, 2)
  assert.deepEqual(paths.map(path => path.slice(0, 4).map(e => e.id)), resort.traffic.routes)
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) assert.equal(path[i - 1].to.id, path[i].from.id)
  }
  const summit = graph.edges.get(resort.traffic.summit)
  const nearby = riders(...summit.from.point, 0).filter(r => r.line === summit.id)
  assert.ok(nearby.some(r => r.ride === 'board' && r.seated))
  assert.ok(nearby.some(r => r.ride === 'skis' && !r.waiting))
  for (const [first, second] of Object.entries(resort.traffic.continuation)) {
    const a = graph.edges.get(first)
    const b = graph.edges.get(second)
    assert.equal(a.to.id, b.from.id)
    const lessons = new Set()
    for (let t = 0; t < 90; t += 2) {
      for (const rider of riders(...a.from.point, t)) {
        if (rider.lesson && [first, second].includes(rider.line)) lessons.add(rider.lesson)
      }
    }
    assert.deepEqual(lessons, new Set(['instructor', 'pupil']))
  }
})

test('each sector has a surprise skier who leaves the riding line and poles clear', () => {
  assert.deepEqual(scenes.map(s => graph.edges.get(s.edge).sector), Object.keys(resort.sectors))
  for (const { edge: line, trigger, frames, skis } of scenes) {
    const sample = encounters(graph, scenes)
    const edge = graph.edges.get(line)
    let puff = false, finish
    for (let i = 0; i <= 50; i++) {
      const time = i / 10
      const { e, n, bearing } = edge.at(trigger + (time - 1) * 10)
      const actor = sample({ x: e, s: n, heading: bearing, line, time, leg: 0 })
      assert.ok(actor, line)
      for (const { x, s } of [actor, ...actor.encounter.skis?.paths ?? []]) {
        const pos = graph.locate(x, s)
        assert.equal(pos.edge.id, edge.id)
        assert.ok(pos.distance > 2 && pos.distance < edge.width / 2 - 2, line + ' ' + pos.distance)
        assert.ok(!graph.boarding(x, s))
      }
      if (actor.encounter.powder) puff = true
      finish = actor.encounter
    }
    assert.ok(puff, line)
    assert.equal(finish.t, frames.at(-1).t)
    assert.equal(!!finish.skis, !!skis)
    assert.equal(finish.height, 0)
  }
})
