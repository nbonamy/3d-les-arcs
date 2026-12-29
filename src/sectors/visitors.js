// Two streams leave Cachette together. One follows the long traverse to
// Arc 1800, the other turns down Arpette 1 towards the forest at Arc 1600.
const crossing = ['arc-1600/belvedere', 'arc-1600/belvedere-3-a1f373-71', 'arc-1600/belvedere-3-a1f373-83']

export const traffic = {
  routes: ['arc-1800/belvedere', 'arc-1600/arpette-forest'].map(edge => [...crossing, edge]),
  continuation: {
    'arc-1600/link-ca073c-0': 'arc-1600/link-ca073c-6',
    'arc-2000/link-f80fcf-0': 'arc-2000/link-f80fcf-1',
  },
  summit: crossing[0],
  quiet: ['aiguille-rouge', 'grand-col', 'robert-blanc', 'bois-de-saule'],
}

// A late turn on Belvédère brings the skier to a sliding stop on the right.
// Leave the middle of the trail clear around the first star.
export const encounters = [{
  edge: crossing[0], trigger: 20, outfit: 'coral', powder: 1.48,
  frames: [
    { t: 0, at: 41, offset: 3, yaw: -5 },
    { t: .62, at: 46.5, offset: 3.2, yaw: 16, roll: 19, tuck: .26 },
    { t: 1, at: 49, offset: 4.8, yaw: 42, roll: 28, leftReach: .3 },
    { t: 1.27, at: 50.8, offset: 6.6, yaw: 63, roll: 38, rightReach: .55, leftReach: .7 },
    { t: 1.48, at: 51.8, offset: 7.9, yaw: 83, sit: .79, tuck: .42, roll: 52 },
    { t: 1.84, at: 52.9, offset: 9.2, yaw: 104, sit: 1, feetUp: .54, pitch: -18, roll: 24 },
    { t: 2.45, at: 53.8, offset: 9.8, yaw: 123, sit: 1, feetUp: .08, pitch: -8 },
    { t: 2.92, at: 54, offset: 9.9, yaw: 129, sit: 1 },
  ],
}, {
  // A beginner on Piste des Minis loses a snowplough, then pulls back
  // together for a left turn below the playground.
  edge: 'arc-1800/minis-5828eb-1', trigger: 108, outfit: 'navy', powder: 1.64,
  frames: [
    { t: 0, at: 124, offset: -4, yaw: -6, leftReach: .3, rightReach: .3 },
    { t: .63, at: 127, offset: -4.4, leftReach: .74, rightReach: .64, roll: -8 },
    { t: .96, at: 128.4, offset: -4.6, leftReach: 1, rightReach: 1, pitch: 19 },
    { t: 1.27, at: 129.5, offset: -4.9, leftReach: .72, rightReach: 1, roll: 14 },
    { t: 1.64, at: 131, offset: -5.3, leftReach: .4, rightReach: .7, yaw: -17, tuck: .5 },
    { t: 2.26, at: 133, offset: -6.4, yaw: -42, roll: -13, tuck: .16 },
    { t: 3.17, at: 134, offset: -7.3, yaw: -77 },
  ],
}, {
  // A little too much speed on Tuffes. The two released skis follow
  // different paths downhill and stop together at the right edge.
  edge: 'arc-2000/tuffes-32199f-0', trigger: 138, outfit: 'coral', powder: 1.15,
  frames: [
    { t: 0, at: 166, offset: 5.2, tuck: .68 },
    { t: .57, at: 173, offset: 5.5, yaw: 11, roll: 21, tuck: .89 },
    { t: .94, at: 177, offset: 6.4, yaw: 26, roll: 57, tuck: .5, sit: .48 },
    { t: 1.15, at: 179, offset: 7.6, yaw: 53, roll: 72, sit: .92, feetUp: .6 },
    { t: 1.46, at: 181.5, offset: 8.6, yaw: 83, roll: 38, pitch: -37, sit: 1, feetUp: 1 },
    { t: 1.98, at: 184.3, offset: 9.2, yaw: 154, pitch: -22, sit: 1, feetUp: .33 },
    { t: 2.57, at: 186, offset: 9.7, yaw: 202, pitch: 8, sit: 1 },
    { t: 3.41, at: 187, offset: 10, yaw: 231, sit: 1 },
  ],
  skis: {
    release: 1.05,
    left: [{ t: 1.8, at: 188, offset: 5.6, yaw: -33 }, { t: 3.37, at: 197, offset: 4, yaw: -108 }],
    right: [{ t: 2.2, at: 190, offset: 11.6, yaw: 125 }, { t: 3.1, at: 193, offset: 11.9, yaw: 205 }],
  },
}, {
  // A low spinning hop on the long run home to Le Pré.
  edge: 'villaroger/les-lys-887701-42', trigger: 126, outfit: 'navy', powder: 1.53,
  frames: [
    { t: 0, at: 149, offset: -5, yaw: 5, tuck: .28 },
    { t: .46, at: 153, offset: -4.6, yaw: 17, tuck: 1 },
    { t: .7, at: 155, offset: -4.6, yaw: -13, pitch: -4 },
    { t: .9, at: 157, offset: -4.8, yaw: -80, height: .62, tuck: .62 },
    { t: 1.11, at: 159, offset: -5, yaw: -184, height: .83, tuck: .9 },
    { t: 1.32, at: 161, offset: -5.3, yaw: -290, height: .62, tuck: .61 },
    { t: 1.53, at: 163, offset: -5.6, yaw: -367, tuck: .26 },
    { t: 1.72, at: 164.5, offset: -5.9, yaw: -370, tuck: .87 },
    { t: 2.24, at: 168, offset: -7, yaw: -393, roll: -15 },
    { t: 3.26, at: 171, offset: -9.2, yaw: -444 },
  ],
}, {
  // A small double bounce in the uneven snow just after the lunch stop.
  edge: 'peisey-vallandry/foret-2-608c29-46', trigger: 43, outfit: 'coral', powder: 1.9,
  frames: [
    { t: 0, at: 67, offset: 5.7, tuck: .53 },
    { t: .33, at: 70, offset: 5.4, yaw: -7, tuck: .86 },
    { t: .64, at: 73, offset: 5, yaw: 4, height: .38, pitch: -13, leftReach: .54 },
    { t: .93, at: 75.6, offset: 5.1, yaw: 12, tuck: .72 },
    { t: 1.24, at: 78, offset: 5.7, yaw: 20, tuck: .88 },
    { t: 1.57, at: 81, offset: 6.6, yaw: 31, height: .52, roll: 22, rightReach: .71 },
    { t: 1.9, at: 83, offset: 7.7, yaw: 24, tuck: .96, roll: -21 },
    { t: 2.36, at: 85, offset: 8.5, yaw: 52, tuck: .3 },
    { t: 3.18, at: 86, offset: 9.4, yaw: 88 },
  ],
}]
