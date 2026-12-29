import assert from 'node:assert/strict'
import test from 'node:test'
import { createModelBuilder } from '@nbonamy/3d'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'
import { checkSites } from '../sites.js'
import { draw } from '../../src/sectors/arc-1600/models.js'
import { course, graph, survey } from '../../tools/mountain.js'

test('Arc 1600 buildings, play areas and railway leave the chairs and slopes clear', () => {
  checkSites('arc-1600', draw, [
    'envol', 'cascade', 'trois-arcs', 'roc', 'galerie', 'coupole', 'geants',
    'club', 'sanglier', 'grange', 'gare', 'quai', 'voie', 'animaux', 'spark', 'pennant', 'rainbow', 'box',
  ])
})

test('two carriages share the surveyed funicular alignment with its passing loop', () => {
  const sections = graph.sites.filter(site => site.owner === 'arc-1600' && site.model === 'voie')
  const trains = sections.filter(site => site.train)
  assert.equal(trains.length, 2)
  const points = survey.lifts.ddf6d4.points
  for (const [i, end] of [points[0], points.at(-1)].entries()) {
    const [e, n] = trains[i].at
    assert.ok(Math.hypot(e - end[0], n - end[1]) < 140)
  }
  const length = { main: 0, loop: 0 }
  for (const site of sections) {
    const yaw = (180 - site.front) * Math.PI / 180
    const line = site.path.map(([x, z]) => [
      site.at[0] + x * Math.cos(yaw) + z * Math.sin(yaw),
      site.at[1] + x * Math.sin(yaw) - z * Math.cos(yaw),
    ])
    for (let i = 1; i < line.length; i++) {
      const [e, n] = line[i]
      const [x, y] = line[i - 1]
      length[site.loop ? 'loop' : 'main'] += Math.hypot(x - e, y - n)
    }
    // Measure against the survey itself, independent of how the rails are tiled.
    for (const [e, n] of line) {
      const distance = Math.min(...points.slice(1).map(([x, y], i) => {
        const [u, v] = points[i]
        const dx = x - u, dy = y - v
        const t = Math.max(0, Math.min(1, ((e - u) * dx + (n - v) * dy) / (dx * dx + dy * dy)))
        return Math.hypot(e - u - dx * t, n - v - dy * t)
      }))
      assert.ok(distance < (site.loop ? 6 : .1))
    }
  }
  assert.ok(length.main > 2500 && length.loop > 190)
})

test('each boarding point faces a readable station sign above the hillside', () => {
  const stations = graph.sites.filter(s => s.owner === 'arc-1600' && s.name && ['gare', 'quai'].includes(s.model))
  const stops = graph.queues.filter(q => q.id === 'arc-1600/funiculaire').map(q => q.from)
  const labels = new Set()
  for (const { point: [x, y] } of stops) {
    const distance = s => Math.hypot(s.at[0] - x, s.at[1] - y)
    const site = stations.find(s => distance(s) < 60)
    assert.ok(site)
    const [e, n] = site.at
    const yaw = (180 - site.front) * Math.PI / 180
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const ground = localGround(course.ground, e, n, yaw)
    draw(createModelBuilder(1), site, (a, h, z, width, height) => {
      labels.add(site.name)
      const dx = e + a * c + z * s - x
      const dy = n + a * s - z * c - y
      assert.ok(dy * c - dx * s > .62 * Math.hypot(dx, dy), site.name)
      const eye = course.ground(x, y) + 1.6
      const base = course.ground(e, n) + h - height / 2
      for (let i = 1; i < 50; i++) {
        const t = i / 50
        assert.ok(eye + (base - eye) * t > course.ground(x + t * dx, y + t * dy), site.name)
      }
    }, false, ground)
  }
  assert.deepEqual(labels, new Set(['Bourg-Saint-Maurice', 'Les Granges', 'Arc 1600']))
})
