import test from 'node:test'
import { checkSites } from '../sites.js'
import { draw } from '../../src/sectors/arc-1800/models.js'

test('Carreley, the two chalets and Edenarc leave the pistes and chairs clear', () => {
  checkSites('arc-1800', draw, ['panorama', 'letters', 'arpette', 'altiport', 'monarques', 'hotel', 'souverains'])
})
