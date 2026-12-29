// Snow-dusted farm roofs and stone ground floors in the hamlets below Le Solliet.
import { concrete, glass, glow, larch, orange, sides, slate, snow, stone, timber } from '../architecture.js'

const pine = [.076, .21, .134, 8]
const madder = [.41, .063, .034, 8]
const brass = [.7, .39, .061, 8]

function roof(b, x, y, z, width, depth) {
  const pitch = .32
  const rise = width * Math.tan(pitch) / 2
  for (const k of sides) {
    const tilt = [0, 0, -pitch * k]
    const center = x + k * width / 4
    b.box(center, y + rise / 2, z, width * .54, .23, depth, slate, 0, tilt)
    b.box(center, y + rise / 2 + .19, z, width * .543, .17, depth + .06, snow, 0, tilt)
  }
  for (let i = 0; i < 4; i++)
    b.box(x, y + rise * (i + .4) / 4, z, width * (.84 - i * .235), rise * .29, depth - .86 - i * .02, timber)
}

function deck(b, ground, width, depth, finish = stone) {
  const corners = sides.flatMap(i => sides.map(j => ground(i * width / 2, j * depth / 2)))
  const y = Math.max(...corners, 0) + .18
  const base = Math.min(...corners, 0) - 1
  b.box(0, (base + y) / 2, 0, width, y - base, depth, finish)
  return y
}

function nameplate(b, sign, x, y, z, width) {
  b.box(x, y, z, width + .22, width / 4 + .18, .16, timber)
  sign(x, y, z + .09, width, width / 4)
}

function picnic(b, x, y, z) {
  for (const k of sides) {
    b.box(x + k * .76, y + .42, z, .1, .84, 1.77, timber)
    b.box(x, y + .47, z + k * .79, 2.45, .11, .38, larch)
  }
  b.box(x, y + .88, z, 2.45, .14, .87, larch)
}

// Each open-fronted shelter has its own floor level and four posts on the slope.
function cabanes(b, sign, night, ground) {
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.26
    const z = i % 2 ? .43 : -.43
    const y = ground(x, z) + .47
    b.box(x, y - .12, z, 3.75, .24, 3.59, larch)
    b.box(x, y + 1.31, z - 1.72, 3.73, 2.65, .14, timber)
    for (const k of sides) {
      const wall = x + 1.76 * k
      for (const j of sides) {
        const at = z + 1.69 * j
        const base = Math.min(y - 1, ground(wall, at) - .42)
        b.box(wall, (y + 2.7 + base) / 2, at, .23, y + 2.7 - base, .23, timber)
      }
      for (let slat = 0; slat < 6; slat++)
        b.box(wall, y + .13 + slat * .26, z, .14, .19, 3.39, larch)
      b.rod([wall, y + 1.91, z + 1.68], [x + k * 1.08, y + 2.63, z + 1.68], .09, timber, .09, 4)
    }
    roof(b, x, y + 2.66, z, 3.97, 4.13)
    b.box(x, y + 2.41, z - 1.61, 1.3, .15, .16, night ? glow : brass)
    picnic(b, x, y, z)
    if (i === 1) nameplate(b, sign, x, y + 2.65, z + 2.08, 3.77)
  }
}

function chapel(b, site, night, ground) {
  const small = site.model === 'st-jean'
  const w = small ? 4.9 : 6.28, d = small ? 4.58 : 8.67
  const y = deck(b, ground, w, d)
  const h = small ? 3.21 : 4.41
  b.box(0, y + h / 2, 0, w, h, d, concrete)
  b.box(0, y + .31, 0, w + .08, .68, d + .09, stone)
  b.box(0, y + 1.17, d / 2 + .07, 1.76, 2.33, .24, stone)
  b.box(0, y + 1.14, d / 2 + .23, 1.42, 2.27, .16, timber)
  for (const k of sides) {
    b.box(1.58 * k, y + 1.65, d / 2, .55, 1.21, .22, night ? glow : glass)
    b.box(1.58 * k, y + .98, d / 2 + .15, .75, .16, .37, timber)
  }
  roof(b, 0, y + h, 0, w + 1, d + 1.05)
  const z = d / 2 - .8
  const bell = y + h + 2.08
  b.box(0, bell - 1.05, z, 1.57, 1.15, 1.58, stone)
  for (const i of sides) for (const k of sides)
    b.box(i * .61, bell, z + k * .61, .22, 1.26, .22, timber)
  b.cyl(0, bell + .13, z, .45, .74, brass, .18, null, 8)
  b.cyl(0, bell + 1.71, z, 1.61, 2.28, slate, 0, [0, Math.PI / 4, 0], 4)
  b.box(0, bell + 3.16, z, .09, 1.11, .12, slate)
  b.box(0, bell + 3.31, z, .72, .11, .12, slate)
}

// Façade width, overall depth, storeys, outside seating, shutters.
const houses = {
  solliet: [24, 15, 2, 5, madder], ferme: [19, 12, 2, 3.7, pine],
  grange: [9, 6, 2, 0, pine], chalet: [11, 7.4, 3, 0, madder],
  lodge: [14, 10.8, 3, 0, slate], mazot: [4.67, 4.27, 1, 0, timber],
  accueil: [15, 6.64, 1, 0, orange],
}

function house(b, site, sign, night, ground) {
  const [w, d, floors, terrace, accent] = houses[site.model]
  const y = deck(b, ground, w, d)
  const h = floors * 2.79
  const face = d / 2 - terrace
  const bays = Math.max(1, Math.round(w / 3.23))
  const z = -terrace / 2
  b.box(0, y + h / 2, z, w, h, d - terrace, site.model === 'lodge' ? concrete : timber)
  b.box(0, y + 1.37, z, w + .15, 2.74, d - terrace + .1, floors === 1 ? larch : stone)
  for (let j = 0; j < floors; j++) {
    const level = y + 2.79 * j
    for (let i = 0; i < bays; i++) {
      const x = ((i + .5) / bays - .5) * w
      const door = !j && i === Math.floor(bays / 2)
      const lit = night && (door || (j * 3 + i) % 4 === 1)
      if (door) b.box(x, level + 1.18, face + .12, 1.66, 2.35, .22, timber)
      b.box(x, level + 1.51, face + .23, door ? .84 : 1.45, door ? .71 : 1.47, .12, lit ? glow : glass)
      if (!door) for (const k of sides)
        b.box(x + .97 * k, level + 1.52, face + .18, .4, 1.58, .12, accent)
      b.box(x, level + 1.58, -d / 2 - .08, 1.15, 1.32, .15, lit ? glow : glass)
    }
    if (!j) continue
    b.box(0, level, face + .67, w - .32, .18, 1.38, larch)
    b.box(0, level + .91, face + 1.24, w - .28, .12, .14, timber)
    for (let i = 0; i <= bays * 2; i++)
      b.box((i / (bays * 2) - .5) * (w - .58), level + .47, face + 1.24, .26, .86, .13, timber)
  }
  roof(b, 0, y + h + .07, z, w + 1.43, d - terrace + 1.71)
  b.box(w / 5, y + h + w * .1, -d * .3, .76, w * .17 + 1.12, .81, stone)
  b.box(w / 5, y + h + w * .185 + .6, -d * .3, .92, .18, .97, slate)
  if (site.name) nameplate(b, sign, 0, y + 2.97, face + 1.44, 5.47)
  if (terrace) {
    for (const k of sides) {
      picnic(b, k * w * .23, y, face + terrace / 2)
      b.box(k * (w / 2 - .13), y + .57, face + terrace / 2, .19, 1.15, terrace, timber)
      if (site.model === 'solliet') {
        const x = k * 9.55
        b.box(x, y + 1.47, face + 2.4, .11, 3.1, .11, slate)
        b.cyl(x, y + 2.87, face + 2.4, 1.99, .59, madder, .12, null, 8)
      }
    }
  }
}

export function draw(b, site, sign, night, ground) {
  if (site.model === 'cabanes') return cabanes(b, sign, night, ground)
  if (site.model === 'st-jean' || site.model === 'st-michel') return chapel(b, site, night, ground)
  house(b, site, sign, night, ground)
}
