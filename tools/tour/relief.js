import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { decode } from '@nbonamy/3d-snow-sim/tour/course.js'

const clamp = x => Math.max(0, Math.min(1, x))
const colour = linear => Math.round(255 * clamp(linear) ** (1 / 2.2))

// Snow Sim's classic terrain projects the foreground and distant summits
// into the same texture. Invert that projection before sampling each pixel.
export function relief(bytes, path) {
  const { sample, sun, map: [cx, cy, span, focus] } = decode(bytes)
  const size = 2048
  const axis = Array.from({ length: size }, (_, i) => {
    const t = (i + .5) / size - .5
    return t * span * focus / (1 - 2 * (1 - focus) * Math.abs(t))
  })
  const heights = new Float32Array(size * size)
  const wood = new Float32Array(heights.length)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = cx + axis[i], n = cy - axis[j], k = j * size + i
    heights[k] = sample(x, n)
    wood[k] = Math.max(0, sample(x, n, true))
  }

  // Local slope, afternoon shade from higher terrain and evergreen crowns.
  const rgb = Buffer.alloc(heights.length * 3)
  const [east, up, south] = sun
  const rays = [2, 5, 11, 23, 47, 91, 177, 311].map(d => [Math.round(east * d), Math.round(south * d)])
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const k = j * size + i
    const l = Math.max(0, i - 1), r = Math.min(size - 1, i + 1)
    const t = Math.max(0, j - 1), b = Math.min(size - 1, j + 1)
    const dx = (heights[j * size + r] - heights[j * size + l]) / (axis[r] - axis[l])
    const dz = (heights[b * size + i] - heights[t * size + i]) / (axis[b] - axis[t])
    const grade = dx * dx + dz * dz
    const light = clamp(.4 + 1.2 * (up - east * dx - south * dz) / Math.sqrt(1 + grade))
    let shadow = 0
    for (const [di, dj] of rays) {
      const col = i + di, row = j + dj
      if (col < 0 || row >= size) break
      const p = row * size + col
      const run = Math.hypot(axis[col] - axis[i], axis[row] - axis[j])
      const rise = heights[p] - heights[k] + (wood[p] - wood[k]) * 9
      shadow = Math.max(shadow, clamp(5 * (rise / run - up)))
    }
    const trees = clamp(wood[k] * 1.36)
    const rock = clamp((Math.sqrt(grade) - .55) * 4)
    const snow = (.44 + .55 * light) * (1 - .82 * rock) * (1 - .93 * trees)
    rgb[k * 3] = colour(snow * (.92 - .26 * trees) * (1 - .62 * shadow))
    rgb[k * 3 + 1] = colour(snow * (.97 - .1 * trees) * (1 - .43 * shadow))
    rgb[k * 3 + 2] = colour(snow * (1.1 - .16 * trees) * (1 - .24 * shadow))
  }
  const header = Buffer.from('P6\n' + size + ' ' + size + '\n255\n')
  execFileSync('cwebp', ['-quiet', '-q', '87', '-o', fileURLToPath(path), '--', '-'], { input: Buffer.concat([header, rgb]) })
}
