"""Public survey inputs. Build from the project root, keeping raw files in .check."""
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import math
import time

import numpy as np
from pyproj import Transformer
import rasterio
import requests
from scipy.ndimage import map_coordinates

from extract import CACHE, ORIGIN, TARGET

LOCAL = f"+proj=aeqd +lon_0={ORIGIN[0]} +lat_0={ORIGIN[1]} +datum=WGS84 +units=m"
project = Transformer.from_crs(4326, LOCAL, always_xy=True).transform
world = Transformer.from_crs(LOCAL, 4326, always_xy=True).transform


def download(name, url, **params):
    path = CACHE / name
    if path.exists():
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(4):
        try:
            response = requests.get(url, params=params, timeout=90)
            response.raise_for_status()
            # BIL contains raw little-endian floats. A valid sample may
            # start with the same byte as an XML service error.
            if (len(response.content) != 256**2 * 4 if path.suffix == ".bil" else response.content.startswith(b"<")):
                raise ValueError(f"{name} returned {response.content[:200]}")
            tmp = path.with_suffix(".part")
            tmp.write_bytes(response.content)
            tmp.replace(path)
            return path
        except (requests.RequestException, ValueError):
            if attempt == 3:
                raise
            time.sleep(2**attempt)


def ign(bounds, canopy=False):
    """Sample ground (RGE ALTI) or surface (MNS) from the IGN geographic pyramid."""
    level = 15 if canopy else 14
    scale = 2**level / 180

    def address(e, n):
        lon, lat = world(e, n)
        return (lon + 180) * scale, (90 - lat) * scale

    west, south, east, north = bounds
    cols, rows = address(np.array([west, west, east, east]), np.array([south, north, south, north]))
    x0, y0 = math.floor(min(cols)), math.floor(min(rows))
    nx, ny = math.ceil(max(cols)) - x0, math.ceil(max(rows)) - y0

    def tile(xy):
        x, y = xy
        path = download(f"ign/{level}-{x}-{y}.bil", "https://data.geopf.fr/wmts",
                        service="WMTS", version="1.0.0", request="GetTile", style="normal",
                        layer="ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES" + (".MNS" if canopy else ""),
                        tilematrixset="WGS84G_4_17" if canopy else "WGS84G_6_14",
                        tilematrix=level, tilerow=y, tilecol=x, format="image/x-bil;bits=32")
        return np.fromfile(path, dtype="<f4").reshape(256, 256)

    with ThreadPoolExecutor(4) as pool:
        tiles = list(pool.map(tile, [(x0 + x, y0 + y) for y in range(ny) for x in range(nx)]))
    mosaic = np.block([tiles[i:i + nx] for i in range(0, len(tiles), nx)])

    def sample(e, n):
        x, y = address(e, n)
        return map_coordinates(mosaic, [(y - y0) * 256 - 0.5, (x - x0) * 256 - 0.5], order=1, mode="nearest")

    return sample


@lru_cache(maxsize=6)
def copernicus(x, y):
    key = f"Copernicus_DSM_COG_10_N{y:02d}_00_E{x:03d}_00_DEM"
    path = download(f"glo/{key}.tif", f"https://copernicus-dem-30m.s3.amazonaws.com/{key}/{key}.tif")
    with rasterio.open(path) as src:
        return ~src.transform, src.read(1)


def horizon(e, n):
    """Bilinear GLO-30, including the French–Italian border and Mont Blanc."""
    lon, lat = world(e, n)
    result = np.empty_like(lon, dtype=np.float32)
    for x in range(math.floor(lon.min()), math.floor(lon.max()) + 1):
        for y in range(math.floor(lat.min()), math.floor(lat.max()) + 1):
            mask = (np.floor(lon) == x) & (np.floor(lat) == y)
            if mask.any():
                transform, raster = copernicus(x, y)
                col, row = transform * (lon[mask], lat[mask])
                result[mask] = map_coordinates(raster, [row - 0.5, col - 0.5], order=1, mode="nearest")
    return result


def topo(layer, bounds=(-3400, -1300, 950, 4100), region="arcs"):
    """Read the BD TOPO layers for one limited survey in Lambert-93."""
    import json
    west, south, east, north = bounds
    x, y = Transformer.from_crs(LOCAL, 2154, always_xy=True).transform(
        [west, east, east, west], [south, south, north, north])
    box = ",".join(str(round(v)) for v in (min(x), min(y), max(x), max(y)))
    path = download(f"wfs/{layer}-{region}.json", "https://data.geopf.fr/wfs/ows",
                    SERVICE="WFS", VERSION="2.0.0", REQUEST="GetFeature",
                    TYPENAMES="BDTOPO_V3:" + layer, SRSNAME="EPSG:4326",
                    OUTPUTFORMAT="application/json", COUNT=5000, BBOX=box + ",EPSG:2154")
    data = json.loads(path.read_bytes())
    if int(data["numberMatched"]) != len(data["features"]):
        raise ValueError(f"Incomplete {layer} in {region}")
    for row in data["features"]:
        yield row["properties"], row["geometry"]["coordinates"]
