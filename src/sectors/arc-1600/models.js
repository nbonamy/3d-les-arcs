import { pennant, rail } from '../parks.js'
import {
  concrete, glass, glow, larch, orange, residences, sides, slate, snow, stone, swing, timber,
} from '../architecture.js'

const buildings = {
  cascade: { count: 8, floors: 5, width: 13, depth: 12 },
  'trois-arcs': { count: 3, floors: 6, width: 17, depth: 11 },
  roc: { count: 4, floors: 7, width: 12, depth: 13, gables: true },
  galerie: { count: 3, floors: 3, width: 15, depth: 10 },
}

const steel = [.31, .39, .49, 9]
const white = [.84, .93, 1, 8]
const blue = [.019, .147, .39, 8]

function platform(b, ground, width, depth) {
  const corners = sides.flatMap(a => sides.map(k => ground(a * width / 2, k * depth / 2)))
  const bottom = Math.min(0, ...corners) - .9
  const floor = Math.max(0, ...corners) + .24
  b.box(0, (bottom + floor) / 2, 0, width, floor - bottom, depth, stone)
  return floor
}

// Two connected passenger sections. Their roof glass follows the incline,
// while the vestibules and the window mullions stay upright.
function train(b, night, ground) {
  const grade = (ground(13, 0) - ground(-13, 0)) / 26
  const tilt = [0, 0, Math.atan(grade)]
  const len = Math.hypot(1, grade)
  const base = (ground(13, 0) + ground(-13, 0)) / 2 + .76
  const pane = night ? [.34, .72, 1.24, 29] : [.052, .194, .285, 9]
  b.box(0, base + 1.6, 0, 1.12, 2.71, 2.7, slate)
  for (const k of sides) {
    const x = k * 6.8, y = base + grade * x
    b.box(x, y, 0, 12.7 * len, .47, 2.36, slate, 0, tilt)
    b.box(x, y + .66, 0, 12.7 * len, .95, 2.89, white, 0, tilt)
    b.box(x, y + 2.03, 0, 12.68 * len, 1.87, 2.85, pane, 0, tilt)
    b.box(x, y + 3.02, 0, 12.7 * len, .2, 2.57, white, 0, tilt)
    b.box(x, y + 3.16, 0, 12.06 * len, .1, 2.06, glass, 0, tilt)
    for (const side of sides) {
      b.box(x, y + .58, side * 1.46, 12.69 * len, .12, .05, blue, 0, tilt)
      b.box(x, y + 2.92, side * 1.4, 12.7 * len, .19, .13, white, 0, tilt)
      b.box(13.13 * k, base + grade * 13.13 * k + .72, side * .94, .14, .26, .47, night ? glow : white)
    }
    for (let i = -3; i <= 3; i++) {
      const offset = i * 2.04
      b.box(x + offset, y + grade * offset + 2.1, 0, .1, 2.14, 2.92, steel)
      if (Math.abs(i) === 2) {
        b.box(x + offset, y + grade * offset - .19, 0, .86, .51, 2.31, slate)
      }
    }
  }
}

// The low bridge carries the rails across the Isère. On the hillside we
// sample the snow surface every few metres, including in the passing loop.
function track(b, site, night, ground) {
  const { path, bridge } = site
  const [start] = path[0], [end] = path.at(-1)
  const y0 = ground(...path[0]), y1 = ground(...path.at(-1))
  const bed = (x, z) => bridge ? y0 + (y1 - y0) * (x - start) / (end - start) : ground(x, z)
  if (bridge) {
    const pitch = [0, 0, Math.atan2(y1 - y0, end - start)]
    b.box(0, (y0 + y1) / 2 - .48, 0, Math.hypot(y1 - y0, end - start), 1.13, 3.16, steel, 0, pitch)
    for (let x = start + 9; x < end; x += 16) {
      const top = bed(x, 0), bottom = ground(x, 0) - 1.2
      if (top > bottom) b.box(x, (top + bottom) / 2, 0, 1, top - bottom, 2.19, concrete)
    }
  }
  for (let i = 1; i < path.length; i++) {
    const [a, c] = path[i - 1], [u, v] = path[i]
    const count = Math.ceil(Math.hypot(u - a, v - c) / 5)
    const dx = (u - a) / count, dz = (v - c) / count
    for (let j = 0; j < count; j++) {
      const x = a + j * dx, z = c + j * dz
      const here = bed(x, z) + .33, next = bed(x + dx, z + dz) + .33
      for (const side of sides) {
        const rail = z + side * .79
        b.rod([x, here, rail], [x + dx, next, rail + dz], .104, steel, .104, 4)
      }
      for (const t of [.2, .7]) {
        const h = here + (next - here) * t
        b.box(x + dx * t, h - .31, z + dz * t, .29, .5, 2.48, slate)
      }
    }
  }
  // Reflector at the edge of each section.
  const rail = bed(0, 0)
  b.box(0, rail - .08, 1.48, .16, 1.75, .16, steel)
  b.box(0, rail + .71, 1.48, .2, .19, .2, night ? glow : white)
  if (site.train) train(b, night, ground)
}

function station(b, site, sign, night, ground) {
  const shelter = site.model === 'quai'
  const width = shelter ? 12 : site.upper ? 16 : 30
  const depth = shelter ? 4 : site.upper ? 10 : 18
  const y = platform(b, ground, width, depth)
  const roof = y + (shelter ? 3.6 : 6)
  const face = depth / 2
  const count = Math.ceil(width / 3)
  const bay = width / count
  b.box(0, (roof + y) / 2, -face + .3, width, roof - y, .5, shelter ? larch : slate)
  for (let i = 0; i <= count; i++) {
    const x = i * bay - width / 2
    b.box(x, (y + roof) / 2, face - .19, .24, roof - y, .26, steel)
    if (i === count) continue
    b.box(x + bay / 2, (roof + y) / 2, shelter ? -face + .67 : face - 1.8,
      bay - .17, roof - y - .42, .17, night && i % 3 ? glow : glass)
    b.box(x + bay / 2, roof - .15, face, bay - .47, .12, .09, night ? glow : white)
    if (shelter) b.box(x + bay / 2, y + .49, -.62, bay - .4, .45, .71, timber)
  }
  b.box(0, roof + .16, 0, width + 1.62, .43, depth + 1.81, blue)
  b.box(0, roof + .47, 0, width + 1.69, .2, depth + 1.87, snow)
  if (site.name) {
    const w = shelter ? 5.3 : 8.25
    b.box(0, roof - .29, face + .93, w + .42, w / 4 + .25, .16, slate)
    sign(0, roof - .29, face + 1.03, w, w / 4)
  }
}

// The circular auditorium has a low glazed drum and a timber ribbed dome.
function coupole(b, sign, night, ground) {
  const y = Math.max(0, ground(0, 9), ground(-8, -4), ground(8, -4)) + .15
  const base = Math.min(0, ground(0, -9), ground(-8, 4), ground(8, 4)) - 1
  b.cyl(0, (base + y) / 2, 0, 9.3, y - base, stone, 9.3, null, 24)
  b.cyl(0, y + 1.64, 0, 8.82, 3.28, night ? glow : glass, 8.82, null, 24)
  for (let i = 0; i < 24; i++) {
    const theta = i * Math.PI / 12
    const x = Math.sin(theta), z = Math.cos(theta)
    b.box(8.82 * x, y + 1.64, 8.82 * z, .29, 3.3, .29, timber)
    b.rod([9.84 * x, y + 3.22, 9.84 * z], [6.9 * x, y + 5.34, 6.9 * z], .13, larch)
    b.rod([6.9 * x, y + 5.34, 6.9 * z], [2.41 * x, y + 6.6, 2.41 * z], .11, larch)
  }
  b.cyl(0, y + 3.21, 0, 9.8, .39, timber, 9.8, null, 24)
  b.cyl(0, y + 4.32, 0, 9.84, 2.04, snow, 6.94, null, 24)
  b.cyl(0, y + 5.96, 0, 6.94, 1.25, snow, 2.51, null, 24)
  b.cyl(0, y + 6.58, 0, 2.55, .25, glass, 2.45, null, 12)
  b.box(0, y + 2.85, 9.34, 5.8, 1.46, .22, timber)
  sign(0, y + 2.85, 9.48, 5.6, 1.3)
}

// The three larch climbing towers beside Mont Blanc have staggered
// portholes, climbing holds and a little rope bridge above the snow.
function giants(b, sign, night, ground) {
  const silver = [.61, .57, .51, 8]
  const bridge = Math.max(ground(-4, 0), ground(4, 0)) + 2.5
  for (const [x, z, h] of [[-4.1, 0, 8.2], [4.1, 0, 7.4], [0, -4.5, 9.55]]) {
    const y = ground(x, z)
    for (let i = 0; i < 12; i++) {
      const step = h / 12
      b.cyl(x, y + (i + .5) * step, z, 2.04 - i * .092, step - .018,
        i % 3 ? silver : concrete, 1.96 - i * .092, null, 6)
    }
    b.cyl(x, y - .78, z, 2.13, 1.72, stone, 2.04, null, 6)
    b.cyl(x, y + h + .33, z, 1.03, .76, snow, .28, null, 6)
    for (let i = 0; i < 4; i++) {
      const side = i % 2 ? 1 : -1
      b.cyl(x + side * .44, y + h * (.29 + i * .17), z + 1.53 - i * .15,
        .38, .32, night ? glow : slate, .38, [Math.PI / 2, 0, 0], 10)
      b.box(x + side * .79, y + .56 + i * .49, z + 1.59, .25, .16, .43, orange)
    }
  }
  b.box(0, bridge, 0, 5.4, .26, 1.63, timber)
  for (const side of sides) {
    b.rod([-3, bridge + 1.19, side * .79], [3, bridge + 1.19, side * .79], .063, orange)
    for (let i = -4; i <= 4; i++) b.box(i * .6, bridge + .6, side * .79, .062, 1.2, .06, larch)
  }
  b.box(0, bridge - .45, .92, 4.98, 1.24, .24, timber)
  sign(0, bridge - .45, 1.05, 4.79, 1.12)
}

function ibex(b, night, ground) {
  const y = platform(b, ground, 3.7, 1.4)
  b.box(0, y + .14, 0, 3.77, .31, 1.51, larch)
  for (const k of sides) for (const side of sides) {
    b.rod([k * 1.1, y + .29, side * .25], [k * .64, y + 1.47, side * .26], .11, timber, .21, 6)
  }
  b.rod([-.92, y + 1.56, 0], [.85, y + 1.64, 0], .51, larch, .56, 8)
  b.rod([.63, y + 1.74, 0], [1.01, y + 2.46, 0], .45, larch, .29, 7)
  b.box(1.23, y + 2.51, 0, .86, .51, .64, timber, 0, [0, 0, -.26])
  for (const k of sides) {
    b.box(1.19, y + 2.62, k * .33, .09, .09, .05, night ? glow : snow)
    const tip = [k * .1 + .4, y + 3.36, k * .34]
    b.rod([1.13, y + 2.72, k * .18], tip, .13, stone, .096, 6)
    b.rod(tip, [-.23, y + 3.2, k * .42], .096, stone, .02, 6)
  }
}

function cabin(b, site, sign, night, ground) {
  const restaurant = site.model === 'sanglier'
  const park = site.model === 'spark'
  const width = restaurant ? 12 : park ? 9 : 13
  const depth = restaurant ? 16 : park ? 8 : 10
  const y = platform(b, ground, width, depth)
  const h = park ? 3.8 : 5.65, face = depth / 2
  b.box(0, y + h / 2, 0, width, h, depth, timber)
  for (const k of sides) {
    const pitch = [0, 0, -k * .36]
    const roof = y + h + width * .089
    b.box(k * width / 4, roof, 0, width * .61, .35, depth + 2.2, slate, 0, pitch)
    b.box(k * width / 4, roof + .27, 0, width * .62, .2, depth + 2.31, snow, 0, pitch)
    b.rod([k * width * .49, y + h - .15, face + .46], [0, y + h + width * .18, face + .46], .17, larch)
    for (let i = 0; i < 4; i++) {
      b.box(k * width * .5, y + h * .54, (i - 1.5) * depth / 4, .21, 1.86, depth * .16, night ? glow : glass)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * width * .19
    b.box(x, y + h * .51, face + .08, width * .16, h * .8, .22, night ? glow : glass)
    b.box(x - width * .09, y + h / 2, face + .31, .19, h, .41, larch)
    b.box(x, y + h + width * (.081 - .03 * Math.abs(i)), face + .15,
      width * .2, width * (.16 - .06 * Math.abs(i)), .2, larch)
  }
  b.box(0, y + h * .76, face + .65, 6.8, 1.64, .24, park ? blue : timber)
  sign(0, y + h * .76, face + .8, 6.6, 1.48)
  if (restaurant) {
    const red = [.72, .022, .027, 8]
    b.box(0, y - .08, face + 2.1, width + .3, .33, 4.36, larch)
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.74
      const bottom = Math.min(y - .6, ground(x, face + 4) - 1)
      b.box(x, (y + bottom) / 2, face + 4, .21, y - bottom, .21, timber)
      b.box(x, y + .68, face + 4, .09, 1.29, .09, steel)
      b.box(x, y + .83, face + 2.1, 1.39, .16, 1.12, larch)
      b.box(x, y + .44, face + 2.1, .2, .79, .26, slate)
      for (const k of sides) {
        b.box(x + k * .94, y + .38, face + 2.1, .55, .57, 1.1, red)
        b.box(x + k * 1.14, y + .82, face + 2.1, .14, .7, 1.1, red)
      }
    }
    b.box(0, y + 1.27, face + 4, width, .13, .12, steel)
  } else if (park) {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.54
      b.box(x, y + .54, face + .3, 1.09, .42, .12, [[.08,.64,.19,8], blue, orange, slate][i])
    }
  }
}

// Long, offset glazed wings of Les Arcs Panorama above the Mont Blanc turn.
function club(b, night, ground) {
  for (let i = -3; i <= 3; i++) {
    const x = i * 13, z = Math.abs(i) * -3.4
    const floor = Math.max(ground(x, z + 7), ground(x, z - 7))
    const low = Math.min(ground(x, z + 7), ground(x, z - 7)) - 6
    const h = 2.9 * (i > 0 ? 6 : 7)
    b.box(x, (low + floor) / 2, z, 13, floor - low, 14, stone)
    b.box(x, floor + h / 2, z, 13, h, 14, timber)
    b.box(x, floor + h, z, 13.46, .42, 16, snow)
    for (let j = 0; j < h / 2.9; j++) {
      const y = floor + 2.9 * j
      b.box(x, y + 1.43, z + 7, 12.59, 2.39, .18, night && (i + j) % 3 ? glow : glass)
      b.box(x, y, z + 7.4, 13, .2, 1.32, concrete)
      b.box(x, y + .67, z + 7.97, 13, .84, .12, larch)
    }
    for (let k = -2; k <= 2; k++) b.box(x + k * 2.53, floor + h / 2, z + 7.44, .17, h, .91, timber)
  }
}

// The big timber steps, swing and wind vane at L'Envol de Cachette.
function launch(b, sign, night, ground) {
  const deck = Math.max(ground(-6, -2), ground(5, 2), 0) + .35
  for (let i = 0; i < 6; i++) {
    const width = 8.3 - i * .98
    b.box(-1.5, deck + i * .43, 0, width, .46, 4.8 - i * .58, i % 2 ? larch : timber)
    b.box(-1.5, deck + i * .43 + .26, 0, width, .07, 4.8 - i * .58, snow)
  }
  b.box(-1.5, deck - 1.68, 0, 8.18, 3.2, 4.55, timber)
  b.box(4.65, deck - 1.55, .4, 4.23, 3.24, 3.2, timber)
  swing(b, 4.65, deck + .09, .4)
  const x = -6.1
  const foot = ground(x, .3)
  b.cyl(x, foot + 2.1, .3, .11, 5.3, timber)
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? -1 : 1
    b.box(x + side * .43, foot + 1.4 + i * .36, .3, 1.38, .23, .18, i === 4 ? orange : larch)
  }
  b.box(x, foot + 4.51, .3, 1.75, .08, .08, slate)
  b.box(x + .57, foot + 4.68, .3, .48, .3, .1, night ? glow : orange)
  b.box(4.65, deck + 3.81, .4, 4.25, .92, .16, timber)
  sign(4.65, deck + 3.81, .5, 4.18, .86)
}

export function draw(b, site, sign, night, ground) {
  if (site.model === 'pennant') return pennant(b, site, night)
  if (site.model === 'box' || site.model === 'rainbow') return rail(b, site, night, ground)
  if (site.model === 'voie') return track(b, site, night, ground)
  if (site.model === 'gare' || site.model === 'quai') return station(b, site, sign, night, ground)
  if (site.model === 'coupole') return coupole(b, sign, night, ground)
  if (site.model === 'geants') return giants(b, sign, night, ground)
  if (site.model === 'animaux') return ibex(b, night, ground)
  if (site.model === 'club') return club(b, night, ground)
  if (['sanglier', 'spark', 'grange'].includes(site.model)) return cabin(b, site, sign, night, ground)
  if (site.model === 'envol') return launch(b, sign, night, ground)
  residences(b, ground, night, site.name && sign, buildings[site.model])
}
