"""One surveyed snow surface from Peisey to Villaroger and Bourg to Grand Col."""
import gzip
import json
from pathlib import Path
import struct

import numpy as np
from scipy.ndimage import gaussian_filter
from sources import ORIGIN, TARGET, horizon, ign

TILE = 64
NEAR = (-5120, -3840, 5632, 5632)
COVER = (-5470, -4200, 5980, 5980)
REGION = (-7100, -7250, 7350, 7500)
MAP = [0, 800, 16384, 5200, 3232]
RESOLUTION = 4096
SUN = [-0.71, 0.44, 0.55]
TREELINE = 2190


def sat(value):
    return np.clip(value, 0, 1)


def margin(e, n, box):
    left, bottom, right, top = box
    return np.minimum(np.minimum(e - left, right - e), np.minimum(n - bottom, top - n))


class Relief:
    def __init__(self):
        self.ground = ign(REGION)
        self.surface = ign(COVER, canopy=True)

    def heights(self, e, n):
        """Blend to the outer DSM well beyond the skiable grid."""
        z = horizon(e, n)
        m = margin(e, n, REGION)
        inside = m > 0
        z[inside] += sat(m[inside] / 450) * (self.ground(e[inside], n[inside]) - z[inside])
        return z

    def trees(self, e, n, z):
        # Distinguish bare snow from the measured height of evergreen and larch crowns.
        wood = sat((TREELINE - z) / 300)
        m = margin(e, n, COVER)
        inside = m > 0
        canopy = sat((self.surface(e[inside], n[inside]) - z[inside] - 3) / 12)
        wood[inside] += sat(m[inside] / 220) * (canopy - wood[inside])
        return wood


def pack(col, row, units, heights, cover):
    if not np.isfinite(heights).all() or heights.min() < 0 or heights.max() > 4900:
        raise ValueError(f"Bad height at {col}, {row}")
    base = int(heights.min())
    values = np.rint((heights - base) * units).astype("i4")
    if values.max() > 65535:
        raise ValueError("Increase tile range")
    header = struct.pack("<hhhH", col, row, base, units)
    deltas = np.diff(values, axis=1, prepend=0).astype("<u2")
    return header + deltas.tobytes() + np.rint(63 * cover).astype("i1").tobytes()


def bake():
    relief = Relief()
    meta = dict(id="les-arcs", origin=ORIGIN, tile=TILE, bounds=NEAR, levels=[], treeline=TREELINE,
                sun=SUN, sight=33000, forest=1, map=MAP, resolution=RESOLUTION)
    peaks = json.loads(Path("src/peaks.json").read_text())
    payload = bytearray()
    for step, box, units in [(4, NEAR, 32), (32, (-16384,) * 2 + (16384,) * 2, 8),
                             (128, (-40960,) * 2 + (40960,) * 2, 4)]:
        span = TILE * step
        left, bottom, right, top = (p // span for p in box)
        tiles = [(x, y) for y in range(bottom, top) for x in range(left, right)]
        # Keep fine samples at named summit pins. A 128 m horizon loses sharp ridges.
        if step == 4:
            caps = {(x // span, y // span) for x, y in (p["at"] for p in peaks)}
            tiles.extend(sorted(caps.difference(tiles)))
        meta["levels"].append(dict(step=step, count=len(tiles)))
        print(step, "m:", len(tiles), "tiles", flush=True)
        for col, row in tiles:
            # Fetch a filter radius around each edge, including the duplicate seam.
            pad = 4 if step == 4 else 0
            j, i = np.mgrid[-pad:TILE+1+pad, -pad:TILE+1+pad]
            e, n = col * span + i * step, row * span + j * step
            if step == 4:
                sample = relief.ground
                # The glaciated Mont Blanc border is better represented by
                # the continuous DSM than by the edge of the national survey.
                if (col, row) == (4252 // span, 29208 // span):
                    sample = horizon
                elif margin(e, n, REGION).min() < 0:
                    sample = ign((e.min()-30, n.min()-30, e.max()+30, n.max()+30))
                z = sample(e, n)
                wood = gaussian_filter(relief.trees(e, n, z), 1)[pad:-pad, pad:-pad]
                z = gaussian_filter(z, .74)[pad:-pad, pad:-pad]
            else:
                z = relief.heights(e, n)
                wood = relief.trees(e, n, z)
            payload.extend(pack(col, row, units, z, wood))
    header = json.dumps(meta, separators=(",", ":")).encode()
    data = struct.pack("<I", len(header)) + header + payload
    (TARGET / "terrain.bin").write_bytes(gzip.compress(data, compresslevel=8, mtime=0))


if __name__ == "__main__":
    bake()
