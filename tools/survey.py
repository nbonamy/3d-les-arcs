"""Prepare the official inventory and retain the original sources of each line."""
import json
from pathlib import Path
from extract import AREA, DOMAIN, ORIGIN, TARGET, extract

SECTORS = {
    "arc-1600": "Arc 1600", "arc-1800": "Arc 1800", "arc-2000": "Arc 2000",
    "villaroger": "Villaroger", "peisey-vallandry": "Peisey-Vallandry",
}
TOOLS = Path(__file__).parent


def read(name):
    return json.loads((TOOLS / name).read_text())


def write(file, value, check=False):
    """Keep one record per line so a reroute has a reviewable diff."""
    def encode(row):
        return json.dumps(row, ensure_ascii=False, separators=(",", ":"), allow_nan=False)

    def group(part):
        if isinstance(part, dict) and part:
            rows = [encode(k) + ": " + encode(v) for k, v in part.items()]
            return "{\n    " + ",\n    ".join(rows) + "\n  }"
        if isinstance(part, list) and part:
            return "[\n    " + ",\n    ".join(map(encode, part)) + "\n  ]"
        return encode(part)

    text = "{\n  " + ",\n  ".join(encode(k) + ": " + group(v) for k, v in value.items()) + "\n}\n"
    if check:
        if not file.exists() or file.read_text() != text:
            raise SystemExit(f"Out of date {file}. Rebuild with tools/network.py")
    else:
        file.parent.mkdir(exist_ok=True, parents=True)
        file.write_text(text)


def sectors():
    return {key: read(f"sectors/{key}.json") for key in SECTORS}


def source_key(ref):
    return ref if isinstance(ref, str) else ref[0]


def records(layer):
    from sources import project

    file = DOMAIN / (layer + ".jsonl")
    if not file.exists():
        DOMAIN.mkdir(parents=True, exist_ok=True)
        extract(layer)
    result = {}
    with file.open() as stream:
        for record in stream:
            feature = json.loads(record)
            p, shape = feature["properties"], feature["geometry"]
            if shape["type"] != "LineString" or p["status"] != "operating":
                continue
            if layer == "runs" and not set(p["uses"]) & {"downhill", "snow_park"}:
                continue
            key = p["id"][:6]
            if key in result:
                raise ValueError(f"Ambiguous source key {key}")
            coords = shape["coordinates"]
            row = dict(id=p["id"], name=p["name"],
                       osm=[r["id"] for r in p["sources"] if r["type"] == "openstreetmap"],
                       points=[[round(v, 1) for v in project(x, y)] for x, y, _ in coords],
                       elevations=[z for _, _, z in coords])
            if layer == "lifts":
                row.update(type=p["liftType"], seats=p["occupancy"])
            else:
                row.update(difficulty=p["difficulty"])
            result[key] = row
    return result


def survey(packs, refresh=False):
    if refresh:
        lines, lifts = records("runs"), records("lifts")
    else:
        # The checked-in database suffices for routine work on junctions,
        # exits and sector assignments, including a clean offline checkout.
        data = json.loads((TARGET / "survey.json").read_text())
        if data["area"] != AREA or data["origin"] != list(ORIGIN):
            raise ValueError("Unexpected resort or survey projection")
        lines, lifts = [
            {key: row for key, row in data[group].items() if not row.get("approximate")}
            for group in ("lines", "lifts")
        ]
    chair = {}
    used = set()
    for sector, pack in packs.items():
        for key, row in pack["extra"].items():
            if not row.get("source") or key in lines or key in lifts:
                raise ValueError(f"Check custom geometry source {sector}/{key}")
            lines[key] = dict(row, approximate=True)
        for piste in [*pack["pistes"], *pack.get("mapPistes", [])]:
            used.update(map(source_key, piste["paths"]))
        used.update(map(source_key, pack["links"]))
        for lift in pack["lifts"]:
            key = lift["source"]
            row = dict(lifts.get(key) or lines[key])
            if row.get("type") and row["type"] != lift["type"]:
                row["surveyType"] = row["type"]
            row["type"] = lift["type"]
            if "seats" in lift:
                row["seats"] = lift["seats"]
            if key in chair:
                raise ValueError("Duplicated installation " + key)
            chair[key] = row
    return dict(area=AREA, origin=ORIGIN, lifts=chair, lines={i: lines[i] for i in sorted(used)})


if __name__ == "__main__":
    data = survey(sectors(), refresh=True)
    write(TARGET / "survey.json", data)
    print(len(data["lines"]), "lines,", len(data["lifts"]), "lifts")
