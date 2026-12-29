// Oblique view from above Bourg-Saint-Maurice. A shallow cylindrical
// projection gives the central Col des Frettes more space on small screens.
// The distant valley floor compresses below Les Granges.
export function project(e, n, z) {
  const across = -0.82 * e - 0.572 * n
  const depth = 0.572 * e - 0.82 * n
  const height = 0.54 * depth + 0.66 * (z - 2100)
  return [0.50 + Math.atan(across / 4810) / 1.86,
    0.47 - (height + Math.max(-height - 1800, 0) * 0.38) / 6840]
}

export function pin(e, n, z) {
  return project(e, n, z).map(v => Math.round(v * 10000))
}
