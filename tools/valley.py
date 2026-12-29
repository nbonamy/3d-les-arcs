"""Convert IGN BD TOPO town blocks, roads and stream beds to Snow Sim's valley formats."""
import gzip
import json
import math
import struct

import numpy as np
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy.ndimage import gaussian_filter
from shapely.geometry import LineString, Polygon
from sources import project, topo, TARGET


def buildings():
    for item, polys in topo("batiment"):
        if item["etat_de_l_objet"] != "En service" or item["construction_legere"]:
            continue
        z = item["altitude_minimale_sol"]
        h = item["hauteur"]
        if not h or not z or z > 2000 or h < 3.5:
            continue
        for shell, *_ in polys:
            outline = Polygon([project(e, n) for e, n, *_ in shell])
            if outline.area < 80:
                continue
            box = outline.minimum_rotated_rectangle
            x, y = box.centroid.coords[0]
            pts = box.exterior.coords
            a, b = max(zip(pts, pts[1:]), key=lambda pair: math.dist(*pair))
            angle = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180
            length = math.dist(a, b)
            # Preserve plan area even when reducing a non-rectangular chalet to one block.
            fit = math.sqrt(outline.area / box.area)
            width = fit * box.area / length
            if length > 115 or width < 4.5 or not (-3030 < x < 930 and -980 < y < 3790):
                continue
            yield [round(v, 1) for v in [x, y, angle, fit * length, width, h, z + h]]


def corridors():
    for layer in ("troncon_hydrographique", "troncon_de_route"):
        for item, coords in topo(layer):
            if item["etat_de_l_objet"] != "En service" or item["position_par_rapport_au_sol"] != "0":
                continue
            if layer == "troncon_de_route":
                if item["nature"] not in ("Route à 1 chaussée", "Route à 2 chaussées", "Rond-point", "Bretelle"):
                    continue
                width = max(3, item["largeur_de_chaussee"] or 4)
                value = 91
            elif not item["fictif"] and item["nature"] == "Ecoulement naturel" and item["cpx_toponyme_de_cours_d_eau"]:
                width, value = 3, -95
            else:
                continue
            line = LineString([project(x, y) for x, y, *_ in coords])
            yield line.buffer(width / 2), value


def floor():
    # 2 m pixels, 64 samples per tile. The public decoder uses positive road
    # intensities and encodes a negative channel as 128 + its absolute value.
    width, height = 2048, 2432
    field = rasterize(corridors(), (height, width), transform=from_origin(-3072, 3840, 2, 2), dtype="int16")
    field = np.rint(gaussian_filter(field.astype("f"), .6)).astype(int)[::-1]
    result = bytearray()
    for y in range(0, height, 64):
        for x in range(0, width, 64):
            patch = field[y:y+64, x:x+64]
            if patch.any():
                result.extend(struct.pack("<hh", x // 64 - 24, y // 64 - 8))
                result.extend(np.where(patch < 0, 128 - patch, patch).astype("u1").tobytes())
    return result


if __name__ == "__main__":
    rows = sorted(buildings())
    (TARGET / "valley.json").write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rows) + "\n]\n")
    data = floor()
    (TARGET / "valley-floor.bin").write_bytes(gzip.compress(data, mtime=0))
    print(len(rows), "buildings,", len(data) // 4100, "street and stream tiles")
