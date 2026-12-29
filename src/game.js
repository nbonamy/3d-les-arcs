import { startGame } from '@nbonamy/3d-snow-sim/game.js'
import resort from './resort.js'
import { draw as pierreBlanche } from './sectors/arc-1600/models.js'
import { draw as chantel } from './sectors/arc-1800/models.js'

startGame({ ...resort, decorations: { 'arc-1600': pierreBlanche, 'arc-1800': chantel } })
