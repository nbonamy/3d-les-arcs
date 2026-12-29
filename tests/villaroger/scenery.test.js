import test from 'node:test'
import assert from 'node:assert/strict'
import { createModelBuilder } from '@nbonamy/3d'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'
import { graph, course } from '../../tools/mountain.js'
import { draw } from '../../src/sectors/villaroger/models.js'
import { checkSites } from '../sites.js'

const sites = graph.sites.filter(site => site.owner === 'villaroger')

test('Villaroger’s mountain shelters and village buildings leave the pistes and queues clear', () => {
  checkSites('villaroger', draw, [
    'cabanes', 'solliet', 'ferme', 'accueil', 'grange', 'mazot', 'st-jean', 'chalet', 'lodge', 'st-michel',
  ])
})

test('the four separate rest cabins follow the bench beside the upper gondola terminal', () => {
  const site = sites.find(site => site.model === 'cabanes')
  const [e, n] = graph.lifts.get('villaroger/tc-villaroger').points.at(-1)
  const distance = Math.hypot(e - site.at[0], n - site.at[1])
  assert.ok(distance > 18 && distance <= 42)
  const floors = []
  const b = {
    box(x, y, z, width, height, depth) {
      if (width > 2 && depth > 2 && y < x * .2 + 1) floors.push([x, y - x * .2])
    },
    rod() {}, cyl() {},
  }
  draw(b, site, () => {}, false, x => x * .2)
  assert.equal(new Set(floors.map(([x]) => x)).size, 4)
  assert.ok(floors.every(([, height]) => Math.abs(height) < 1))
})

test('Le Solliet sits above the Le Pré settlement along the gondola', () => {
  const { at: [e, n] } = sites.find(site => site.model === 'solliet')
  const { from, to } = graph.lifts.get('villaroger/tc-villaroger')
  const separation = ([x, y]) => Math.hypot(x - e, y - n)
  assert.ok(separation([3293, 2074]) < 22)
  assert.ok(separation(to.point) > 750 && separation(from.point) > 1000)
  assert.ok(sites.filter(site => separation(site.at) < 100).length >= 3)
})

test('the cabin and chalet signs face the approach above the snow', () => {
  for (const [model, piste] of [['cabanes', 'glisse-villaroger'], ['solliet', 'les-lys'], ['accueil', 'les-lys']]) {
    const site = sites.find(site => site.model === model)
    const [e, n] = site.at
    const yaw = (180 - site.front) * Math.PI / 180
    const ground = localGround(course.ground, e, n, yaw)
    let panel
    draw(createModelBuilder(1), site, (x, y, z) => {
      panel = [e + x * Math.cos(yaw) + z * Math.sin(yaw), n + x * Math.sin(yaw) - z * Math.cos(yaw), course.ground(e, n) + y]
    }, false, ground)
    const [east, north, height] = panel
    const visible = [...graph.edges.values()].some(edge => {
      if (edge.piste !== 'villaroger/' + piste) return false
      for (let d = 0; d < edge.length; d += 4) {
        const p = edge.at(d)
        const dx = east - p.e, dn = north - p.n
        const range = Math.hypot(dx, dn)
        if (range > 130 || range < 10 || Math.cos(Math.atan2(dx, dn) - p.bearing) < .7) continue
        if (Math.cos(Math.atan2(-dx, -dn) - site.front * Math.PI / 180) < .4) continue
        const eye = course.ground(p.e, p.n) + 1.55
        let clear = true
        for (let i = 1; i < range && clear; i++) {
          const t = i / range
          clear = course.ground(p.e + t * dx, p.n + t * dn) < eye + t * (height - eye)
        }
        if (clear) return true
      }
      return false
    })
    assert.ok(visible, model)
  }
})
