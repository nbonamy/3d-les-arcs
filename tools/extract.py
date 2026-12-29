"""Small geographic working set from the two global OpenSkiMap archives."""
import gzip
import json
from pathlib import Path

AREA = "dec537b602584db89d89ab114a619f1ae356398e"
ORIGIN = (6.81, 45.57)
TARGET = Path("public/les-arcs")
CACHE = Path(".check/tour")
DOMAIN = Path(".check/domain")


def extract(layer):
    domain = DOMAIN / (layer + ".jsonl")
    area = AREA.encode()
    count = 0
    with gzip.open(CACHE / (layer + ".geojson.gz")) as archive, domain.with_suffix(".tmp").open("wb") as target:
        for record in archive:
            # A recently rebuilt lift can be unassigned in OpenSkiMap. Keep
            # local candidates around both sides of the ridge for review.
            if b"45.5" not in record and b"45.6" not in record and area not in record:
                continue
            data = record.rstrip().rstrip(b",")
            feature = json.loads(data)
            shape = feature["geometry"]
            if shape["type"] not in ("LineString", "Polygon"):
                continue
            points = shape["coordinates"]
            if shape["type"] == "Polygon":
                points = points[0]
            if area not in record and not any(6.735 < p[0] < 6.902 and 45.524 < p[1] < 45.649 for p in points):
                continue
            target.write(data + b"\n")
            count += 1
    domain.with_suffix(".tmp").replace(domain)
    print(layer, count, flush=True)


if __name__ == "__main__":
    DOMAIN.mkdir(exist_ok=True, parents=True)
    for name in ("lifts", "runs"):
        extract(name)
