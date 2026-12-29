import { pin, project } from './projection.js'
import peaks from './peaks.json' with { type: 'json' }
import * as pierreBlanche from './sectors/arc-1600/passport.js'
import * as chantel from './sectors/arc-1800/passport.js'
import * as glacier from './sectors/arc-2000/passport.js'
import * as vallandry from './sectors/peisey-vallandry/passport.js'
import * as villaroger from './sectors/villaroger/passport.js'

import { traffic } from './sectors/visitors.js'
import { tour } from './tour/runs.js'
import domain from './domain.json' with { type: 'json' }
import { restaurant } from './sectors/peisey-vallandry/lunch.js'
import { hike } from './sectors/arc-2000/summit.js'

// Offset village lettering into clear space beside the station pins.
function label(x, y, z, right, down) {
  const [u, v] = pin(x, y, z)
  return [u + right, v + down]
}

const books = [pierreBlanche, chantel, glacier, villaroger, vallandry]
const cachette = 'arc-1600/ts-cachette'
const carreley = 'arc-1800/ts-carreley'

export default {
  ...domain,
  id: 'les-arcs',
  name: 'Les Arcs',
  country: 'France',
  welcome: 'Follow the blues from Cachette to Carreley. For the Grand tour, press L and choose Grizzly. Take each lift with E or tap the prompt to cross all five sectors.',
  firstBadge: 'From Cachette, follow Belvédère 3 through your first star.',
  defaultStart: 'cachette',
  prominent: ['cachette', 'carreley', 'aiguille-rouge', 'vallandry', 'villaroger', 'transarc-2',
    'funiculaire', 'grand-col', 'varet', 'arcabulle', 'peisey', 'bois-de-l-ours', 'mont-blanc'],
  liftHints: {
    'arc-1600/belvedere': carreley,
    'arc-1800/carreley-exit': cachette,
    'arc-1600/mont-blanc-exit': carreley,
    'arc-1800/arpette-exit': cachette,
    'arc-2000/aiguille-rouge-63e1c7-0': 'villaroger/tc-villaroger',
    // After Grizzly the guide carries the Grand tour through the high
    // passes and back to Plan Devin without another map selection.
    'peisey-vallandry/foret-2-608c29-0': 'arc-1800/tc-transarc-1',
    'arc-1800/link-access-transarc-col-0': 'arc-2000/tc-varet',
    'arc-2000/reservoir-312d67-6': 'arc-2000/ts-comborciere',
    'arc-1600/belvedere-4-a1f373-0': cachette,
    'arc-1600/bois-de-saule-0124c9-0': 'arc-1600/funiculaire',
    'arc-2000/col-de-la-chal-ebd2ba-0': 'arc-2000/ts-grand-col',
    'peisey-vallandry/premiere-glisse-3c3fda-0': 'peisey-vallandry/tc-vallandry',
  },
  project,
  texture: new URL('./relief.webp', import.meta.url).href,
  villages: [
    ['Bourg-Saint-Maurice', ...label(-2905, 5030, 815, 900, 0)],
    ['Arc 1600', ...label(-1364, 2744, 1612, 555, 328)],
    ['Arc 1800', ...label(-2300, 332, 1720, 0, 482)],
    ['Arc 1950', ...label(1329, 278, 2047, -390, 570)],
    ['Arc 2000', ...label(1645, 100, 2130, -315, 425)],
    ['Villaroger', ...label(4142, 2854, 1200, 90, 0)],
    ['Vallandry', ...label(-3697, -1528, 1570, -136, 777)],
    ['Plan Peisey', ...label(-3605, -2103, 1610, -136, 727)],
  ],
  peaks, restaurant, hike, tour, traffic,
  sprint: {
    first: { id: cachette, name: 'Cachette', detail: 'Board at Plan Devin to start the clock.' },
    last: { id: carreley, name: 'Carreley', detail: 'Board at the foot of Chantel.' },
    seconds: 175, destination: 'Arc 1800',
  },
  stadium: {
    id: 'tetras', name: 'Stade Tétras', edge: 'arc-1800/tetras', poles: [],
    gates: [[48, -2], [97, 3], [152, -3], [214, 2], [270, -2], [332, 3], [397, -2],
      [454, 3], [503, -2], [556, 3], [610, -3], [674, 2], [734, -2], [796, 2]],
  },
  trails: Object.fromEntries(books.map(b => [b.place.sector, b.trail])),
  places: books.map(b => b.place),
  sideHits: Object.assign({}, ...books.map(b => b.sideHits)),
  badges: {
    'grand-tour': {
      name: 'Grand tour', icon: 'peaks',
      clue: 'Ride a signature lift in each sector and photograph all five from the snow.',
      items: [
        ['arc-1600', 'ts-cachette', 'Cachette'],
        ['arc-1800', 'tc-transarc-2', 'Transarc 2'],
        ['arc-2000', 'tp-aiguille-rouge', 'Aiguille Rouge'],
        ['villaroger', 'tc-villaroger', 'Villaroger'],
        ['peisey-vallandry', 'ts-grizzly', 'Grizzly'],
      ].flatMap(([sector, lift, name]) => [
        { set: 'lifts', id: sector + '/' + lift, name, detail: domain.sectors[sector] },
        { set: 'photos', id: sector, name: domain.sectors[sector], detail: 'Take a photo' },
      ]),
    },
    'deux-arcs': {
      name: 'Deux Arcs', icon: 'peaks',
      clue: 'Ride the Cachette and Carreley chairs and take a photo in each sector.',
      items: [
        { set: 'lifts', id: cachette, name: 'Cachette', detail: 'Board at Plan Devin' },
        { set: 'photos', id: 'arc-1600', name: 'Arc 1600', detail: 'Take a photo on Belvédère 3' },
        { set: 'lifts', id: carreley, name: 'Carreley', detail: 'Board below Chantel' },
        { set: 'photos', id: 'arc-1800', name: 'Arc 1800', detail: 'Take a photo on Arpette 3' },
      ],
    },
  },
}
