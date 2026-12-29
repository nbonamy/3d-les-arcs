"""Check public names, colours, sector and lift class against a saved winter bulletin."""
import json
from html import unescape
from pathlib import Path
import re
import sys
import unicodedata


def key(name):
    raw = unicodedata.normalize("NFKD", unescape(name)).upper()
    return "".join(c for c in raw if c.isalnum())


def inventory(page):
    # A bulletin groups the day's status rows by sector. Temporary closure
    # changes the status icon, but the independent type icon still gives the grade.
    sectors = re.split(r'<h2 class="bloc_title_text">', page)
    for section in sectors[1:]:
        title, _, rows = section.partition("</h2>")
        for kind, name in re.findall(
            r'<div class="poi_type_picto">\s*<img src="image/type/(\w+)\.svg"'
            r'.{0,240}?<span class="nom">([^<]+)', rows, re.S
        ):
            yield key(title), key(name), kind


def check(page):
    catalog = json.loads(Path("public/les-arcs/catalog.json").read_text())
    observed = set(inventory(page))
    missing = []
    for group in ("pistes", "lifts"):
        for label, item in catalog[group].items():
            sector = catalog["sectors"][label.split("/")[0]]
            kind = "DOWNHILL_SKIING_" + item["colour"].upper() if group == "pistes" else "DETACHABLE_CHAIRLIFT"
            if (key(sector), key(item["name"]), kind) not in observed:
                missing.append(f"{label} {item['name']} {kind}")
    if missing:
        raise SystemExit("Check the plan and bulletin for these entries:\n" + "\n".join(missing))
    print(len(catalog["pistes"]), "pistes and", len(catalog["lifts"]), "chairs match the operator bulletin.")


if __name__ == "__main__":
    check(Path(sys.argv[1]).read_text(encoding="utf-8"))
