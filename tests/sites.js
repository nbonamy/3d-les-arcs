import assert from 'node:assert/strict'
import { graph, course } from '../tools/mountain.js'
import { localGround } from '@nbonamy/3d-snow-sim/explore/decor.js'

// Check the mesh extents including overhanging roofs in the site's own frame.
export function checkSites(sector, draw, names) {
  const local = graph.sites.filter(s => s.owner === sector)
  assert.deepEqual(new Set(local.map(s => s.model)), new Set(names))
  for (const site of local) {
    const [e, n] = site.at
    const yaw = (180 - site.front) * Math.PI / 180
    const ground = localGround(course.ground, e, n, yaw)
    let parts = 0, rooted = false, illuminated = false
    const check = (x, y, z) => {
      const px = e + x * Math.cos(yaw) + z * Math.sin(yaw)
      const pn = n + x * Math.sin(yaw) - z * Math.cos(yaw)
      assert.ok([px, y, pn].every(Number.isFinite), site.model)
      const hit = graph.locate(px, pn)
      assert.ok(!hit || hit.distance > hit.edge.width / 2 + 1, site.model + ' on ' + hit?.edge.id)
      assert.ok(!graph.boarding(px, pn), site.model + ' in queue')
      if (ground(x, z) >= y) rooted = true
    }
    const builder = {
      box(x, y, z, w, h, d, colour, unused, [rx, ry, rz] = [0, 0, 0]) {
        assert.ok(w > 0 && h > 0 && d > 0 && !ry, site.model)
        assert.ok(colour.length === 4 && colour.every(Number.isFinite))
        if (colour[3] === 29) illuminated = true
        for (const i of [-w / 2, w / 2]) for (const j of [-h / 2, h / 2]) for (const k of [-d / 2, d / 2]) {
          check(x + i * Math.cos(rz) - j * Math.sin(rz), y + i * Math.sin(rz) + j * Math.cos(rz), z + k * Math.cos(rx) + j * Math.sin(rx))
        }
        check(x, y, z)
        parts++
      },
      cyl(x, y, z, r, h, colour, r2 = r) {
        const diameter = Math.max(r, r2) * 2
        builder.box(x, y, z, diameter, h, diameter, colour)
      },
      rod(a, b) { check(...a); check(...b); parts++ },
    }
    const sign = (x, y, z) => { assert.ok(site.name); check(x, y, z) }
    draw(builder, site, sign, false, ground)
    assert.ok(parts > 10 && rooted && !illuminated, site.model)
    draw(builder, site, sign, true, ground)
    assert.ok(illuminated, site.model)
  }
}
