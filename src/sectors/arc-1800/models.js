import {
  concrete, glass, glow, larch, orange, residences, sides, slate, snow, stone, swing, timber,
} from '../architecture.js'

const buildings = {
  monarques: { count: 7, floors: 5, width: 16, depth: 17, gables: true },
  souverains: { count: 5, floors: 5, width: 16.3, depth: 14, gables: true },
}

// Freestanding strokes, read from the uphill side of the Carreley exit.
const shapes = {
  L: [[0, 1, 0, 0, 1, 0]],
  E: [[1, 1, 0, 1, 0, 0, 1, 0], [0, .5, .82, .5]],
  S: [[1, 1, .16, 1, 0, .88, 0, .63, .18, .5, .82, .5, 1, .37, 1, .12, .84, 0, 0, 0]],
  A: [[0, 0, .47, 1, .53, 1, 1, 0], [.2, .37, .8, .37]],
  R: [[0, 0, 0, 1, .8, 1, 1, .88, 1, .62, .8, .5, 0, .5], [.45, .5, 1, 0]],
  C: [[1, 1, .2, 1, 0, .84, 0, .16, .2, 0, 1, 0]],
}

function letters(b, night, ground) {
  const navy = night ? [.3, .7, 1.1, 29] : [.018, .082, .15, 8]
  const y = Math.max(ground(-5.4, 0), ground(5.4, 0), 0) + .17
  b.box(0, y - .78, 0, 11.6, 1.48, .85, timber)
  b.box(0, y - .06, 0, 11.6, .16, .91, snow)
  for (const [j, letter] of [...'LESARCS'].entries()) {
    const x = -5.32 + j * 1.51 + (j > 2 ? .59 : 0)
    for (const path of shapes[letter]) for (let k = 2; k < path.length; k += 2) {
      const dx = path[k] - path[k - 2], dy = 1.93 * (path[k + 1] - path[k - 1])
      b.box(x + path[k - 2] + dx / 2, y + .14 + 1.93 * path[k - 1] + dy / 2, 0,
        Math.hypot(dx, dy) + .18, .26, .44, navy, 0, [0, 0, Math.atan2(dy, dx)])
    }
  }
}

function panorama(b, sign, night, ground) {
  const level = Math.max(ground(-7, 2.5), ground(0, 2.5), ground(7, 2.5)) + .15
  for (let i = -3; i <= 3; i++) {
    for (const side of sides) {
      const x = i * 2.5, z = side * 2.25
      const bottom = ground(x, z) - .65
      b.box(x, (level + bottom) / 2, z, .28, level - bottom, .28, timber)
    }
    b.box(i * 2.5, level + .53, -2.54, .12, 1.1, .12, slate)
  }
  b.box(0, level - .23, 0, 15.6, .46, 5.2, timber)
  for (let i = 0; i < 13; i++) b.box(0, level, (i - 6) * .4, 15.56, .06, .38, larch)
  for (const k of [1, 2, 3]) b.box(0, level + .35 * k, -2.54, 15.2, .085, .1, slate)
  swing(b, -4.7, level, 0)
  for (const x of [1.4, 3, 4.6, 6.2]) {
    b.box(x, level + .22, -.15, .12, .42, 1.2, slate)
    b.box(x, level + .41, -.52, .9, .13, 1.27, larch)
    b.box(x, level + .92, .47, .9, .12, 1.37, larch, 0, [-.88, 0, 0])
  }
  b.box(-4.7, level + 3.92, 0, 5.2, 1, .17, night ? glow : slate)
  sign(-4.7, level + 3.92, .1, 4.49, .96)
}

function chalet(b, site, sign, night, ground) {
  const grill = site.model === 'grillette'
  const large = site.model !== 'altiport'
  const w = large ? 21 : 16
  const h = large ? 7.6 : 5
  const roof = w / 4
  b.box(0, h / 2 - 2.7, -2, w, h + 1.4, 11, stone)
  b.box(0, h - 1.58, -2, w + .1, 3.16, 11.23, timber)
  for (const k of sides) {
    const pitch = [0, 0, -.28 * k]
    b.box(roof * k, h + roof * .27, -2, roof * 2.22, .45, 13.41, slate, 0, pitch)
    b.box(roof * k, h + roof * .27 + .34, -2, roof * 2.23, .29, 13.45, snow, 0, pitch)
  }
  b.box(-4, h + 1.4, -4, 1.33, 3.9, 1.42, stone)
  b.box(-4, h + 3.43, -4, 1.65, .25, 1.73, snow)
  for (let i = -4; i <= 4; i++) {
    b.box(i * (w - 1) / 9, h - 1.63, 3.64, (w - 2.5) / 9, 2.4, .11, night ? glow : glass)
    b.box(i * (w - 1) / 9, h - 1.63, 3.73, .09, 2.48, .13, larch)
  }
  if (large) {
    // Glazed terrace entrance and the timber gallery along the dining room.
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.85
      b.box(x, i ? 2 : 1.72, 3.55, 2.32, i ? 1.95 : 2.84, .15, timber)
      b.box(x, i ? 2 : 1.72, 3.66, 2.03, i ? 1.67 : 2.64, .1, night ? glow : glass)
      b.box(x, i ? 2 : 1.72, 3.74, .11, i ? 1.68 : 2.65, .12, larch)
    }
    for (let i = -4; i <= 4; i++) {
      b.box(i * 2.58, 5.19, 5.22, .12, 1.17, .15, timber)
      if (i % 2) b.box(i * 2.58, 2.44, 5.17, .24, 4.41, .26, timber)
    }
    for (const y of [5.02, 5.68]) b.box(0, y, 5.22, w + .52, .12, .17, larch)
  }
  b.box(0, h - 3, 4.4, w + .83, .33, 1.92, timber)
  b.box(0, h + .09, 4.7, 7.42, 1.51, .21, slate)
  sign(0, h + .09, 4.83, 6.93, 1.47)
  // Snow-front terrace and canvas parasols.
  const heights = [-.47, -.24, 0, .24, .47].map(k => ground(k * w, 9.7))
  const top = Math.max(.22, ...heights) + .09
  const bottom = Math.min(-1, ...heights) - .24
  b.box(0, (top + bottom) / 2, 6.6, w + 1, top - bottom, 6.14, larch)
  if (grill) {
    // Grillette's projecting gable shelters one end of the terrace.
    for (const k of sides) {
      const pitch = [0, 0, -.37 * k]
      b.box(-6.43 + k * 3.28, top + 1.77, 8.73, .26, 3.6, .28, timber)
      b.box(-6.43 + k * 1.8, top + 4.05, 6.43, 4.01, .28, 6.47, slate, 0, pitch)
      b.box(-6.43 + k * 1.8, top + 4.29, 6.43, 4.09, .21, 6.53, snow, 0, pitch)
    }
    b.box(-6.43, top + 3.51, 8.73, 7.55, .28, .27, larch)
  }
  for (const i of [-1, 0, 1]) {
    const x = i * w * .32
    if (!grill || i !== -1) {
      b.cyl(x, top + 1.49, 6.7, .07, 3, slate)
      b.cyl(x, top + 3.07, 6.7, 2.05, .83, i && !grill ? orange : snow, .1, null, 8)
    } else b.cyl(x, top + .45, 6.7, .12, .91, slate)
    b.cyl(x, top + .92, 6.7, 1.13, .12, timber, 1.13, null, 10)
    for (const k of sides) {
      b.box(x + k * 1.4, top + .24, 6.7, .12, .49, 1.16, slate)
      b.box(x + k * 1.4, top + .5, 6.7, .44, .1, 1.7, timber)
    }
  }
}

function foundation(b, ground, x, z, w, d) {
  const grade = sides.flatMap(a => sides.map(k => ground(x + a * w / 2, z + k * d / 2)))
  const floor = Math.max(...grade) + .21
  const low = Math.min(...grade) - .95
  b.box(x, (floor + low) / 2, z, w, floor - low, d, stone)
  return floor
}

function plaque(b, sign, x, y, z, w) {
  b.box(x, y, z, w + .37, w / 4 + .25, .26, slate)
  sign(x, y, z + .15, w, w / 4)
}

// Two oversized discoveries on the gentle descent from the Villards gondola.
function loupe(b, night, ground) {
  const y = foundation(b, ground, 0, 0, 6.8, 1)
  const rim = [.77, .31, .035, 8]
  for (let i = 0; i < 20; i++) {
    const theta = i * Math.PI / 10
    const x = .87 + Math.sin(theta) * 2.22, h = y + 2.32 + Math.cos(theta) * 2.22
    b.box(x, h, 0, .74, .4, .49, rim, 0, [0, 0, -theta])
    b.box(x, h, .28, .74, .11, .13, night ? glow : larch, 0, [0, 0, -theta])
  }
  b.rod([-3.26, y + .24, 0], [-.95, y + 1.22, 0], .38, timber, .31, 8)
  b.rod([-1.53, y + 1, 0], [-.94, y + 1.25, 0], .39, rim, .39, 8)
  for (const x of [-2.9, 2.55]) b.box(x, y + .4, 0, .2, .99, .32, timber)
}

function ant(b, night, ground) {
  const h = Math.max(ground(-3, 0), ground(3, 0), 0) + 2.29
  // Hollow timber arches and three pairs of angled legs.
  for (const [x, width, y] of [[-2.36, 2.92, h], [.03, 1.79, h - .18], [2, 1.98, h + .06]]) {
    b.box(x, y, 0, width, .33, 2.1, larch)
    for (const k of sides) {
      b.box(x, y - .61, k * 1.09, width, 1.43, .22, timber)
      b.box(x, y - .26, k * 1.22, width, .34, .18, larch)
    }
  }
  for (const k of sides) {
    for (let i = -1; i <= 1; i++) {
      const joint = [i * 1.75, h + .4, k * 1.96]
      const x = i * 2.37, z = k * 3.08
      b.rod([i * .66, h - .52, k * 1.09], joint, .19, timber, .17, 6)
      b.rod(joint, [x, ground(x, z) - .22, z], .17, timber, .14, 6)
    }
    b.box(2.42, h - .48, k * 1.25, .48, .42, .07, night ? glow : slate)
    b.rod([2.68, h, k * .56], [3.7, h + .97, k * 1.31], .081, slate)
    b.cyl(3.71, h + .97, k * 1.31, .15, .29, orange, .15, null, 8)
  }
}

function minerals(b, sign, night, ground) {
  const y = foundation(b, ground, 0, 0, 16, 7.6)
  b.box(0, y + 2.63, -.4, 16, 5.26, 6.9, slate)
  b.box(0, y + 5.26, 0, 17.45, .42, 8.7, stone)
  b.box(0, y + 5.59, 0, 17.57, .25, 8.81, snow)
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.11
    b.box(x, y + 1.84, 3.11, 1.96, 3.58, .2, night ? glow : glass)
    b.box(x, y + 1.84, 3.25, .09, 3.58, .12, stone)
  }
  plaque(b, sign, 0, y + 4.51, 4.44, 7.08)
  const amethyst = [.26, .12, .62, 9]
  const quartz = [.52, .78, .97, 9]
  for (const k of sides) for (let i = -2; i <= 2; i++) {
    const x = k * 6.34 + i * .63
    const height = 2.98 - Math.abs(i) * .68
    b.cyl(x, y + height / 2, 3.66, .47, height, i % 2 ? quartz : amethyst, .41, null, 6)
    b.cyl(x, y + height + .33, 3.66, .41, .67, i % 2 ? quartz : amethyst, .03, null, 6)
  }
}

function folie(b, sign, night, ground) {
  const y = foundation(b, ground, 0, 0, 51, 22)
  const ruby = [.88, .019, .042, 8]
  const pane = night ? glow : glass
  b.box(0, y, 0, 51.3, .24, 22.34, larch)
  for (let i = -3; i <= 3; i++) {
    const x = i * 7.2, z = i * i * .49
    b.box(x, y + 3.8, z - 6, 7.21, 7.61, 10.1, timber)
    for (let k = -1; k <= 1; k++) {
      b.box(x + k * 2.35, y + 3.61, z - .9, 2.18, 6.57, .23, pane)
      b.box(x + k * 2.35, y + 3.29, z - .74, 2.21, .22, .18, larch)
    }
    b.box(x, y + 7.56, z - 4.86, 7.47, .47, 13.47, slate)
    b.box(x, y + 7.94, z - 4.86, 7.57, .31, 13.69, snow)
    for (const k of sides) b.box(x + k * 3.45, y + 3.68, z + .8, .31, 7.36, .34, larch)
  }
  plaque(b, sign, 0, y + 6.82, 2.27, 9.91)
  // Central mast and two festoons of lights above the curved terrace.
  b.cyl(0, y + .66, 6, 2.62, 1.21, timber, 2.62, null, 16)
  b.cyl(0, y + 6.2, 6, .23, 12.52, larch, .16, null, 10)
  for (const k of sides) {
    b.rod([0, y + 12.28, 6], [21 * k, y + 7.16, 5], .038, slate, .038, 4)
    for (let i = 1; i <= 9; i++) {
      const t = i / 10
      b.box(21 * t * k, y + 12.19 - 5.12 * t, 6 - t, .2, .27, .2, night ? glow : ruby)
    }
    for (let i = 0; i < 4; i++) {
      const x = k * (5.8 + 4.67 * i)
      b.cyl(x, y + .67, 7.64, .11, 1.17, slate)
      b.cyl(x, y + 1.28, 7.64, 1.21, .14, timber, 1.21, null, 10)
      for (const side of sides) b.box(x + side * 1.5, y + .48, 7.64, .54, .71, 2.29, ruby)
    }
  }
}

function pool(b, sign, night, ground) {
  const pane = night ? [.13, 1.01, 1.27, 29] : [.018, .34, .48, 9]
  const y = foundation(b, ground, 0, 0, 63, 24)
  b.box(0, y + 3.42, 0, 63, 6.84, 24, stone)
  for (let i = -8; i <= 8; i++) {
    const x = i * 3.62
    b.box(x, y + 3.12, 12.06, 3.31, 5.47, .25, pane)
    b.box(x, y + 3.12, 12.25, .1, 5.62, .18, concrete)
    if (i % 2 === 0) {
      b.rod([x, y, 13.43], [x - 3.56, y + 6.62, 13.43], .17, larch)
      b.rod([x, y, 13.43], [x + 3.56, y + 6.62, 13.43], .17, larch)
    }
  }
  b.box(0, y + 6.91, .32, 66, .52, 28.1, timber)
  b.box(0, y + 7.29, .32, 66.19, .28, 28.25, snow)
  for (let i = -2; i <= 2; i++) {
    b.box(i * 11.6, y + 7.53, 0, 7.81, .58, 4.92, slate)
    b.box(i * 11.6, y + 7.88, 0, 7.48, .17, 4.55, pane)
  }
  plaque(b, sign, 0, y + 6.27, 14.56, 8.63)
}

// The Grive chalets step along the contour. The Charvet hotel has deep
// continuous balconies and broad, exposed concrete end walls.
function hotel(b, site, sign, night, ground) {
  const grive = site.model === 'grive'
  const golf = site.model === 'golf'
  const wings = grive ? 7 : golf ? 9 : 3
  const floors = grive ? 3 : golf ? 6 : 5
  const width = grive ? 15.4 : golf ? 12 : 17
  const depth = golf ? 14 : 16
  for (let i = 0; i < wings; i++) {
    const k = i - (wings - 1) / 2
    const x = k * (grive ? 18 : width)
    const z = golf ? -Math.abs(k) * 3.8 : i % 2 ? 2 : 0
    const y = foundation(b, ground, x, z, width, depth)
    const h = floors * 2.92
    b.box(x, y + h / 2, z, width, h, depth, grive ? larch : timber)
    for (const side of sides) {
      const wall = z + side * depth / 2
      for (let j = 0; j < floors; j++) {
        const base = y + j * 2.92
        b.box(x, base + 1.52, wall, width - .61, 2.36, .18, night && (i + j) % 3 ? glow : glass)
        b.box(x, base, wall + side * .56, width, .17, 1.41, golf ? concrete : timber)
        b.box(x, base + .79, wall + side * 1.21, width, .74, .13, golf ? timber : larch)
      }
      for (let j = -2; j <= 2; j++) {
        b.box(x + j * (width - .4) / 4, y + h / 2, wall + side * .5, .21, h, 1.21, golf ? concrete : timber)
      }
      if (grive) {
        const pitch = [0, 0, -.26 * side]
        b.box(x + side * width / 4, y + h + .85, z, width * .58, .44, depth + 3.8, slate, 0, pitch)
        b.box(x + side * width / 4, y + h + 1.17, z, width * .59, .24, depth + 3.9, snow, 0, pitch)
      }
    }
    if (!grive) {
      b.box(x, y + h, z, width + .51, .49, depth + 3.6, concrete)
      b.box(x, y + h + .39, z, width + .59, .3, depth + 3.74, snow)
    }
    if (!k && site.name) plaque(b, sign, x, y + 2.8, z + depth / 2 + 1.7, 7.16)
  }
}

export function draw(b, site, sign, night, ground) {
  if (site.model === 'loupe') return loupe(b, night, ground)
  if (site.model === 'fourmi') return ant(b, night, ground)
  if (site.model === 'mineraux') return minerals(b, sign, night, ground)
  if (site.model === 'folie') return folie(b, sign, night, ground)
  if (site.model === 'piscine') return pool(b, sign, night, ground)
  if (['golf', 'grive', 'hotel'].includes(site.model)) return hotel(b, site, sign, night, ground)
  if (['arpette', 'altiport', 'grillette'].includes(site.model)) return chalet(b, site, sign, night, ground)
  if (site.model === 'letters') return letters(b, night, ground)
  if (site.model === 'panorama') return panorama(b, sign, night, ground)
  residences(b, ground, night, site.name && sign, buildings[site.model])
}
