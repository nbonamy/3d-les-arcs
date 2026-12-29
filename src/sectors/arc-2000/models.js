// Local +z faces the ski approach. Foundations follow the grade under each bay.
import { pennant } from '../parks.js'
import { concrete, glass, glow, larch, orange, residences, sides, slate, snow, stone, timber } from '../architecture.js'

const steel = [.28, .34, .41, 8]
const copper = [.15, .29, .24, 8]
const red = [.48, .07, .034, 8]
const ice = [.48, .7, .84, 8]

function plinth(b, ground, x, z, w, d, colour = stone) {
  const feet = sides.flatMap(i => sides.map(j => ground(x + i * w / 2, z + j * d / 2)))
  const y = Math.max(ground(x, z), ...feet) + .27
  const bottom = Math.min(...feet) - 1
  b.box(x, (y + bottom) / 2, z, w, y - bottom, d, colour)
  return y
}

function plaque(b, sign, x, y, z, width) {
  b.box(x, y, z, width + .24, width / 4 + .19, .16, timber)
  sign(x, y, z + .09, width, width / 4)
}

// The two cantilevers diverge from the access deck on the rock spine.
function passerelle(b, sign, night, ground) {
  const y = Math.max(ground(0, 5), ground(0, 8), ground(-2, 4)) + 2.76
  const foot = ground(0, 7.9) + .1
  b.box(0, y, 4.45, 2.71, .31, 2.2, steel)
  for (let i = 0; i < 10; i++)
    b.box(0, y + (foot - y) * (i + 1) / 10, 5.6 + .24 * i, 2.35, .29, .29, steel)
  for (const k of sides) {
    b.box(k * 1.17, foot + .39, 7.81, .11, 1.91, .11, slate)
    b.rod([k * 1.17, y + 1.36, 5.5], [k * 1.17, foot + 1.23, 7.81], .072, slate, .072, 4)
    // The deck grating, handrails and bracing follow the diagonal span.
    const point = (t, h, across) => [k * (10.62 * t + .426 * across), y + h, 5 * (1 - t) + .905 * across]
    for (let j = -3; j <= 3; j++)
      b.rod(point(.03, 0, j * .33), point(1, 0, j * .33), .223, steel, .223, 4)
    for (const side of sides) {
      const rail = side * 1.09
      for (const level of [-.21, .71, 1.36]) {
        const r = level < 0 ? .14 : .064
        b.rod(point(.11, level, rail), point(1, level, rail), r, slate, r, 4)
      }
      for (let j = 1; j <= 6; j++)
        b.rod(point(j / 6, 0, rail), point(j / 6, 1.36, rail), .057, steel, .057, 4)
      const [x, , z] = point(.38, 0, rail)
      const foot = Math.min(ground(x, z) - .56, y - 1.84)
      b.box(x, (foot + y) / 2, z, .29, y - foot, .29, slate)
      b.rod([x, foot + .4, z], point(.93, -.28, rail), .15, steel, .15, 5)
    }
    b.rod(point(1, 1.36, -1.11), point(1, 1.36, 1.11), .081, slate, .081, 5)
    for (let pane = -3; pane <= 3; pane++) {
      const [x, , z] = point(1, 0, pane * .31)
      b.box(x, y + .72, z, .18, 1.27, .32, ice)
    }
    b.box(k * 1.72, y + .75, 3.32, .11, 1.69, .14, night ? glow : slate)
  }
  plaque(b, sign, 0, y + 1, 3.53, 4.1)
}

// The Varet terrace has a heavy concrete base and a dark glass pavilion.
function varet(b, sign, night, ground) {
  const y = plinth(b, ground, 0, 0, 20, 13, concrete)
  // The lower gallery opens onto the station side below the terrace.
  const entrance = ground(5.75, 6.6)
  b.box(5.75, entrance + 1.77, 6.58, 4.36, 3.82, .25, slate)
  for (const k of sides)
    b.box(5.75 + k * .95, entrance + 1.63, 6.73, 1.69, 3.24, .12, night ? glow : glass)
  b.box(5.75, entrance + 3.76, 6.89, 5.29, .29, 1.26, steel)
  for (let x = -8; x <= 8; x += 2)
    b.box(x, y - 2.8, 6.51, 1.73, 1.14, .14, night && x % 4 === 0 ? glow : glass)
  b.box(0, y + 1.88, -2.52, 18, 3.8, 7, glass)
  for (let x = -9; x <= 9; x += 3) {
    b.box(x, y + 1.87, 1, .25, 3.74, .3, slate)
    b.box(x, y + .68, 6.3, .11, 1.37, .1, steel)
    if (night && x < 9) b.box(x + 1.52, y + 3.13, 1, 2.54, .23, .05, glow)
  }
  b.box(0, y + 1.35, 6.3, 19.82, .09, .11, slate)
  b.box(0, y + 4, -2, 19.4, .64, 8.52, slate)
  b.box(0, y + 4.39, -2, 19.45, .16, 8.61, snow)
  for (const x of [-7, -3.5, 3.5, 7]) table(b, x, y, 3.84)
  plaque(b, sign, 0, y + 3.76, 2.38, 6)
}

function table(b, x, y, z) {
  b.box(x, y + .86, z, 2.28, .13, .86, larch)
  for (const k of sides) {
    b.box(x + k * .69, y + .4, z, .14, .8, 1.59, timber)
    b.box(x, y + .46, z + k * .78, 2.29, .12, .32, larch)
  }
}

function balcony(b, sign, night, ground) {
  const y = plinth(b, ground, 0, 0, 10, 7, timber)
  for (let i = 0; i < 4; i++) {
    const z = 2.47 - i * 1.57
    b.box(0, y + i * .24, z, 9.94, .46 + i * .48, 1.56, larch)
    b.box(0, y + i * .48 + .23, z, 9.97, .08, 1.56, snow)
  }
  for (const x of [-3.6, 3.6]) {
    b.box(x, y + 1.02, 2.5, .15, 1.67, .17, slate)
    b.box(x, y + 1.67, 2.5, .33, .18, .24, night ? glow : larch)
    for (const k of sides)
      b.rod([x + k * .12, y + 1.82, 2.23], [x + k * .12, y + 1.89, 2.76], .11, night ? glow : slate, .17, 6)
  }
  for (const k of sides) b.box(k * 2.2, y + 2.48, -2.54, .19, 1.97, .24, timber)
  plaque(b, sign, 0, y + 3.31, -2.34, 5.44)
}

function stationHut(b, site, night, ground) {
  const launch = site.model === 'tyrolienne'
  const width = launch ? 6.2 : 7
  const y = plinth(b, ground, 0, 0, width, 4.2)
  b.box(0, y + 1.49, 0, width, 3, 4.2, launch ? slate : timber)
  b.box(0, y + 1.86, 2.14, width - .42, 1.3, .16, night ? glow : glass)
  b.box(0, y + 3.17, 0, width + .49, .42, 4.8, slate)
  b.box(0, y + 3.46, 0, width + .55, .19, 4.9, snow)
  for (const k of sides) {
    b.box(1.37 * k, y + 1.88, 2.25, .16, 1.51, .12, steel)
    b.box(2.36 * k, y + 2.3, 2.19, .17, 4.91, .21, slate)
  }
  if (launch) {
    b.box(0, y + 4.58, 2.18, 5.12, .42, .39, orange)
    for (const k of sides) b.box(k * 1.12, y + 4.3, 1.55, .22, .24, 2.9, steel)
  } else {
    b.box(0, y + 1.6, 2.28, 1.97, 2.64, .18, orange)
    b.box(0, y + 1.93, 2.39, 1.36, .44, .08, snow)
    b.box(0, y + 1.93, 2.39, .44, 1.36, .08, snow)
    b.box(-2.2, y + 5.31, -.72, .12, 4.44, .12, steel)
    b.box(-2.2, y + 7.61, -.72, .22, .29, .22, night ? glow : orange)
  }
}

// On the Arcabulle approach the café is a dome on a glazed circular base.
function bulle(b, sign, night, ground) {
  const y = plinth(b, ground, 0, 0, 17.5, 16, timber)
  const rings = [[7.5, 7.5, 2.56, night ? glow : glass], [7.6, 6.61, 2.31, slate],
    [6.61, 4.43, 1.99, steel], [4.43, 1.1, 1.12, snow], [1.1, .95, .31, slate]]
  let bottom = y
  for (const [r, top, h, material] of rings) {
    b.cyl(0, bottom + h / 2, -.3, r, h, material, top, null, 16)
    bottom += h
  }
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    b.box(7.5 * Math.sin(a), y + 1.26, 7.5 * Math.cos(a) - .3, .27, 2.59, .27, steel)
  }
  b.box(0, y + 1.4, 7.01, 3.5, 2.91, 1.8, slate)
  b.box(0, y + 1.13, 7.94, 2, 2.26, .12, night ? glow : glass)
  plaque(b, sign, 0, y + 2.87, 8.06, 4.62)
}

function gable(b, x, y, z, width, depth) {
  for (const k of sides) {
    const tilt = [0, 0, -.38 * k]
    const center = x + k * width * .25
    b.box(center, y + width * .09, z, width * .553, .39, depth, timber, 0, tilt)
    b.box(center, y + width * .09 + .24, z, width * .554, .18, depth + .08, snow, 0, tilt)
  }
  for (let i = 0; i < 4; i++)
    b.box(x, y + width * (.014 + i * .048), z, width * (.86 - .22 * i), width * .054, depth - 1.8 - i * .02, timber)
}

const chalets = {
  chalets: [21, 19, 6.34], spot: [18, 15, 5.17], pre: [16, 12, 4.5],
  belliou: [11, 7, 3.56], 'st-jacques': [5.45, 4.1, 3.08],
}

function chalet(b, site, sign, night, ground) {
  const [w, d, h] = chalets[site.model]
  const chapel = site.model === 'st-jacques'
  const terrace = site.name ? 4 : 0
  const y = plinth(b, ground, 0, 0, w, d)
  const face = d / 2 - terrace
  const timberFace = site.model === 'pre' ? larch : timber
  b.box(0, y + h / 2, -terrace / 2, w, h, d - terrace, stone)
  b.box(0, y + h * .74, -terrace / 2, w + .1, h * .55, d - terrace + .1, timberFace)
  b.box(0, y + 1.18, face + .09, 1.59, 2.38, .19, timber)
  b.box(0, y + 1.53, face + .2, .75, .83, .06, night ? glow : glass)
  gable(b, 0, y + h, -terrace / 2, w + 1.23, d - terrace + 1.66)
  for (const k of sides) {
    const count = Math.floor((w - 2) / 5)
    for (let j = 0; j < count; j++) {
      const x = k * (j + 1) * 2.77
      b.box(x, y + h * .51, face + .09, 1.96, h * .51, .19, night ? glow : glass)
      b.box(x, y + h * .51, face + .21, .13, h * .51, .12, larch)
      b.box(x, y + h * .25, face + .26, 2.16, .16, .38, timber)
    }
    if (terrace) {
      table(b, k * w * .3, y, face + 2)
      b.box(k * (w / 2 - .23), y + .61, face + 1.89, .21, 1.21, 4.32, larch)
    }
  }
  if (chapel) {
    b.box(0, y + h + 1.28, 1, 1.06, 1.61, 1.09, slate)
    b.cyl(0, y + h + 2.66, 1, 1, 1.51, copper, 0, [0, Math.PI / 4, 0], 4)
    b.box(0, y + h + 3.64, 1, .09, .93, .13, slate)
    b.box(0, y + h + 3.8, 1, .61, .1, .13, slate)
  } else {
    b.box(-w * .27, y + h + w * .06, -d * .3, .88, w * .18 + 1.4, .89, stone)
    b.box(-w * .27, y + h + w * .15 + .72, -d * .3, 1.13, .18, 1.14, slate)
  }
  if (site.name) plaque(b, sign, 0, y + h - .18, face + .92, 6.38)
}

// Arc 2000's high stepped hotel contrasts with the narrow, pitched bays below.
function aiguille(b, sign, night, ground) {
  for (let i = -2; i <= 2; i++) {
    const x = 11.6 * i, z = -Math.abs(i) * 1.15
    const base = plinth(b, ground, x, z, 11.6, 12.5)
    const floors = 10 - 2 * Math.abs(i)
    const h = 2.92 * floors
    b.box(x, base + h / 2, z, 11.59, h, 12.5, timber)
    b.box(x, base + h + .14, z, 11.62, .41, 15.29, slate)
    b.box(x, base + h + .45, z, 11.63, .22, 15.36, snow)
    for (const k of sides) {
      const wall = z + k * 6.25
      for (let f = 0; f < floors; f++) {
        const y = base + f * 2.92
        b.box(x, y + 1.47, wall, 10.96, 2.33, .24, night && (i + f) % 3 === 0 ? glow : glass)
        b.box(x, y + .11, wall + k * .66, 11.55, .23, 1.47, concrete)
        b.box(x, y + .69, wall + k * 1.27, 11.27, .93, .12, f % 4 === 3 ? red : larch)
      }
      for (let bay = -2; bay <= 2; bay++)
        b.box(x + bay * 2.81, base + h / 2, wall + k * .61, .22, h, 1.58, timber)
    }
    if (!i) plaque(b, sign, 0, base + 3.11, z + 7.79, 7.19)
  }
}

function horloge(b, sign, night, ground) {
  const y = plinth(b, ground, 0, 0, 15, 10)
  b.box(0, y + 5.8, 0, 15, 11.6, 10, concrete)
  for (const k of sides) {
    gable(b, k * 5.15, y + 11.67, 0, 6, 11.48)
    b.box(k * 5.12, y + 6.15, 5, 4.93, 10.87, .29, larch)
    for (let f = 0; f < 4; f++) {
      const sill = y + .78 + f * 2.74
      b.box(k * 5.17, sill + .99, 5.16, 2.48, 1.92, .16, night && f !== 1 ? glow : glass)
      for (const side of sides)
        b.box(k * 5.17 + side * 1.57, sill + .99, 5.22, .58, 1.96, .14, red)
      b.box(k * 5.17, sill, 5.3, 3.06, .16, .6, timber)
    }
  }
  b.box(0, y + 7.75, .38, 5.4, 15.52, 11.8, red)
  b.box(0, y + 2.5, 6.3, 3.31, 5.01, .16, timber)
  b.box(0, y + 1.67, 6.41, 2.38, 3.19, .12, night ? glow : glass)
  plaque(b, sign, 0, y + 4.68, 6.51, 5.53)
  b.box(0, y + 15.81, .38, 6.4, .58, 12.55, slate)
  b.box(0, y + 16.23, .38, 6.47, .28, 12.58, snow)
  b.cyl(0, y + 19.25, 3.09, 4.48, 6, copper, 0, [0, Math.PI / 4, 0], 4)
  b.box(0, y + 22.54, 3.09, .12, 1.83, .12, slate)
  const dial = y + 12.88
  b.cyl(0, dial, 6.4, 2.23, .25, slate, 2.23, [Math.PI / 2, 0, 0], 16)
  b.cyl(0, dial, 6.55, 2.06, .17, night ? glow : snow, 2.06, [Math.PI / 2, 0, 0], 16)
  for (let j = 0; j < 12; j++) {
    const a = j * Math.PI / 6
    b.box(-1.78 * Math.sin(a), dial + 1.78 * Math.cos(a), 6.65, .1, .32, .06, slate, 0, [0, 0, a])
  }
  b.rod([0, dial, 6.71], [-.91, dial + .57, 6.71], .09, slate)
  b.rod([0, dial, 6.71], [1.32, dial + .79, 6.71], .067, slate)
}

const hillside = {
  belambra: { count: 4, floors: 6, width: 13, depth: 13 },
  cime: { count: 3, floors: 5, width: 13, depth: 10 },
  taj: { count: 2, floors: 5, width: 11, depth: 11, gables: true },
  club: { count: 4, floors: 5, width: 13, depth: 13 },
  residence: { count: 3, floors: 6, width: 12, depth: 11 },
}

// A row of smaller chalets along the ski streets of Arc 1950.
const village = {
  prince: [3, 10, 5, red], hameau: [3, 11, 4, timber], refuge: [3, 11.5, 4, copper],
  manoir: [3, 10, 5, timber], lys: [2, 9, 3, red], marie: [3, 12, 5, copper], cascade: [2, 12, 4, larch],
}

function chaletRow(b, site, sign, night, ground) {
  const [count, w, floors, accent] = village[site.model]
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * w
    const z = i % 2 ? .72 : 0
    const y = plinth(b, ground, x, z, w, 10.8)
    const h = (floors + (i % 2)) * 2.91
    b.box(x, y + h / 2, z, w - .02, h, 10.8, i % 2 ? larch : concrete)
    b.box(x, y + 1.47, z, w, 2.96, 10.9, stone)
    for (const k of sides) {
      const wall = z + k * 5.46
      for (let j = 0; j < floors + i % 2; j++) {
        const level = y + 2.91 * j
        b.box(x, level + 1.48, wall, w - 1.86, 2.09, .21, night && (i + j + k) % 3 ? glow : glass)
        b.box(x, level + .15, wall + k * .4, w - .66, .22, 1.09, timber)
        b.box(x, level + .78, wall + k * .91, w - .73, .81, .12, accent)
      }
      for (const post of [-1, 0, 1])
        b.box(x + post * (w / 2 - .87), y + h / 2, wall + k * .13, .52, h, .34, timber)
    }
    gable(b, x, y + h, z, w + .1, 13)
    b.box(x - w * .27, y + h + 1.25, z + 2.07, .86, 3.14, 1.02, stone)
    if (site.name && i === 1) plaque(b, sign, x, y + 2.83, z + 6.57, 6.12)
  }
}

export function draw(b, site, sign, night, ground) {
  if (site.model === 'pennant') return pennant(b, site, night)
  if (site.model === 'passerelle') return passerelle(b, sign, night, ground)
  if (site.model === 'varet') return varet(b, sign, night, ground)
  if (site.model === 'balcon') return balcony(b, sign, night, ground)
  if (site.model === 'tyrolienne' || site.model === 'vigie') return stationHut(b, site, night, ground)
  if (site.model === 'bulle') return bulle(b, sign, night, ground)
  if (site.model === 'aiguille') return aiguille(b, sign, night, ground)
  if (site.model === 'horloge') return horloge(b, sign, night, ground)
  if (chalets[site.model]) return chalet(b, site, sign, night, ground)
  if (village[site.model]) return chaletRow(b, site, sign, night, ground)
  residences(b, ground, night, null, hillside[site.model])
}
