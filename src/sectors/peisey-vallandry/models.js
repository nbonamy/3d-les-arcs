import { concrete, glass, glow, larch, residences, sides, slate, snow, stone, timber } from '../architecture.js'

const cranberry = [.64, .037, .025, 8]
const spruce = [.026, .175, .133, 8]
const ochre = [.85, .42, .084, 8]
const steel = [.28, .34, .41, 8]

const lodgings = {
  'mont-blanc': { count: 2, floors: 4, width: 11, depth: 18 },
  melezes: { count: 2, floors: 5, width: 15.5, depth: 12 },
  cret: { count: 2, floors: 6, width: 17, depth: 17 },
  cimes: { count: 4, floors: 5, width: 15, depth: 18 },
  neiges: { count: 2, floors: 4, width: 11.5, depth: 15 },
  emmanuelle: { count: 2, floors: 4, width: 16, depth: 13 },
  parchey: { count: 3, floors: 5, width: 17.5, depth: 19 },
}

// Keep the fronts above the high corner and bury the backs on the falling grade.
function slab(b, ground, w, d, z, extra = .18) {
  const samples = sides.flatMap(i => sides.map(j => ground(i * w / 2, z + j * d / 2)))
  const bottom = Math.min(...samples, 0) - 1
  const top = Math.max(...samples, 0) + extra
  b.box(0, (top + bottom) / 2, z, w, top - bottom, d, stone)
  return top
}

function deck(b, ground, y, z, w, d, x = 0) {
  for (const k of sides) {
    for (let i = -2; i <= 2; i++) {
      const px = x + i * (w - .65) / 4, pz = z + k * (d - .55) / 2
      const bottom = Math.min(y - .55, ground(px, pz) - .8)
      b.box(px, (bottom + y) / 2, pz, .23, y - bottom, .23, timber)
    }
    b.box(x, y - .35, z + k * (d - .55) / 2, w, .4, .25, timber)
  }
  b.box(x, y - .09, z, w, .18, d, larch)
}

function fence(b, y, z, width) {
  for (let i = -3; i <= 3; i++) b.box(i * width / 6, y + .55, z, .1, 1.1, .1, slate)
  for (const h of [.31, .62, 1.06]) b.box(0, y + h, z, width + .13, .065, .075, steel)
}

function plaque(b, sign, x, y, z, w, colour) {
  const h = w / 4.4
  b.box(x, y, z, w + .22, h + .2, .18, colour)
  sign(x, y, z + .101, w, h)
}

// A round orientation table and a viewfinder looking across the Ponturin.
function panorama(b, sign, night, ground) {
  const y = Math.max(...sides.map(i => ground(i * 5, 2.8))) + .24
  deck(b, ground, y, 0, 11.5, 5.7)
  fence(b, y, -2.72, 11.1)
  for (let i = -7; i <= 7; i++) b.box(0, y + .012, i * .37, 11.45, .026, .345, timber)
  picnic(b, .42, y, -.66)
  for (const k of sides) {
    b.box(.42, y + .57, -.66 + k * .81, 2.37, .1, .41, cranberry)
    b.box(.42, y + .82, -.66 + k * 1.05, 2.4, .73, .1, larch)
    b.box(.42, y + .85, -.66 + k * .98, 2.35, .59, .08, cranberry)
  }
  b.cyl(-3.2, y + .46, .1, .66, 1, timber, .5, null, 8)
  b.cyl(-3.2, y + 1.04, .1, 1.24, .2, night ? glow : concrete, 1.16, null, 12)
  b.cyl(-3.2, y + 1.168, .1, .9, .06, spruce, .92, null, 12)
  for (const x of [-3.2, -3.72, -2.68]) b.box(x, y + 1.206, .1, .04, .013, 1.22, snow)
  b.cyl(3.9, y + .64, -1.6, .13, 1.4, steel, .08, null, 8)
  b.rod([3.9, y + 1.36, -1.25], [3.9, y + 1.65, -2.1], .14, slate, .23)
  b.rod([3.9, y + 1.62, -2.08], [3.9, y + 1.67, -2.15], .2, glass)
  for (const i of sides) b.box(i * 1.9, y + .93, 1.65, .21, 1.86, .21, timber)
  plaque(b, sign, 0, y + 1.76, 1.72, 4.85, spruce)
}

// Snow Sim draws the Vallandry terminal. The visitor wing occupies its north side.
function museum(b, sign, night, ground) {
  const y = slab(b, ground, 18, 7, -1)
  b.box(0, y + 2.65, -1, 18, 5.3, 7, slate)
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.96
    b.box(x, y + 2.4, 2.52, 1.8, 4.5, .15, night && i % 3 ? glow : glass)
    for (const k of sides) b.box(x + k * .87, y + 2.65, 2.82, .13, 5.3, .7, concrete)
  }
  for (const k of sides) {
    b.box(k * 9.02, y + 2.4, -1, .14, 4.5, 6.7, night ? glow : glass)
    for (let j = -3; j <= 3; j++) b.box(k * 9.21, y + 2.65, j - 1, .4, 5.3, .15, larch)
  }
  b.box(0, y + 5.4, -.4, 19.8, .48, 9.8, concrete)
  b.box(0, y + 5.75, -.4, 19.9, .25, 9.91, snow)
  plaque(b, sign, 0, y + 4.55, 3.25, 9.25, slate)
  deck(b, ground, y, 4.42, 18.94, 3.86)
  fence(b, y, 6.27, 18.5)
  for (const x of [-5, 5]) {
    b.box(x, y + .47, 5, 3.55, .16, .6, timber)
    for (const k of sides) b.box(x + k * 1.36, y + .2, 5, .2, .47, .6, slate)
  }
}

function picnic(b, x, y, z) {
  for (const k of sides) {
    b.box(x + k * .84, y + .37, z, .18, .8, .6, timber)
    b.box(x + k * .84, y + .34, z, .18, .14, 1.98, timber)
    b.box(x, y + .46, z + k * .81, 2.4, .13, .43, larch)
  }
  b.box(x, y + .83, z, 2.45, .16, .82, larch)
}

// The lunch camera looks along +z from the near bench. Leave the middle
// clear for the selected dish, with a folded cloth on the downhill side.
function setting(b, x, y, z) {
  const pewter = [.75, .81, .84, 8]
  const linen = [.92, .85, .72, 8]
  for (let i = -2; i <= 2; i++) {
    const tone = i % 2 ? [.46, .22, .09, 8] : larch
    b.box(x, y + .002, z + i * .164, 2.45, .012, .159, tone)
  }
  b.box(x, y + .016, z - .04, .65, .016, .72, linen)
  for (const k of sides) {
    for (const d of [.28, .294]) b.box(x + k * d, y + .024, z - .04, .007, .006, .72, cranberry)
    b.box(x + k * .36, y + .017, z - .15, .026, .016, .19, timber)
    b.box(x + k * .36, y + .017, z - .039, .017, .012, .04, pewter)
  }
  b.box(x - .351, y + .018, z + .035, .036, .01, .126, pewter)
  b.box(x + .36, y + .018, z - .012, .045, .01, .024, pewter)
  for (const dx of [-.018, -.006, .006, .018]) b.box(x + .36 + dx, y + .018, z + .033, .006, .01, .07, pewter)
  b.box(x + .52, y + .017, z - .08, .18, .018, .34, cranberry)
  b.box(x + .52, y + .028, z - .18, .18, .006, .017, linen)
  for (const k of sides) {
    const a = x - .51 + k * .057
    b.cyl(a, y + .069, z + .24, .043, .12, k > 0 ? linen : timber, .032, null, 10)
    b.cyl(a, y + .144, z + .24, .034, .032, pewter, .024, null, 10)
  }
}

// Overlapping courses of larch shingles give the Mélèza shelters their cone shape.
function forest(b, sign, night, ground) {
  const x = sign ? -3.5 : 0
  const y = Math.max(...sides.flatMap(k => sides.map(j => ground(x + k * 2.1, j * 2.1)))) + .12
  const h = y - Math.min(ground(x, 0) - 2.4, -1)
  b.cyl(x, y - h / 2, 0, 2.75, h, timber, 2.84, null, 10)
  b.cyl(x, y + .84, 0, 2.64, 1.68, larch, 2.78, null, 10)
  for (let i = 0; i < 6; i++) {
    const r = 3.08 - .46 * i
    b.cyl(x, y + 1.92 + i * .66, 0, r, .84, i % 2 ? larch : timber, r - .71, [0, i * .31, 0], 10)
  }
  b.cyl(x, y + 5.43, 0, .74, .69, snow, .12, null, 10)
  b.box(x, y + 1.17, 2.46, 1.9, 2.34, .7, timber)
  b.box(x, y + 1.14, 2.84, 1.48, 2.27, .12, night ? glow : slate)
  for (const k of sides) b.box(x + k * 2.25, y + 1.17, 1.15, .55, .76, .64, night ? glow : glass)
  if (sign) {
    const level = Math.max(ground(1, -1), ground(5, 1)) + .25
    deck(b, ground, level, 0, 6.1, 3.1, 3.24)
    picnic(b, 3.25, level, 0)
    for (const side of sides) {
      const px = 3.24 + side * 2.17
      b.box(px, level + 1.76, -1.3, .33, 3.55, .34, timber)
      b.cyl(px, level + 3.78, -1.3, .44, .75, ochre, .03, null, 6)
    }
    plaque(b, sign, 3.24, level + 2.77, -1.05, 5.34, spruce)
  }
}

// Sloping panels meet along the ridge. Infill battens close the two gables.
function roof(b, x, y, z, width, depth, colour, pitch = .32) {
  const half = width / 2 + .75
  for (const k of sides) {
    const angle = [0, 0, -k * Math.atan(pitch)]
    const w = Math.hypot(half, half * pitch) + .1
    const h = y + (width - half) * pitch / 2
    b.box(x + k * half / 2, h, z, w, .29, depth + 1.65, slate, 0, angle)
    b.box(x + k * half / 2, h + .245, z, w + .08, .24, depth + 1.7, snow, 0, angle)
  }
  for (let i = -5; i <= 5; i++) {
    const h = (5.5 - Math.abs(i)) * pitch * width / 11 + .05
    b.box(x + i * width / 11, y + h / 2, z, width / 11, h, depth, colour)
  }
}

function chair(b, x, y, z, colour) {
  for (const k of sides) {
    b.box(x, y + .29, z, .77, .078, 1.28, timber, 0, [k * .46, 0, 0])
  }
  b.box(x, y + .52, z, .83, .11, 1.06, colour)
  b.box(x, y + 1, z - .71, .83, .11, 1.11, colour, 0, [1.13, 0, 0])
}

const huts = {
  enfants: [20, 10.4, 6.1, larch],
  saveurs: [11.4, 8.6, 3.8, timber],
  blanche: [16, 11, 5.35, timber],
  fragola: [16, 11, 4.1, cranberry],
  kitz: [17.6, 10.9, 4.5, spruce],
}

function chalet(b, model, sign, night, ground) {
  const [w, d, h, paint] = huts[model]
  const z = -2.35, wall = z + d / 2
  const y = slab(b, ground, w, d, z)
  const top = y + h
  b.box(0, y + h / 2, z, w, h, d, model === 'enfants' ? larch : timber)
  for (const k of sides) {
    for (let i = -1; i <= 1; i++) {
      b.box(k * w / 2, y + 1.75, z + i * d / 3.4, .14, 1.97, 1.51, night ? glow : glass)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * (w - .35) / 7
    b.box(x, y + 1.52, wall, w / 7 - .31, 2.56, .13, night && i % 3 ? glow : glass)
    b.box(x, y + 1.52, wall + .1, .085, 2.56, .12, larch)
  }
  if (model === 'fragola') {
    // Tall glazed end of the shed roof at the Derby approach.
    for (let i = 0; i < 10; i++) {
      const h = (i + .5) * .39
      b.box((i - 4.5) * w / 10, top + h / 2, z, w / 10, h, d, i % 2 ? paint : timber)
      b.box((i - 4.5) * w / 10, top + h / 2, wall, w / 10 - .17, h - .1, .11, night ? glow : glass)
    }
    const angle = [0, 0, Math.atan(3.9 / w)]
    b.box(0, top + 1.95, z, 18.45, .35, d + 2.61, slate, 0, angle)
    b.box(0, top + 2.24, z, 18.5, .28, d + 2.66, snow, 0, angle)
  } else {
    roof(b, 0, top, z, w, d, paint)
    b.box(-w * .25, top + 1.1, z - 1, .83, w * .17 + 1, .94, stone)
    b.box(-w * .25, top + 1.65 + w * .085, z - 1, 1.02, .17, 1.15, snow)
  }
  if (model === 'enfants') {
    for (const k of sides) {
      const x = k * 5.5
      b.box(x, top - .38, wall, 4.2, 1.84, 2.08, timber)
      b.box(x, top - .4, wall + 1.05, 2.9, 1.53, .15, night ? glow : glass)
      roof(b, x, top + .54, wall, 4.2, 2.1, larch, .5)
    }
  }
  const extended = model === 'blanche'
  const length = extended ? 6.84 : 5
  deck(b, ground, y, wall + length / 2, w, length)
  if (extended) fence(b, y, wall + length - .12, w - .18)
  b.box(0, y + 3.1, wall + .48, w + .28, .27, 1.25, paint)
  for (const k of sides) {
    b.box(k * (w / 2 - .24), y + 1.56, wall + .85, .25, 3.1, .25, larch)
    picnic(b, k * w * .32, y, wall + 2.43)
    if (model === 'enfants' && k < 0) setting(b, k * w * .32, y + .91, wall + 2.43)
    chair(b, k * 1.12, y, wall + 3.42, extended ? ochre : cranberry)
  }
  if (model === 'saveurs') {
    b.box(4.95, y + 2.25, wall + 3.67, .1, 4.51, .1, steel)
    b.box(4.42, y + 3.96, wall + 3.67, 1.01, .81, .08, glass)
  }
  plaque(b, sign, 0, y + 3.45, wall + 1.15, Math.min(7.5, w * .57), paint)
}

// The Villaret chapel has a timber bellcote. Sainte-Trinité has a square
// masonry clock tower and a short needle rising above the Peisey roofs.
function church(b, big, night, ground) {
  const w = big ? 14 : 6.4, d = big ? 24 : 10
  const y = slab(b, ground, w, d, 0), h = big ? 9.5 : 4.45
  b.box(0, y + h / 2, 0, w, h, d, concrete)
  roof(b, 0, y + h, 0, w, d, concrete, .39)
  for (const k of sides) {
    for (const p of big ? [-.36, -.12, .12, .36] : [-.22, .22]) {
      b.box(k * w / 2, y + h * .65, d * p, .15, h * .32, w * .098, night ? glow : glass)
    }
  }
  b.box(0, y + h * .23, d / 2, w * .32, h * .46, .42, stone)
  b.box(0, y + h * .21, d / 2 + .22, w * .24, h * .42, .15, timber)
  const x = big ? -6 : 0, z = big ? -6.5 : 3.55
  const top = y + (big ? 36 : 8.4)
  const size = big ? 5.5 : 1.44
  const bottom = big ? Math.min(y - 2, ground(x, z) - 2) : y + h
  b.box(x, (top + bottom) / 2, z, size, top - bottom, size, big ? stone : timber)
  for (const k of sides) {
    const c = night ? glow : slate
    b.box(x + k * size / 2, top - .55 * size, z, .14, .74 * size, .38 * size, c)
    b.box(x, top - .55 * size, z + k * size / 2, .38 * size, .74 * size, .14, c)
    if (big) {
      b.cyl(x, top - 8.5, z + k * 2.81, 1.39, .15, snow, 1.39, [Math.PI / 2, 0, 0], 12)
      b.box(x, top - 7.99, z + k * 2.93, .12, 1.11, .13, slate)
      b.box(x + .37, top - 8.5, z + k * 2.93, .84, .12, .13, slate)
    }
  }
  const spike = big ? 10 : 1.6
  b.box(x, top, z, size * 1.18, .35, size * 1.18, slate)
  b.cyl(x, top + spike / 2, z, size * .82, spike, slate, .04, [0, Math.PI / 4, 0], 4)
  b.box(x, top + spike + .46, z, .1, 1.8, .1, timber)
  b.box(x, top + spike + .69, z, 1, .1, .1, timber)
}

export function draw(b, site, sign, night, ground) {
  const { model } = site
  if (lodgings[model]) {
    return residences(b, ground, night, site.name && sign, { ...lodgings[model], gables: true })
  }
  if (model === 'trinite' || model === 'chapelle') return church(b, model === 'trinite', night, ground)
  if (model === 'museum') return museum(b, sign, night, ground)
  if (model === 'belvedere') return panorama(b, sign, night, ground)
  if (model === 'meleza' || model === 'cone') return forest(b, site.name && sign, night, ground)
  return chalet(b, model, sign, night, ground)
}
