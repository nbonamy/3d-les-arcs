// Each star is [edge, metres downhill, metres right, jump].
export const trail = [
  ['ours-85b06e-3', 322, -1],
  ['renard-90fc3a-11', 305, 2],
  ['combe-cbcdf3-0', 696, -2],
  ['myrtilles-bda051-0', 237, 1],
  ['poney-164409-0', 322, 0],
  ['foret-1-fccfa7-0', 237, -1],
  ['ecureuils-440941-23', 135, 2, true],
  ['rhodos-6cbc02-0', 271, -2],
  ['perdrix-pv-perdrix-0', 356, 1],
  ['morey-5923cb-14', 254, 0, true],
  ['foret-2-62e696-46', 254, -1],
  ['maitaz-c57449-0', 458, 2],
  ['bosses-da8160-0', 50, -2, true],
  ['ourson-d884be-0', 169, 1],
  ['barmont-b802c9-9', 237, 0],
  ['belette-f2ec80-0', 186, -1, true],
  ['traversee-3-39f1cc-7', 407, 2],
  ['aigle-35ac6c-19', 237, -2],
  ['plan-bois-22fa3e-15', 254, 1, true],
  ['belvedere-1-7e4ac7-39', 271, 0],
  ['cabri-bcd386-2', 118, -1],
  ['grive-407cea-0', 84, 2],
  ['parchey-ea9a3a-0', 101, -2],
  ['premiere-glisse-3c3fda-4', 67, 1],
  ['ecureuils-440941-3', 424, 0],
]

export const place = {
  sector: 'peisey-vallandry',
  name: 'Peisey-Vallandry',
  model: 'crystal',
  spot: 'Vallandry amethyst',
  point: ['foret-1-fa95a1-0', 405, 20],
  clue: 'Follow Forêt 1 towards Vallandry and scan the snow beyond the right poles for a crystal.',
}

export const sideHits = {
  'peisey-vallandry/bosses': { edge: 'peisey-vallandry/bosses-da8160-6', at: 103, side: 'left', altitude: 2030 },
  'peisey-vallandry/myrtilles': { edge: 'peisey-vallandry/myrtilles-bda051-16', at: 167, side: 'right', altitude: 1740 },
  'peisey-vallandry/belvedere-1': { edge: 'peisey-vallandry/belvedere-1-7e4ac7-5', at: 199, side: 'left', altitude: 1870 },
  'peisey-vallandry/belette': { edge: 'peisey-vallandry/belette-f2ec80-14', at: 231, side: 'right', altitude: 2000 },
}
