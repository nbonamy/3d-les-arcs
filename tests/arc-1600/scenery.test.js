import test from 'node:test'
import { checkSites } from '../sites.js'
import { draw } from '../../src/sectors/arc-1600/models.js'

test('Arc 1600 terraces sit on the hillside and leave the chairs and slopes clear', () => {
  checkSites('arc-1600', draw, ['envol', 'cascade', 'trois-arcs', 'roc', 'galerie'])
})
