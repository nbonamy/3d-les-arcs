// Look southeast from the Tarentaise. Use the same oblique survey frame for
// the painted relief, the two map overlays and the rider in the live map.
export function project(e, n, z) {
  const across = -0.36 * e - 0.933 * n
  const depth = 0.933 * e - 0.36 * n
  return [0.65 + across / 4450, 0.29 - (0.50 * depth + 0.94 * (z - 2100)) / 3000]
}

export function pin(e, n, z) {
  return project(e, n, z).map(v => Math.round(v * 10000))
}
