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


LIFTS = {
    'TRAM': 'cable_car', 'CABRIOLET_GONDOLA': 'cable_car', 'GONDOLA': 'gondola',
    'DETACHABLE_CHAIRLIFT': 'detachable', 'DETACHABLE_BUBBLE_CHAIRLIFT': 'detachable',
    'CHAIRLIFT': 'fixed', 'SURFACE_LIFT': 'surface', 'ROPE_TOW': 'rope_tow',
    'MAGIC_CARPET': 'magic_carpet', 'FUNICULAR': 'funicular',
}


def check(page):
    from collections import Counter

    catalog = json.loads(Path('public/les-arcs/catalog.json').read_text())
    published, available = Counter(), Counter()
    parks = set()
    areas = set(map(key, catalog['sectors'].values()))
    for sector, name, kind in inventory(page):
        if sector == 'ESPACESLUDIQUES':
            parks.add((name, kind))
        if sector not in areas:
            continue
        if kind.startswith(('DOWNHILL_SKIING_', 'SLALOM_STADIUM_')):
            category = kind.split('_')[-1].lower()
        elif kind in LIFTS:
            category = LIFTS[kind]
        else:
            raise ValueError(f'Check unexpected bulletin category {sector} {name} {kind}')
        published[sector, name, category] += 1
    for id, sector in catalog['sectors'].items():
        pack = json.loads((Path(__file__).parent / 'sectors' / (id + '.json')).read_text())
        for group in ('pistes', 'lifts'):
            for ref in pack[group]:
                row = catalog[group][id + '/' + ref['id']]
                name = ref.get('bulletin', row['name'])
                if group == 'pistes':
                    category = row['colour']
                elif row['type'] == 'chair_lift':
                    category = 'fixed' if row['fixed'] else 'detachable'
                elif row['type'] in ('platter', 'drag_lift'):
                    category = 'surface'
                else:
                    category = row['type']
                available[key(sector), key(name), category] += 1
    if published != available:
        raise SystemExit(f'Only in bulletin {published - available}\nOnly in game {available - published}')
    # Each park route has a published activity and grade. SPARK has one
    # mapped corridor, though the bulletin gives separate statuses by colour.
    for row in catalog['mapPistes'].values():
        name, grade = key(row['name']), row['colour'].upper()
        kind = 'BOARDERCROSS_' + grade
        if name == 'SPARK':
            name = 'SPARKLIGNEROUGE'
            kind = 'SNOWPARK_' + grade
        if (name, kind) not in parks:
            raise SystemExit(f'Check park activity {name} {kind}')
    print(len(catalog['pistes']), 'pistes and', len(catalog['lifts']), 'lifts match across', len(areas), 'sectors.')


if __name__ == '__main__':
    check(Path(sys.argv[1]).read_text(encoding='utf-8'))
