"""Extract the selected OpenSkiMap centre lines without loading the global collection."""
import gzip
import json
from sources import CACHE, ORIGIN, TARGET, project

AREA = "dec537b602584db89d89ab114a619f1ae356398e"
# Unique snapshot prefixes, local survey keys and expected vertex counts.
# The complete IDs and contributing OSM ways are retained in the public extract.
CHAIRS = {
    "bc2764": ("cachette", 16), "732cf8": ("mont-blanc", 19),
    "f52db4": ("arpette", 16), "cdb296": ("carreley", 19),
}
PISTES = {
    "a1f373": ("belvedere", 160), "7e4ac7": ("belvedere-bas", 49),
    "7a2c1f": ("mont-blanc", 68), "740757": ("plan-devin", 28),
    "d16e98": ("cachette", 18), "453530": ("chantel", 8),
    "2dfc00": ("arpette-sortie", 4), "28bbfb": ("arpette-haut", 57),
    "252b5b": ("arpette-lacet", 13), "47503c": ("arpette", 113),
    "d88c7b": ("arpette-bretelle", 10), "fb06a6": ("arpette-bas", 10),
    "227051": ("clair-blanc", 17), "03e232": ("fond-blanc-haut", 11),
    "1b5fe3": ("fond-blanc", 10), "695e5d": ("fond-blanc-bas", 4),
    "c6a826": ("frettes", 7), "695011": ("frettes-bas", 16),
    "d2341f": ("froide-fontaine", 17), "dbd16e": ("carreley", 18),
    "a069c0": ("arpette-file", 7), "d70c6d": ("carreley-file", 8),
    "de12c5": ("carreley-sortie", 6),
}


def extract(layer, selected):
    lines, polygons, result = 0, 0, {}
    needle = AREA.encode()
    with gzip.open(CACHE / (layer + ".geojson.gz")) as source:
        for record in source:
            if needle not in record:
                continue
            feature = json.loads(record.rstrip().rstrip(b","))
            props, shape = feature["properties"], feature["geometry"]
            if not any(item["properties"]["id"] == AREA for item in props["skiAreas"]):
                continue
            if layer == "runs" and "downhill" not in props["uses"]:
                continue
            if shape["type"] != "LineString":
                polygons += shape["type"] == "Polygon"
                continue
            lines += 1
            key = props["id"][:6]
            if key not in selected:
                continue
            name, size = selected[key]
            coords = shape["coordinates"]
            if name in result or len(coords) != size or props["status"] != "operating":
                raise ValueError(f"Check survey and junction indices for {name}")
            result[name] = dict(
                id=props["id"], name=props["name"],
                osm=[p["id"] for p in props["sources"] if p["type"] == "openstreetmap"],
                points=[[round(v, 1) for v in project(x, y)] for x, y, _ in coords],
                elevations=[z for _, _, z in coords],
            )
            if layer == "lifts":
                result[name].update(type=props["liftType"], seats=props["occupancy"])
            else:
                result[name].update(difficulty=props["difficulty"])
    if len(result) != len(selected):
        raise ValueError(f"Review changed {layer} records: {set(n for n, _ in selected.values()) - result.keys()}")
    print(layer, lines, "lines,", polygons, "polygons,", len(result), "selected")
    return dict(sorted(result.items()))


if __name__ == "__main__":
    survey = dict(area=AREA, origin=ORIGIN, lifts=extract("lifts", CHAIRS), lines=extract("runs", PISTES))
    (TARGET / "survey.json").write_text(json.dumps(survey, ensure_ascii=False, separators=(",", ":")) + "\n")
