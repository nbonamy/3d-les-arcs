// Les Arcs façades follow the grade in steps, with windows recessed behind
// continuous timber balconies. Material values are linear RGB and Snow tags.
export const timber = [0.20, 0.079, 0.033, 8]
export const larch = [0.52, 0.265, 0.105, 8]
export const stone = [0.43, 0.36, 0.29, 8]
export const concrete = [0.74, 0.699, 0.59, 8]
export const slate = [0.04, 0.054, 0.068, 8]
export const snow = [0.95, 1, 1.09, 23]
export const orange = [1.01, 0.103, 0.016, 8]
export const glass = [0.045, 0.11, 0.18, 8]
export const glow = [1.34, 0.71, 0.27, 29]
export const sides = [-1, 1]

export function residences(b, ground, night, sign, { count, floors, width, depth, gables = false }) {
  const panel = gables ? timber : concrete
  const bays = Math.round(width / 3.9)
  const bay = (width - .5) / bays
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * width
    const z = i % 2 ? .6 : 0
    const samples = sides.flatMap(a => sides.map(k => ground(x + a * width / 2, z + k * depth / 2)))
    const bottom = Math.min(...samples) - 2
    const base = Math.max(...samples) + .55
    const h = floors * 2.85
    const top = base + h
    b.box(x, (base + bottom) / 2, z, width, base - bottom, depth, stone)
    b.box(x, base + h / 2, z, width, h, depth, gables ? larch : timber)
    for (const face of sides) {
      const wall = z + face * depth / 2
      for (let j = 0; j < floors; j++) {
        const y = base + j * 2.85
        b.box(x, y + .09, wall + face * .53, width, .2, 1.38, panel)
        b.box(x, y + .68, wall + face * 1.1, width - .12, .74, .14, timber)
        b.box(x, y + 1.1, wall + face * 1.1, width, .13, .2, larch)
        for (let k = 0; k < bays; k++) {
          const left = x + (k - bays / 2) * bay
          const lit = night && (i * 11 + j * 5 + k * 3) % 7 < 3
          b.box(left + bay / 2, y + 1.42, wall, bay - .32, 2.22, .18, lit ? glow : glass)
          if (j === 0) b.box(left, base + h / 2, wall + face * .54, .23, h, 1.21, panel)
          if (!gables && (i + 2 * j + k) % 5 === 0)
            b.box(left + .56, y + 1.49, wall + face * .13, .69, 2.27, .12, orange)
        }
      }
    }
    const roof = depth + 3.3
    if (gables) {
      for (const k of sides) {
        const angle = [0, 0, -.26 * k]
        b.box(x + k * width / 4, top + .68, z, width * .54, .42, roof, slate, 0, angle)
        b.box(x + k * width / 4, top + .97, z, width * .54, .21, roof, snow, 0, angle)
      }
    } else {
      b.box(x, top, z, width + .25, .48, roof, concrete)
      b.box(x, top + .35, z, width + .31, .23, roof, snow)
    }
    b.box(x - width * .24, top + .9, z, 1.05, 2.17, 1.43, slate)
    b.box(x - width * .24, top + 2.02, z, 1.17, .14, 1.54, snow)
    if (sign && i === Math.floor(count / 2)) {
      b.box(x, base + 2.56, z + roof / 2, 7.52, 1.66, .22, timber)
      sign(x, base + 2.56, z + roof / 2 + .12, 7.24, 1.48)
    }
  }
}

export function swing(b, x, y, z) {
  for (const k of sides) {
    b.box(x + k * 1.6, y + 1.58, z, .24, 3.4, .25, timber)
    b.rod([x + k * 1.6, y + 2.44, z], [x + k * .88, y + 3.14, z], .088, timber)
    b.rod([x + k * .93, y + .76, z], [x + k * .93, y + 3.17, z], .026, slate)
  }
  b.box(x, y + 3.28, z, 3.82, .25, .29, timber)
  b.box(x, y + 3.45, z, 3.87, .1, .32, snow)
  b.box(x, y + .73, z, 2.16, .13, .59, larch)
}
