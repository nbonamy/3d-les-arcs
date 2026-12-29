// Each star is [edge, metres downhill, metres right, jump].
export const trail = [
  ['villaroger-33e8d6-11', 1172, -1],
  ['les-lys-fdd182-3', 1495, 2],
  ['aiguille-rouge-f820a9-12', 594, -2],
  ['sollieres-33fbab-0', 662, 1],
  ['solliet-19aa90-0', 220, 0],
  ['rhonaz-865223-0', 1121, -1],
  ['les-lys-887701-10', 254, 2, true],
  ['les-lys-37dfd6-0', 254, -2],
  ['rhonaz-865223-83', 254, 1],
  ['aiguille-rouge-3683b0-0', 118, 0, true],
  ['les-lys-fdd182-94', 271, -1],
  ['aiguille-rouge-f820a9-0', 288, 2],
  ['les-lys-887701-42', 475, -2, true],
  ['les-lys-887701-33', 169, 1],
  ['aiguille-rouge-b75235-0', 237, 0],
  ['les-lys-163ade-0', 152, -1, true],
  ['solliet-19aa90-19', 203, 2],
  ['villaroger-33e8d6-0', 135, -2],
  ['les-lys-e85954-0', 84, 1, true],
  ['aiguille-rouge-9a40b3-8', 169, 0],
  ['les-lys-887701-83', 186, -1],
  ['aiguille-rouge-b75235-18', 118, 2],
  ['villaroger-fa8e47-2', 101, -2],
  ['aiguille-rouge-65af85-0', 135, 1],
  ['les-lys-5c0efb-0', 118, 0],
]

export const place = {
  sector: 'villaroger',
  name: 'Villaroger',
  model: 'council',
  spot: 'Le Pré assembly',
  point: ['les-lys-887701-42', 305, -19],
  clue: 'On Les Lys, follow the last bends through the trees. The village council waits on your left.',
}

export const sideHits = {
  'villaroger/aiguille-rouge': { edge: 'villaroger/aiguille-rouge-f820a9-0', at: 135, side: 'left', altitude: 2450 },
  'villaroger/les-lys': { edge: 'villaroger/les-lys-fdd182-3', at: 263, side: 'right', altitude: 1670 },
  'villaroger/villaroger': { edge: 'villaroger/villaroger-33e8d6-11', at: 231, side: 'left', altitude: 1810 },
  'villaroger/solliet': { edge: 'villaroger/solliet-19aa90-0', at: 327, side: 'right', altitude: 1580 },
}
