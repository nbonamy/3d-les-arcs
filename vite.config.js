import { snowEngine } from '@nbonamy/3d-engine-snow/vite.js'
import { snowSim } from '@nbonamy/3d-snow-sim/vite.js'
import resort from './src/area.js'

export default {
  plugins: [snowEngine(), snowSim(resort)],
}
