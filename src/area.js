import { pin, project } from './projection.js'
import peaks from './peaks.json' with { type: 'json' }
import * as pierreBlanche from './sectors/arc-1600/passport.js'
import * as chantel from './sectors/arc-1800/passport.js'

const sectors = { 'arc-1600': 'Arc 1600', 'arc-1800': 'Arc 1800' }
const cachette = 'arc-1600/ts-cachette'
const carreley = 'arc-1800/ts-carreley'

function chair(lift, name, departure, piste, e, n, altitude) {
  const [sector, id] = lift.split('/ts-')
  return { id, lift, name, resort: sectors[sector], departure, piste, type: 'chair_lift', altitude: Math.round(altitude), at: pin(e, n, altitude) }
}

export default {
  id: 'les-arcs',
  name: 'Les Arcs',
  country: 'France',
  welcome: 'From Cachette, follow Belvédère and Chantel to Arc 1800. At Carreley, tap the lift prompt or press E. Follow the guide back to Cachette or stay on the Arpette blues for a longer run.',
  sectors,
  counts: { pistes: 13, blacks: 1, lifts: 4 },
  starts: [
    chair(cachette, 'Cachette', 'arc-1600/belvedere', 'Belvédère 3', -310.7, 1421.2, 2170.8),
    chair(carreley, 'Carreley', 'arc-1800/carreley-exit', 'Arpette 3', -161.2, 4, 2382.8),
    chair('arc-1600/ts-mont-blanc', 'Mont-Blanc', 'arc-1600/mont-blanc-exit', 'Belvédère 3', 63.3, 1879.9, 2269.6),
    chair('arc-1600/ts-arpette', 'Arpette', 'arc-1800/arpette-exit', 'Arpette 3', 125.6, 235.1, 2413.4),
  ],
  defaultStart: 'cachette',
  prominent: ['cachette', 'carreley'],
  liftHints: {
    'arc-1600/belvedere': carreley,
    'arc-1800/carreley-exit': cachette,
    'arc-1600/mont-blanc-exit': carreley,
    'arc-1800/arpette-exit': cachette,
  },
  installations: { detachable: { Cachette: 4, 'Mont-Blanc': 6, Arpette: 6, Carreley: 6 } },
  project,
  texture: new URL('./relief.webp', import.meta.url).href,
  villages: [
    ['Arc 1600', ...pin(-1364, 2744, 1612)],
    ['Arc 1800', ...pin(-2300, 332, 1720)],
  ],
  peaks,
  trails: { 'arc-1600': pierreBlanche.trail, 'arc-1800': chantel.trail },
  places: [pierreBlanche.place, chantel.place],
  hints: { ...pierreBlanche.hints, ...chantel.hints },
  badges: {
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
