import './panorama.css'
import './sectors/peisey-vallandry/ardoise.css'
import { startGame } from '@nbonamy/3d-snow-sim/game.js'
import resort from './resort.js'
import { decorations } from './sectors/models.js'
import { encounters } from './sectors/visitors.js'
import { tableView } from './sectors/peisey-vallandry/lunch.js'

startGame({ ...resort, decorations, tableView, encounters })
