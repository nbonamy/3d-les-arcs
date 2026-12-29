// Each star is [edge, metres downhill, metres right, jump].
export const trail = [
  ['aiguille-rouge-89cda7-21', 339, -1],
  ['vallee-de-l-arc-1-343e54-0', 543, 2],
  ['grand-col-c50b17-3', 155, -2],
  ['secret-3aef07-9', 594, 1],
  ['arandelieres-2-76fba7-30', 543, 0],
  ['robert-blanc-445be1-0', 781, -1],
  ['cretes-f9730f-0', 747, 2, true],
  ['plan-0bbb92-0', 543, -2],
  ['tuffes-32199f-0', 526, 1],
  ['bois-de-l-ours-fbc3e1-0', 577, 0, true],
  ['marais-ee3aef-2', 288, -1],
  ['vallee-de-l-arc-3-784545-0', 526, 2],
  ['boarder-bleu', 225, 0, true],
  ['reservoir-94ba5b-0', 237, 1],
  ['genepi-846cfd-0', 866, 0],
  ['boarder-rouge', 570, 0, true],
  ['vallee-de-l-arc-4-bfaaa5-9', 1087, 2],
  ['lac-982ff0-18', 254, -2],
  ['teppes-dcefea-0', 475, 1, true],
  ['droset-647b44-0', 679, 0],
  ['lanches-203705-3', 135, -1],
  ['col-de-la-chal-ebd2ba-1', 186, 2],
  ['arandelieres-1-3a25bc-0', 543, -2],
  ['lac-des-combes-5f9a43-0', 101, 1],
  ['combes-dc6aaf-0', 322, 0],
]

export const place = {
  sector: 'arc-2000',
  name: 'Arc 2000',
  model: 'sleigh',
  spot: 'Grand Col sleigh',
  point: ['col-de-la-chal-ebd2ba-5', 285, 20],
  clue: 'Above Grand Col, look for a pair of antlers on the right of Col de la Chal.',
}

export const sideHits = {
  'arc-2000/robert-blanc': { edge: 'arc-2000/robert-blanc-445be1-0', at: 1191, side: 'left', altitude: 2210 },
  'arc-2000/lanches': { edge: 'arc-2000/lanches-203705-3', at: 871, side: 'right', altitude: 2250 },
  'arc-2000/grand-col': { edge: 'arc-2000/grand-col-c50b17-23', at: 103, side: 'left', altitude: 2490 },
  'arc-2000/aiguille-rouge': { edge: 'arc-2000/aiguille-rouge-6b0865-0', at: 231, side: 'right', altitude: 2820 },
}
