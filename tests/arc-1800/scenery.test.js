import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSites } from '../sites.js'
import { draw } from '../../src/sectors/arc-1800/models.js'
import { course, graph } from '../../tools/mountain.js'

test('Arc 1800 landmarks leave the pistes and chairs clear', () => {
  checkSites('arc-1800', draw, [
    'panorama', 'letters', 'arpette', 'altiport', 'monarques', 'hotel', 'souverains',
    'mineraux', 'loupe', 'fourmi', 'folie', 'piscine', 'grillette', 'grive', 'golf',
  ])
})

test('the magnifier and ant come into view in order on the green run from Villards', () => {
  const at = model => graph.sites.find(s => s.owner === 'arc-1800' && s.model === model).at
  const piste = graph.edges.get('arc-1800/minis-5828eb-1')
  for (const [model, along] of [['loupe', 30], ['fourmi', 330]]) {
    const [e, n] = at(model)
    const rider = piste.at(along)
    const de = e - rider.e, dn = n - rider.n
    const range = Math.hypot(de, dn)
    assert.ok(range < 65 && Math.cos(Math.atan2(de, dn) - rider.bearing) > .86, model)
    const eye = course.ground(rider.e, rider.n) + 1.55
    const target = course.ground(e, n) + 2
    for (let d = 1; d < range; d++) {
      const t = d / range
      assert.ok(eye + (target - eye) * t > course.ground(rider.e + t * de, rider.n + t * dn), model)
    }
  }
})

test('the mineral gallery overlooks the intermediate Transarc station', () => {
  const { at: [x, y] } = graph.sites.find(s => s.model === 'mineraux' && s.owner === 'arc-1800')
  const [e, n] = graph.lifts.get('arc-1800/tc-transarc-2').from.point
  assert.ok(Math.hypot(x - e, y - n) < 60)
})
