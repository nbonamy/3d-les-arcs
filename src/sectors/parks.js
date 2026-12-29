import { glow, orange, sides, slate, snow } from './architecture.js'

const accents = { blue: [.02, .28, .96, 8], red: [.92, .012, .026, 8], orange }
const chrome = [.42, .54, .66, 9]

// Vertical beach flags in the space beyond the piste poles. Both faces
// carry a chevron so a glance uphill still identifies the course.
export function pennant(b, site, night) {
  const panel = accents[site.colour]
  b.cyl(0, 2.45, 0, .057, 6, slate, .036, null, 6)
  b.cyl(0, .69, 0, .31, 1.63, panel, .31, null, 8)
  b.cyl(0, 1.41, 0, .324, .12, night ? glow : snow, .324, null, 8)
  b.box(.58, 3.33, 0, 1.16, 3.52, .062, panel)
  b.box(.45, 5.19, 0, .9, .23, .062, panel)
  b.box(.31, 5.37, 0, .62, .15, .062, panel)
  for (const x of sides) {
    for (const h of [2.26, 3.71]) {
      b.box(.58 + .24 * x, h, 0, .62, .2, .089, snow, undefined, [0, 0, -.54 * x])
    }
  }
  b.box(.59, 4.86, 0, 1.14, .23, .084, slate)
}

// These two SPARK features flank the marked run. Grade each section to
// the slope, keeping the crossbars close to the packed snow at both ends.
export function rail(b, site, night, ground) {
  const curved = site.model === 'rainbow'
  const upper = ground(0, 5)
  const lower = ground(0, -5)
  const deck = z => lower + (upper - lower) * (z + 5) / 10 + .62 + (curved ? 1.1 * (1 - (z / 5) ** 2) : 0)
  for (const z of [-5, -2.5, 0, 2.5, 5]) {
    const y = ground(0, z) - .55
    b.box(0, (deck(z) + y) / 2, z, .3, deck(z) - y, .23, slate)
    b.box(0, deck(z) - .14, z, .93, .12, .23, night && !z ? glow : orange)
  }
  for (let z = -5; z < 5; z++) {
    const a = deck(z), h = deck(z + 1)
    if (!curved) b.box(0, (a + h) / 2, z + .5, 1.14, .27, Math.hypot(1, h - a) + .015,
      chrome, undefined, [-Math.atan(h - a), 0, 0])
    for (const x of sides) {
      const rail = x * (curved ? .34 : .6)
      b.rod([rail, a, z], [rail, h, z + 1], .1, orange, .1, 5)
    }
  }
}
