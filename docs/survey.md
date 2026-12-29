# Arc 1600 and Arc 1800 survey

## Coverage

[Les Arcs’ winter plan](https://www.lesarcs-peiseyvallandry.com/en/lifts-opening-slopes-status), its [2026–27 edition](https://downloads.ctfassets.net/4a1jxa5u6hbl/2nNfSpPQn4frYV2WfZtBFX/42d51de4a941266997b5655553555597/PlanPistesLesArcs2027_avec_Legende-HD.pdf) and the [operator bulletin](https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs) determine the names, sectors, chair types and grades. The inventory was checked on 29 December 2026. The game has its own weather and opens every included line.

The [catalog](../public/les-arcs/catalog.json) counts each playable name once. Seven blues, five reds and one black cover 17.78 km of marked edge geometry, including branches. Some pistes are playable in part. The lengths describe this network and have no bearing on the operator's published totals.

| Sector | Reachable terrain | Limits |
| --- | --- | --- |
| [Arc 1600](../public/les-arcs/sectors/arc-1600/network.json) | Belvédère 3, Arpette 1, Mont Blanc, Cachette, Clair Blanc and Fond Blanc | Mont-Blanc and Cachette exits to the Arpette crossing, forest below the crossing to Plan Devin, plus the two steep lines from the Arpette ridge |
| [Arc 1800](../public/les-arcs/sectors/arc-1800/network.json) | Belvédère 2, Chantel, Arpette 2 and 3, Col des Frettes, Froide Fontaine and Carreley | Belvédère from the crossing to Chantel and the Carreley queue, plus the ridge and western slopes back to the crossing or Arpette chair |

### Lift exits

Use the start ID in `?start=ID`. The table gives ground elevations at the boarding target and the safe downhill start in metres. The surveyed cable endpoints are separate. Chair capacities come from the lift records and [lift inventory](https://www.skiresort.fr/domaine-skiable/les-arcs-peisey-vallandry-paradiski/remontees-mecaniques/). All four are detachable.

| Start ID | Lift ID | Seats | Load → exit | Departure edge | Distance from cable ends, load / exit |
| --- | --- | ---: | --- | --- | --- |
| `cachette` | `arc-1600/ts-cachette` | 4 | 1,623 → 2,171 | `arc-1600/belvedere` | 24 / 30 m |
| `mont-blanc` | `arc-1600/ts-mont-blanc` | 6 | 1,628 → 2,270 | `arc-1600/mont-blanc-exit` | 15 / 39 m |
| `arpette` | `arc-1600/ts-arpette` | 6 | 2,027 → 2,413 | `arc-1800/arpette-exit` | 17 / 30 m |
| `carreley` | `arc-1800/ts-carreley` | 6 | 1,794 → 2,383 | `arc-1800/carreley-exit` | 20 / 31 m |

The operator assigns the Arpette chair to Arc 1600 and Arpette 3 to Arc 1800. The sign and photo sector follow the piste underfoot. Carreley and Cachette are each both a chair name and a red piste. Use the **Lifts** tab to pin either chair. Prompts can appear a few metres before the load target.

### Shared snow

[foundation.json](../public/les-arcs/foundation.json) owns the junctions. Positions are metres east and north. Each sector uses the same nodes and terrain samples, including on approaches from opposite directions.

| Shared node | E | N | Height | Connection |
| --- | ---: | ---: | ---: | --- |
| `hub/belvedere-arpette` | −826.2 | 963.5 | 2,070 | Belvédère 3 → 2 and Arpette 2 → 1 at one surveyed vertex |
| `hub/arpette-junction` | −1,082.2 | 577.7 | 2,028 | Belvédère, the western Arpette branch and Froide Fontaine converge above the queue |
| `hub/arpette-load` | −1,093 | 536 | 2,027 | Arpette approach to chair |
| `hub/arpette-top` | 125.6 | 235.1 | 2,413 | Chair to Arpette 3 |
| `hub/fond-blanc` | 137.3 | 212.4 | 2,413 | Black Fond Blanc turn |
| `hub/clair-blanc` | 78.2 | 150.7 | 2,406 | Red Clair Blanc turn |
| `hub/arpette-2` | −244 | 577.9 | 2,214 | Clair Blanc returns to Arpette |

## From survey records to pistes

The frozen [survey extract](../public/les-arcs/survey.json) contains the full OpenSkiMap feature IDs, contributing OpenStreetMap IDs, projected points and recorded elevations. The global 21 December 2026 snapshot contains 317 downhill lines, 20 downhill polygons and 48 lift lines with Les Arcs area ID `dec537b602584db89d89ab114a619f1ae356398e`. [The extractor](../tools/survey.py) keeps 23 lines and four chairs with operating status. It rejects missing, ambiguous or resized records. Retired or superseded alignments get no extra name or boarding point. An unselected line outside the connected slice is simply out of scope. Area polygons are useful for checking the width of a snow front.

- **Every marked segment** follows a directed adjacent pair from the selected records. The 39 marked edges contain 547 such pairs. The four short unmarked approaches (24–71 m) keep the last sign and grade. Piste widths are estimates in metres.
- **Belvédère** uses `a1f373` from vertex 19 and part of `7e4ac7`. Vertex 95 equals Arpette `47503c` vertex 63, where the 3/2 and 2/1 labels change. The upland section above Mont-Blanc and the continuation beyond Chantel are outside this slice. Breaks between printed numbers are approximate where the centreline only gives a family name.
- **Arpette** uses the ridge, hairpin alternatives and lower branches of the same family. The split between 3 and 2 is at Clair Blanc’s return. The short unlabelled surveyed Carreley departure `de12c5` leads directly onto Arpette 3 and carries its sign. The two Col des Frettes records form one red. The Carreley red rejoins Froide Fontaine before the lower junction.
- **Mont Blanc** joins `7a2c1f` and `740757`. [Pierre Blanche 2](https://www.lesarcs.com/en/ski-touring-course-arc-1600-la-pierre-blanche-2) is a touring ascent with a Mont Blanc descent. It earns no second downhill stamp. The two queues separate on the Plan Devin apron. The Mont-Blanc lane stays within the groomed polygon `c187c0`. Cachette stops short of its terminal. The other approaches use parts of `a069c0` and `d70c6d`, with lateral clearance for passing traffic at Arpette.
- **Fond Blanc** combines `03e232`, `1b5fe3` and the short easier runout `695e5d`. The operator lists one black. The label changes to red Clair Blanc at their junction.

## Relief and projection

Use WGS 84 azimuthal equidistant centred at 6.81° E, 45.57° N. Renderer Z is negative north. [The projection](../src/projection.js) faces southeast. With `e,n` in metres and elevation `z`, map coordinates run from the top left to the bottom right.

```text
across = −0.36 e − 0.933 n
depth  =  0.933 e − 0.36 n
u      =  0.65 + across / 4450
v      =  0.29 − (0.50 depth + 0.94 (z − 2100)) / 3000
```

[The map builder](../tools/map.js) samples the actual snow surface and rounds to ten-thousandths. It checks every summit pin against the departure node and rebuilds [overview.json](../public/les-arcs/overview.json). The [painted underlay](artwork.md) compresses distant ridges. The projection of surveyed lines, pins and the live position is shared.

- © IGN, France, retrieved 29 December 2026 under [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). [RGE ALTI](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_RGE-ALTI) level 14 supplies the ground and [MNS](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_MNS-CORREL) level 15 gives canopy estimates from their difference. The 4 m playable grid spans [−3072, 1024] east and [−1024, 3840] north. Tiles share boundary samples and receive a light Gaussian filter with a standard deviation of 0.74 cells. The median absolute difference at 729 recorded line and lift vertices is 0.27 m, the 95th percentile 0.97 m and the largest 1.74 m. These values measure alignment with the archive.
- [BD TOPO](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-TOPO) provides roads, named streams, 305 simplified building footprints and summit names. The game filters the footprints against the network and scenery. The result has 284 background blocks plus local landmark models. [Peak pins](../src/peaks.json) use nearby high points of the relief around the named locations. The [Mont Blanc measurement](https://www.geometre-expert.fr/actualite/quand-les-geometres-experts-mesurent-le-toit-de-leurope-lexcellence-collective-au-service-des-territoires/) is rounded to a metre.
- The wider 32 m and 128 m grids blend into [Copernicus DEM GLO-30](https://doi.org/10.5270/ESA-c5d3d65) beyond the local IGN coverage. Fine summit tiles retain distinct profiles. Mont Blanc uses the cross-border surface. See the [credits and licence notices](../public/les-arcs/credits.html) for the applicable Copernicus notice.

## Reproduce the inputs

The local game builds directly from the files under `public/les-arcs` and `src`. To inspect or extend the survey, use the commands below from the repository root. Keep downloaded inputs in ignored `.check/`. [Source requests](../tools/sources.py) use Géoplateforme WMTS and WFS and the public Copernicus DEM bucket. They use the on-disk cache first.

```sh
mkdir -p .check/tour
curl -fsSL 'https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs' -o .check/listing.html
python3 tools/bulletin.py .check/listing.html
uv venv --python 3.12 .check/venv
uv pip install --python .check/venv/bin/python -r tools/requirements.txt
. .check/venv/bin/activate
python tools/survey.py
python tools/valley.py
python tools/terrain.py
python tools/relief.py
npm run map
npm test
npm run build
```

Only `survey.py` needs the two global archives. Skip that command when using the frozen local extract. To check a new snapshot, download [runs](https://tiles.openskimap.org/geojson/runs.geojson) and [lifts](https://tiles.openskimap.org/geojson/lifts.geojson) as GeoJSON and gzip them under `.check/tour/` with the names below. Preserve the earlier files for comparison. Records change over time, so review all changed IDs, line directions, junction indices and status against the winter plan before replacing the packaged data.

| Cached file | SHA-256 of the supplied gzip |
| --- | --- |
| `runs.geojson.gz` | `cf773f1cd4a4f9c28d7e3bf5d49f4e32b55c0c0d1213eed668c9a406b3474f6c` |
| `lifts.geojson.gz` | `c64bc0546b7f1e417ad3dc710c2f2e4cf7e82cb0afe7dbda18f30965c157a2fc` |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [OpenSkiMap](https://openskimap.org/). The derived database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The in-game **Map credits** page links to the extract, catalog, geometry, scenery, terrain and building files directly.

## Next connections

1. **Arc 2000 via Edelweiss and Bois de l’Ours.** Edelweiss `ab1fff` starts at vertex 6 of `arpette-haut` (−92.1, 27.7). Follow `f18c38`, `69adef`, `fe81de` and `45d1cb` towards the base of chair `a90beb`, whose upper terminal is beside the Arpette ridge. Widen the 4 m terrain eastward and survey the load and exit before adding this loop.
2. **Arc 1800 towards Peisey–Vallandry.** Continue `7e4ac7` beyond Chantel through the Belvédère sections. Check the connections to the two Transarc stages (`7fbe30` and `63ec29`) and the southbound route to Belvédère 1. Extend the southern terrain and redraw the underlay with the new extents.

Keep new crossings in the foundation and give each sector its own network, models, activities and tests. Only count a new piste once it has a continuous downhill approach, a reachable exit and an earnable Passport stamp.
