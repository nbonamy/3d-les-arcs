"""Pin named summits to the high ground near the IGN place labels."""
import argparse
import json
from pathlib import Path

import numpy as np
from sources import ign, project, topo

REGIONS = {
    "crests": (-17000, -14000, 17000, 20000),
    "mont-blanc": (-8000, 20000, 13000, 35000),
    "vanoise": (-12000, -30000, 19000, -13000),
}
# French names from BD TOPO, ordered along the skyline from the valley.
NAMES = [
    "Mont Blanc", "Dôme du Goûter", "Mont Tondu", "Mont Valezan", "Aiguille du Clapet",
    "Pointe de la Louïe Blanche", "Bec Rouge", "Pointe d'Averne", "Pointe du Grand Soliet",
    "Pointe du Fond Blanc", "Pointe du Petit Fond Blanc", "Pointe du Four",
    "Aiguille Rouge", "Pointe des Arandelières", "Mont Pourri", "Dôme de la Sache",
    "La Grande Motte", "La Grande Casse", "Le Grand Bec", "Roc du Grand Renard",
    "Aiguille Grive", "Aiguille Rousse", "Mont Blanc de Peisey", "Dôme des Pichères",
    "Sommet de Bellecôte", "Mont Jovet", "Pointe du Col", "Crêt du Rey",
    "Pointe de la Portette", "Mont Rosset", "La Pierra Menta", "Le Roignais",
    "Pointe de la Combe Neuve", "Pointe de la Terrasse",
]


def peak(name, point, identifier):
    if name == "Mont Blanc":
        # The cross-border cap uses the GLO-30 crest and the surveyors'
        # published snow summit elevation. See docs/survey.md.
        return dict(name=name, at=[4252, 29208], altitude=4807, ign=identifier)
    x, y = map(round, project(*point))
    e, n = np.mgrid[x-100:x+101:2, y-100:y+101:2]
    z = ign((x-120, y-120, x+120, y+120))(e, n)
    i, j = np.unravel_index(np.argmax(z), z.shape)
    if i in (0, 100) or j in (0, 100):
        raise ValueError(f"{name} has no distinct crest near {point}")
    value = round(float(z[i, j]))
    # Preserve the published heights for the summit walk and Aiguille Rousse.
    altitude = {"Aiguille Rouge": 3226, "Aiguille Rousse": 2488}.get(name, value)
    return dict(name=name, at=[int(e[i, j]), int(n[i, j])], altitude=altitude, ign=identifier)


def build():
    lookup = {name.casefold(): name for name in NAMES}
    rows = {}
    for region, bounds in REGIONS.items():
        for properties, point in topo("detail_orographique", bounds, region):
            name = lookup.get((properties["toponyme"] or "").casefold())
            if not name or properties["nature"] != "Sommet":
                continue
            identifier = properties["cleabs"]
            if name in rows:
                if rows[name]["ign"] != identifier:
                    raise ValueError("Check ambiguous summit " + name)
                continue
            rows[name] = peak(name, point, identifier)
    return [rows[name] for name in NAMES]


if __name__ == "__main__":
    options = argparse.ArgumentParser(description=__doc__)
    options.add_argument("--check", action="store_true")
    file = Path("src/peaks.json")
    data = build()
    text = "[\n" + ",\n".join("  " + json.dumps(row, ensure_ascii=False) for row in data) + "\n]\n"
    if options.parse_args().check:
        if file.read_text() != text:
            raise SystemExit("Summit list differs from the survey")
    else:
        file.write_text(text)
    print(len(data), "summits")
