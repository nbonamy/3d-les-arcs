import {
  glass, glow, larch, orange, residences, sides, slate, snow, stone, swing, timber,
} from '../architecture.js'

const buildings = {
  monarques: { count: 7, floors: 5, width: 16, depth: 17, gables: true },
  hotel: { count: 3, floors: 5, width: 16.8, depth: 16, gables: true },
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
  sign(-4.7, level + 3.92, .1, 5.08, .93)
}

function chalet(b, sign, night, large) {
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
  sign(0, h + .09, 4.83, 7.24, 1.4)
  // Snow-front terrace and canvas parasols.
  b.box(0, -.48, 6.6, w + 1, 1.55, 6.14, larch)
  for (const i of [-1, 0, 1]) {
    const x = i * w * .32
    b.cyl(x, 1.79, 6.7, .07, 3, slate)
    b.cyl(x, 3.37, 6.7, 2.05, .83, i ? orange : snow, .1, null, 8)
    b.cyl(x, 1.22, 6.7, 1.13, .12, timber, 1.13, null, 10)
    for (const k of sides) {
      b.box(x + k * 1.4, .54, 6.7, .12, .47, 1.16, slate)
      b.box(x + k * 1.4, .8, 6.7, .44, .1, 1.7, timber)
    }
  }
}

export function draw(b, site, sign, night, ground) {
  if (site.model === 'letters') return letters(b, night, ground)
  if (site.model === 'panorama') return panorama(b, sign, night, ground)
  if (site.model === 'arpette' || site.model === 'altiport') return chalet(b, sign, night, site.model === 'arpette')
  residences(b, ground, night, site.name && sign, buildings[site.model])
}
