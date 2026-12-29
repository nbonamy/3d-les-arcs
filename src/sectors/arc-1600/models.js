import { glow, larch, orange, residences, slate, snow, swing, timber } from '../architecture.js'

const buildings = {
  cascade: { count: 8, floors: 5, width: 13, depth: 12 },
  'trois-arcs': { count: 3, floors: 6, width: 17, depth: 11 },
  roc: { count: 4, floors: 7, width: 12, depth: 13, gables: true },
  galerie: { count: 3, floors: 3, width: 15, depth: 10 },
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
  if (site.model === 'envol') return launch(b, sign, night, ground)
  residences(b, ground, night, site.name && sign, buildings[site.model])
}
