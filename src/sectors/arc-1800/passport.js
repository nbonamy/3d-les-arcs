// Each star is [edge, metres downhill, metres right, jump].
export const trail = [
  ['belvedere', 60, 2],
  ['chantel', 359, 1],
  ['arpette-south', 167, 0],
  ['frettes-high', 162, 1, true],
  ['arpette-north', 245, -1],
  ['grand-renard-1e928b-1', 407, -1],
  ['golf-79e136-0', 373, 2, true],
  ['petit-renard-2d60ed-0', 305, -2],
  ['reches-1-f411f8-16', 271, 1],
  ['grands-melezes-84122e-29', 271, 0, true],
  ['carreley', 492, -1],
  ['charmettoger-0906b6-1', 288, 2],
  ['vagere-d4bc0a-0', 271, -2, true],
  ['minis-5828eb-1', 390, 1],
  ['reches-2-1e76a3-0', 101, 0],
  ['maitaz-659ba9-2', 203, -1, true],
  ['traversee-2-7b26f9-0', 169, 2],
  ['coqs-coqs-haut-0', 254, -2],
  ['fontaine-low', 237, 1],
  ['alpage-88d157-2', 118, 0],
  ['arpette-middle', 237, -1],
  ['golf-79e136-21', 203, 2],
  ['reches-2-798bec-6', 237, -2],
  ['belvedere-low', 305, 1],
  ['grand-renard-c5850b-0', 373, 0],
]

export const place = {
  sector: 'arc-1800',
  name: 'Arc 1800',
  model: 'postOffice',
  spot: 'Chantel post',
  point: ['chantel', 255, 23],
  clue: 'A tiny winter post office hides above Edenarc. Keep right on the way down Chantel.',
}

export const sideHits = {
  'arc-1800/grands-melezes': { edge: 'arc-1800/grands-melezes-84122e-23', at: 359, side: 'left', altitude: 1890 },
  'arc-1800/grand-renard': { edge: 'arc-1800/grand-renard-4947fa-0', at: 103, side: 'right', altitude: 2150 },
  'arc-1800/vagere': { edge: 'arc-1800/vagere-d4bc0a-0', at: 487, side: 'left', altitude: 2170 },
  'arc-1800/charmettoger': { edge: 'arc-1800/charmettoger-c499c4-46', at: 135, side: 'right', altitude: 1860 },
}
