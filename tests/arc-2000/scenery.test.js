import test from 'node:test'
import assert from 'node:assert/strict'
import { createModelBuilder } from '@nbonamy/3d'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'
import { graph, course } from '../../tools/mountain.js'
import { draw } from '../../src/sectors/arc-2000/models.js'
import { checkSites } from '../sites.js'

const sites = graph.sites.filter(site => site.owner === 'arc-2000')

test('Arc 2000, Arc 1950 and the high mountain stay clear of pistes and lift queues', () => {
  checkSites('arc-2000', draw, [
    'passerelle', 'varet', 'spot', 'balcon', 'chalets', 'bulle', 'aiguille', 'horloge', 'prince', 'pre',
    'vigie', 'tyrolienne', 'st-jacques', 'belambra', 'cime', 'taj', 'club', 'residence', 'hameau',
    'refuge', 'manoir', 'lys', 'marie', 'cascade', 'belliou', 'pennant',
  ])
})

test('the 22 m summit bridge spans the ridge behind the cable car, leaving the exit free', () => {
  const site = sites.find(site => site.model === 'passerelle')
  const lift = graph.lifts.get('arc-2000/tp-aiguille-rouge')
  const [e, n] = site.at
  const [topE, topN] = lift.points.at(-1)
  assert.ok(Math.abs(e - topE) < 10 && topN - n >= 17 && topN - n < 36)
  const b = createModelBuilder(1)
  const yaw = (180 - site.front) * Math.PI / 180
  const ground = localGround(course.ground, e, n, yaw)
  let board
  draw(b, site, (x, y, z) => {
    board = [e + x * Math.cos(yaw) + z * Math.sin(yaw), n + x * Math.sin(yaw) - z * Math.cos(yaw), course.ground(e, n) + y]
  }, false, ground)
  const mesh = b.finish().geometry
  mesh.computeBoundingBox()
  const { min, max } = mesh.boundingBox
  assert.ok(max.x - min.x >= 22 && max.x - min.x <= 23)
  assert.ok(max.y - ground(-10, 0) > 2 && max.y - ground(10, 0) > 2)
  const [exitE, exitN] = lift.to.point
  assert.ok(Math.hypot(exitE - e, exitN - n) > site.clearance + 18)
  // The rock spine can hide the sign even when the deck clears the ground.
  const [x, z, y] = board
  const eye = course.ground(exitE, exitN) + 1.55
  for (let i = 1; i < 50; i++) {
    const t = i / 50
    const hill = course.ground(exitE + (x - exitE) * t, exitN + (z - exitN) * t)
    assert.ok(hill < eye + (y - eye) * t, 'sign hidden from the cable car exit')
  }
})

test('the Arc 1950 clock and Arc 2000 hotel mark the two ends of the Cabriolet', () => {
  const { points } = graph.lifts.get('arc-2000/tc-cabriolet')
  for (const [model, [e, n], rise] of [['horloge', points[0], 14], ['aiguille', points.at(-1), 22]]) {
    const site = sites.find(site => site.model === model)
    assert.ok(Math.hypot(e - site.at[0], n - site.at[1]) < 180)
    const b = createModelBuilder(1)
    draw(b, site, () => {}, false, () => 0)
    const mesh = b.finish().geometry
    mesh.computeBoundingBox()
    assert.ok(mesh.boundingBox.max.y > rise)
  }
})
