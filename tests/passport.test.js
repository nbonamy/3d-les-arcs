import test from 'node:test'
import assert from 'node:assert/strict'
import { graph, course, catalog } from '../tools/mountain.js'
import { resort } from '@nbonamy/3d-snow-sim'
import { passport, badges, rideGoal } from '@nbonamy/3d-snow-sim/explore/adventure/passport.js'
import { remainingFor } from '@nbonamy/3d-snow-sim/explore/adventure/remaining.js'
import { passportKey } from '@nbonamy/3d-snow-sim/explore/adventure/storage.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'

const remaining = (id, book) => remainingFor(badges.find(b => b.id === id), book, catalog).groups.flatMap(g => g.items)
const load = raw => passport({ saved: JSON.stringify(raw) })

test('Deux Arcs keeps both photo stops and both chairs in the local Passport', () => {
  assert.equal(passportKey, 'les-arcs.passport.v1')
  const book = passport()
  const items = remaining('deux-arcs', book)
  assert.equal(items.length, 4)
  assert.deepEqual(items.filter(i => i.set === 'photos').map(i => i.id), Object.keys(resort.sectors))
  for (const { id, set } of items) if (set === 'lifts') assert.ok(graph.lifts.has(id))
  book.shoot('arc-1600', true)
  book.shoot('arc-1600', false)
  book.merge(JSON.stringify({ lifts: ['arc-1800/ts-carreley'] }))
  assert.deepEqual(remaining('deux-arcs', book).map(i => i.name), ['Cachette', 'Arc 1800'])
  book.shoot('arc-1800', false)
  assert.ok(book.earned('postcards'))
  assert.ok(!book.earned('deux-arcs'))
  book.merge(JSON.stringify({ lifts: ['arc-1600/ts-cachette'] }))
  assert.ok(passport({ saved: book.save() }).earned('deux-arcs'))
  assert.equal(remaining('deux-arcs', book).length, 0)
  for (const id of ['sprint', 'lunch', 'bumps']) assert.ok(!badges.some(b => b.id === id))
})

test('5 km on each available ride is necessary and sufficient', () => {
  assert.equal(rideGoal, 5000)
  for (const ride of ['skis', 'board']) {
    const book = load({ rideMetres: { skis: 5000, board: 5000, [ride]: 4999 } })
    assert.deepEqual(remaining('rides', book), [{ id: ride, name: ride === 'skis' ? 'Skis' : 'Snowboard', detail: '1 m left' }])
    assert.equal(book.earned('rides'), false)
    book.merge(JSON.stringify({ rideMetres: { [ride]: 5000 } }))
    assert.ok(book.earned('rides'))
  }
})

test('each sector has a discoverable place and all star clues point at measured snow', () => {
  const all = treasures(graph).all
  assert.equal(remaining('hideouts', passport()).length, 2)
  assert.deepEqual(remaining('hideouts', load({ secrets: ['arc-1600'] })).map(i => i.id), ['arc-1800'])
  assert.deepEqual(remaining('hideouts', load({ secrets: ['arc-1800'] })).map(i => i.id), ['arc-1600'])
  assert.equal(all.filter(t => !t.secret).length, 10)
  for (const { edge, id, sector, secret, metre, x, s } of all) {
    assert.equal(sector, edge.sector)
    assert.ok(metre > 30 && metre < edge.length - 30)
    assert.deepEqual(resort.hints[id], [edge.sign[1], Math.round(course.ground(x, s))], id)
    const here = graph.locate(x, s)
    assert.equal(here.edge.id, edge.id)
    const margin = here.distance - edge.width / 2
    if (secret) assert.ok(margin > 4 && margin < 10, id)
    else assert.ok(margin < -5, id)
    assert.equal(graph.boarding(x, s), null)
  }
})
