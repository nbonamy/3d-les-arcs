import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { createModelBuilder } from '@nbonamy/3d'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'
import { draw } from '../../src/sectors/peisey-vallandry/models.js'
import { tableView } from '../../src/sectors/peisey-vallandry/lunch.js'
import { checkSites } from '../sites.js'
import { course, graph } from '../../tools/mountain.js'

const sector = 'peisey-vallandry'

function readableOnApproach(site, x, y, z) {
  const [e, n] = site.at
  const angle = site.front * Math.PI / 180
  const east = e - x * Math.cos(angle) + z * Math.sin(angle)
  const north = n + x * Math.sin(angle) + z * Math.cos(angle)
  const height = course.ground(e, n) + y
  for (const edge of graph.edges.values()) {
    if (!edge.piste?.startsWith(sector + '/')) continue
    for (let d = 0; d < edge.length; d += 4) {
      const rider = edge.at(d)
      const de = east - rider.e, dn = north - rider.n
      const range = Math.hypot(de, dn)
      if (range > 180 || range < 5) continue
      const aim = Math.atan2(de, dn)
      if (Math.cos(aim - rider.bearing) < .64 || Math.cos(aim - angle) > -.6) continue
      const eye = course.ground(rider.e, rider.n) + 1.55
      let step = 1
      while (step < range) {
        const t = step / range
        if (course.ground(rider.e + t * de, rider.n + t * dn) >= eye + t * (height - eye)) break
        step++
      }
      if (step >= range) return true
    }
  }
  return false
}

test('Peisey, Vallandry and the Villaret steeple leave the ski lanes and lift entrances clear', () => {
  checkSites(sector, draw, [
    'museum', 'belvedere', 'meleza', 'cone', 'enfants', 'saveurs', 'blanche', 'fragola',
    'kitz', 'mont-blanc', 'melezes', 'cret', 'cimes', 'neiges', 'emmanuelle', 'parchey',
    'trinite', 'chapelle',
  ])
})

test('the signs at the forest huts, terraces and villages are legible from the snow', () => {
  const local = graph.sites.filter(site => site.owner === sector)
  for (const site of local) {
    const [e, n] = site.at
    const ground = localGround(course.ground, e, n, (180 - site.front) * Math.PI / 180)
    const b = createModelBuilder(1)
    let labels = 0
    draw(b, site, (x, y, z, width, height) => {
      assert.ok(y - height / 2 > ground(x, z), site.model)
      assert.ok(width / height >= 3.5 && width / height <= 5, site.model)
      assert.ok(readableOnApproach(site, x, y, z), site.model + ' sign faces away or lies behind terrain')
      labels++
    }, true, ground)
    assert.equal(labels, site.name ? 1 : 0, site.model)
  }
})

test('both Vallandry approaches reach one chalet and return to Forêt 2 after lunch', () => {
  const chalet = graph.restaurant
  assert.equal(graph.sites.filter(site => site.model === 'enfants').length, 1)
  assert.equal(chalet.exit.piste, sector + '/foret-2')
  assert.deepEqual(new Set(chalet.approaches), new Set(chalet.from.in.map(edge => edge.id)))
  for (const approach of chalet.from.in) {
    const r = { course, speed: 5, leg: 0, travelled: 0 }
    course.place(r, approach, 0, approach.length - 12)
    course.lunch(r)
    assert.ok(r.dining)
    course.lunch(r)
    assert.equal(r.line, chalet.exit.id)
    assert.ok(!course.canDine(r))
  }
})

test('the diner looks over the terrace table with an open view ahead', () => {
  const chalet = graph.restaurant
  const [e, n] = chalet.at
  const yaw = (180 - chalet.front) * Math.PI / 180
  const b = createModelBuilder(1)
  b.group(e, course.ground(e, n), -n, yaw, () => {
    draw(b, chalet, () => {}, false, localGround(course.ground, e, n, yaw))
  })
  const mesh = new Mesh(b.finish().geometry)
  const camera = new PerspectiveCamera()
  tableView(course, camera)
  const forward = camera.getWorldDirection(new Vector3())
  const sight = new Raycaster(camera.position, forward)
  assert.equal(sight.intersectObject(mesh).length, 0)
  const down = forward.setY(-.53).normalize()
  sight.set(camera.position, down)
  const [table] = sight.intersectObject(mesh)
  assert.ok(table?.distance > .65 && table.distance < 1.4 && table.face.normal.y > .99)
})
