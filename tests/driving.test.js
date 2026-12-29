import assert from 'node:assert/strict'
import test from 'node:test'
import { graph, course } from '../tools/mountain.js'
import { station, viaEdge, descent, circuit, follow, slalom } from './routes.js'
import { resort } from '@nbonamy/3d-snow-sim'
import { rides } from '@nbonamy/3d-snow-sim/rides.js'
import { start, advance } from '@nbonamy/3d-snow-sim/run.js'
import { passport } from '@nbonamy/3d-snow-sim/explore/adventure/passport.js'
import { treasures } from '@nbonamy/3d-snow-sim/explore/adventure/trail.js'
import { logFor } from '@nbonamy/3d-snow-sim/explore/ski-day.js'

function begin(from, ride) {
  const r = start('explore', course, ride)
  course.place(r, from.exit)
  return r
}

function board(r, book, lift) {
  const { travelled, leg } = r
  assert.ok(graph.boarding(r.x, r.s, lift.id) === lift, lift.from.id)
  advance(r, { lift: lift.number })
  book.track(r)
  assert.equal(r.leg, leg + 1)
  assert.equal(r.exit, lift.exit.id)
  assert.equal(r.travelled, travelled)
}

function run(r, book, route, options = {}) {
  const { drive, lift } = follow(route, options)
  const jumps = options.collect ? treasures(graph).all.filter(p => p.jump && route.includes(p.edge.id)) : []
  const before = r.time
  book.track(r)
  while (r.time - before < 1000) {
    const { input, remaining, deviation } = drive(r)
    if (remaining < 11 && graph.boarding(r.x, r.s, lift.id) === lift && !r.air) {
      board(r, book, lift)
      return
    }
    assert.ok(deviation < 18, r.ride + ' off course at ' + r.line + ' towards ' + lift.name)
    input.jump = !r.air && jumps.some(p => r.line === p.edge.id && Math.hypot(r.x - p.x, r.s - p.s) < r.speed * .55)
    for (let j = 0; j < 12; j++) advance(r, input)
    book.track(r)
  }
  assert.fail('Stopped on ' + r.line + ' from ' + route[0] + ' to ' + lift.name)
}

// Include alternate branches and short fragments at forks. Start with
// long approaches so a single run can cover several sections on the way.
function branchRoutes() {
  const edges = [...graph.edges.values()].filter(e => e.piste)
  const paths = edges.map(e => viaEdge(e)).sort((a, b) => {
    // At a carpet, a skier arriving across the slope can pass the pen
    // without entering the short practice lane. Ride that lane directly.
    const short = p => graph.pistes[p.from.exit.piste]?.visitMetres ? 1 : 0
    return short(b) - short(a) || b.route.length - a.route.length
  })
  const left = new Set(edges.map(e => e.id))
  const selected = []
  for (const path of paths) {
    if (!path.route.some(id => left.has(id))) continue
    for (const id of path.route) left.delete(id)
    selected.push(path)
  }
  assert.equal(left.size, 0)
  return selected
}

const coverage = branchRoutes()

for (const ride of rides) {
  const subject = ride === 'skis' ? 'a skier' : 'a snowboarder'
  test(subject + ' completes all five sectors in one outing, with zero map jumps', () => {
    const book = passport()
    const r = begin(station(circuit[0]), ride)
    book.track(r)
    for (let i = 1; i < circuit.length; i++) {
      const via = descent(circuit[i - 1], circuit[i])
      if (via.length) run(r, book, via)
      else board(r, book, station(circuit[i]))
      assert.equal(r.exit, station(circuit[i]).exit.id)
    }
    assert.equal(r.leg, circuit.length - 1)
    assert.equal(logFor(r).boardings, r.leg)
    assert.equal(book.data.tour, 5)
    assert.ok(r.travelled > 20000)
  })

  test(subject + ' beats the sprint from Cachette to Carreley', () => {
    const book = passport()
    const r = begin(station('carreley'), ride)
    run(r, book, descent('carreley', 'cachette'))
    const time = r.time
    run(r, book, descent('cachette', 'carreley'))
    assert.ok(book.earned('sprint'), (r.time - time).toFixed(1) + ' seconds')
  })

  test(subject + ' clears all 14 gates and the finish from the top of Charmettoger', () => {
    const book = passport()
    const training = slalom()
    const { from, route } = viaEdge(training.edge)
    assert.equal(from.id, station('charmettoger').id)
    run(begin(from, ride), book, route, training)
    assert.equal(book.data.tetras, 14)
    assert.ok(book.earned('tetras'))
  })

  test(subject + ' lands all 20 side hits from the powder back onto the correct piste', () => {
    const book = passport()
    for (const [id, site] of Object.entries(resort.sideHits)) {
      const edge = graph.edges.get(site.edge)
      const { from, route } = viaEdge(edge)
      // Carve seven metres beyond the poles. Keep speed on the steep, fast
      // lines and leave more landing room on the long Villaroger traverse.
      const fast = id === 'arc-2000/aiguille-rouge' || id === 'villaroger/les-lys'
      const [inbound, outbound] = id === 'villaroger/villaroger'
        ? ride === 'skis' ? [18, 30] : [12, 34]
        : fast ? [15, 21] : [14, 25]
      const x = (site.side === 'left' ? -1 : 1) * (edge.width / 2 + 7)
      const turn = site.at - inbound
      const targets = [[turn - 62, 0], [turn, x], [site.at + outbound, 0]]
      run(begin(from, ride), book, route, { edge, targets, limit: fast ? 24 : 15 })
      assert.ok(book.data.bumps.has(id), id)
    }
    assert.equal(book.data.bumps.size, 20)
    assert.ok(book.earned('bumps'))
  })

  test(subject + ' rides the branches from surveyed exits and earns all piste and lift stamps', () => {
    const book = passport()
    const visited = new Set()
    for (const { from, route } of coverage) {
      const r = begin(from, ride)
      run(r, book, route)
      for (const id of logFor(r).pistes) visited.add(id)
    }
    // SPARK and both Boarder lines appear in the day log, outside the
    // operator's downhill tally in the permanent Passport.
    assert.deepEqual(visited, new Set(Object.keys(graph.pistes)))
    assert.deepEqual(book.data.pistes, new Set(Object.keys(graph.catalog.pistes)))
    for (const queue of graph.queues) {
      // The two valley terminals have no marked downhill arrival.
      // Reach them by riding the same installation down from its top.
      const lift = graph.lifts.get(queue.id)
      if (queue === lift && ['arc-1600/funiculaire', 'peisey-vallandry/tc-televillage'].includes(queue.id)) {
        const r = begin(lift, ride)
        book.track(r)
        board(r, book, lift.to.lifts.find(q => q.id === lift.id))
        board(r, book, lift)
        assert.equal(logFor(r).boardings, 2)
        assert.equal(logFor(r).lifts.size, 1)
        continue
      }
      const paths = queue.from.in.map(edge => viaEdge(edge, queue))
      const [best] = paths.sort((a, b) => a.route.length - b.route.length)
      assert.ok(best, queue.from.id)
      run(begin(best.from, ride), book, best.route)
    }
    assert.deepEqual(book.data.lifts, new Set(graph.lifts.keys()))
    assert.ok(book.earned('blacks') && book.earned('lifts'))
  })

  test(subject + ' collects every star and finds all five secrets from lift departures', () => {
    const book = passport()
    const items = treasures(graph).all
    for (const item of items) {
      if (book.data[item.secret ? 'secrets' : 'stars'].has(item.id)) continue
      const { from, route } = viaEdge(item.edge)
      run(begin(from, ride), book, route, { collect: true })
    }
    const left = items.filter(p => !book.data[p.secret ? 'secrets' : 'stars'].has(p.id))
    assert.deepEqual(left.map(p => p.id), [])
    assert.ok(book.earned('air') && book.earned('hideouts') && book.earned('constellation'))
  })
}
