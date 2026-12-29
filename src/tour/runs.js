import { pin } from '../projection.js'

const id = 'cachette-race'
const altitude = 2158

export const tour = {
  [id]: {
    id,
    name: 'La Cachette',
    resort: 'Les Arcs',
    country: 'France',
    hint: 'Follow Cachette past the chair towers and carve across the Arc 1600 snow front.',
    terrain: 'les-arcs/tour/cachette-race.bin',
    texture: 'les-arcs/tour/cachette-race.webp',
    at: pin(-404.5, 1423.6, altitude),
    altitude,
    finish: 1574,
    finishName: 'Arc 1600',
    signs: [[0, 'Cachette', 'red'], [1305, 'Mont Blanc', 'blue']],
    welcomes: [[1365, 'Arc 1600', 1]],
    // Keep the first crossing clear of the Cachette mast. Ease the offsets
    // on the steeper wall and across the bend into Mont Blanc.
    gateOffsets: {
      231: 3, 392: -7.2, 438: 5.8, 595: -7.9, 648: 7.8,
      711: -6.2, 759: 5.2, 801: -5.5, 920: -8, 963: 5, 1010: -5,
      1221: -7.8, 1284: 4, 1331: -5, 1374: 6, 1492: 7.3, 1535: -4.3,
    },
    // Limit powder beside the lift, on the steep break and in the finish area.
    shoulders: [[0, 360, 9], [360, 790, 18], [790, 1050, 10], [1050, 1310, 15], [1310, 1675, 7]],
    nets: [[124, 191, -1], [355, 410, 1], [760, 839, 1], [950, 1018, -1], [1248, 1310, 1],
      [1480, 1560, -1], [1480, 1560, 1]],
    // Each temporary kicker uses distance down the course, lateral fraction and rise.
    park: [
      [136, 0, 3.2],
      [382, .1, 3.6],
      [577, -.14, 3.8],
      [776, .12, 3.4],
      [998, -.1, 3.9],
      [1175, .15, 3.5],
      [1392, 0, 3.7],
    ],
  },
}
