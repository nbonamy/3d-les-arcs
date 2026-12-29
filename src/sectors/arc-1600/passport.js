// Each star is [edge, metres downhill, metres right, jump].
export const trail = [
  ['belvedere', 85, -1],
  ['arpette-forest', 82, 2],
  ['mont-blanc-high', 404, -2],
  ['front', 197, -1],
  ['cachette-high', 385, 2, true],
  ['granges-bde9b2-0', 560, -1],
  ['spark', 235, 0, true],
  ['traversee-1-8aa239-34', 356, -2],
  ['clair-blanc', 236, 1],
  ['arolles-655b2e-13', 849, 0, true],
  ['bois-de-saule-c83d89-0', 3246, -1],
  ['clapet-11eba9-5', 288, 2],
  ['malgovert-23e7c2-0', 239, -2, true],
  ['animaux-983c0e-0', 356, 1],
  ['rouelles-eea69f-9', 356, 0],
  ['clocheret-3e4288-0', 288, -1, true],
  ['lutins-f1a81e-3', 424, 2],
  ['jardin-millerette-e80543-0', 67, -2],
  ['belvedere-4-a1f373-1', 186, 1],
  ['fond-blanc-1b5fe3-0', 203, 0],
  ['vezaille-720f65-0', 186, -1],
  ['combettes-1c6d76-5', 67, 2],
  ['mont-blanc-7a2c1f-26', 747, -2],
  ['gollet-9e8599-0', 152, 1],
  ['arpette-1-47503c-105', 135, 0],
]

export const place = {
  sector: 'arc-1600',
  name: 'Arc 1600',
  model: 'crystal',
  spot: 'Arpette quartz',
  point: ['arpette-1-47503c-79', 295, -19],
  clue: 'Follow Arpette 1 towards Arc 1600. Look for a glint beyond the left markers.',
}

export const sideHits = {
  'arc-1600/mont-blanc': { edge: 'arc-1600/mont-blanc-7a2c1f-26', at: 199, side: 'left', altitude: 2030 },
  'arc-1600/rouelles': { edge: 'arc-1600/rouelles-eea69f-0', at: 327, side: 'right', altitude: 2070 },
  'arc-1600/cachette': { edge: 'arc-1600/cachette-high', at: 743, side: 'left', altitude: 1970 },
  'arc-1600/clair-blanc': { edge: 'arc-1600/clair-blanc', at: 359, side: 'right', altitude: 2250 },
}
