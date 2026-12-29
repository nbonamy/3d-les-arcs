"""Rebuild Arc 1600's static track sections from OpenSkiMap centre lines."""
import json
import math
import sys
from pathlib import Path

from shapely.geometry import LineString
from shapely.ops import substring

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from survey import records, TARGET


def section(line, start, end, **options):
    """Keep local x uphill. The short sections follow the bends without long chords."""
    path = substring(line, start, end)
    e, n = path.interpolate(.5, normalized=True).coords[0]
    x, y = path.coords[0]
    u, v = path.coords[-1]
    angle = math.atan2(v - y, u - x)
    c, s = math.cos(angle), math.sin(angle)
    points = [[round((x - e) * c + (y - n) * s, 2), round((x - e) * s - (y - n) * c, 2)]
              for x, y in path.coords]
    return dict(at=[round(e, 2), round(n, 2)], model="voie", front=round(180 - math.degrees(angle), 3),
                clearance=math.ceil(path.length / 2) + 1, path=points, **options)


def sections(line, start, end, **options):
    count = math.ceil((end - start) / 58)
    step = (end - start) / count
    for i in range(count):
        yield section(line, start + i * step, start + (i + 1) * step, **options)


def track():
    survey = records("lifts")
    line = LineString(survey["ddf6d4"]["points"])
    loop = LineString(survey["256e8e"]["points"])
    # Omit the lower loading pad and both ski crossings (Les Granges and
    # Arc 1600). The cars are at matching chainages from opposite ends.
    yield section(line, 36, 88)
    yield section(line, 88, 144, train=True)
    yield section(line, 144, 277, bridge=True)
    yield from sections(line, 277, 1524)
    yield from sections(loop, 0, loop.length, loop=True)
    yield from sections(line, 1618, line.length - 160)
    yield section(line, line.length - 160, line.length - 72, train=True)


def update():
    file = TARGET / "sectors/arc-1600/scenery.json"
    scenery = json.loads(file.read_text())
    scenery["features"] = [s for s in scenery["features"] if s["model"] != "voie"] + list(track())
    rows = []
    for key, items in scenery.items():
        compact = [json.dumps(it, ensure_ascii=False, separators=(",", ":")) for it in items]
        rows.append(f'  "{key}": [\n    ' + ',\n    '.join(compact) + '\n  ]')
    file.write_text('{\n' + ',\n'.join(rows) + '\n}\n')


if __name__ == "__main__":
    update()
