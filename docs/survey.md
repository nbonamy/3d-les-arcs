# Les Arcs and Peisey-Vallandry survey

## Coverage

[Les Arcs’ winter plan](https://www.lesarcs-peiseyvallandry.com/en/lifts-opening-slopes-status), its [2026–27 edition](https://downloads.ctfassets.net/4a1jxa5u6hbl/2nNfSpPQn4frYV2WfZtBFX/42d51de4a941266997b5655553555597/PlanPistesLesArcs2027_avec_Legende-HD.pdf) and the [operator bulletin](https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs) determine the names, sectors, chair types and grades. The inventory was checked on 29 December 2026. The game has its own weather and opens every included line.

The [catalog](../public/les-arcs/catalog.json) has a distinct entry for every downhill and slalom row in the five sector tables. The detailed bulletin provides the checklist, even where an overall promotional total differs. Print the current comparison with `python3 tools/bulletin.py .check/listing.html`.

| Sector and inventory | Green | Blue | Red | Black | Total | Lifts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Arc 1600](sectors/arc-1600.md) | 3 | 10 | 5 | 3 | 21 | 10 |
| [Arc 1800](sectors/arc-1800.md) | 3 | 8 | 12 | 0 | 23 | 10 |
| [Arc 1950 and Arc 2000](sectors/arc-2000.md) | 4 | 16 | 9 | 11 | 40 | 18 |
| [Villaroger](sectors/villaroger.md) | 1 | 3 | 2 | 1 | 7 | 4 |
| [Peisey-Vallandry](sectors/peisey-vallandry.md) | 3 | 12 | 8 | 2 | 25 | 10 |
| **Domain** | **14** | **49** | **36** | **17** | **116** | **52** |

The 115 downhill entries and red Tétras stadium account for 544 signed sections. Their centrelines measure **161.53 km** in the game, including alternate branches. The 163 unsigned approaches, traverses and station links cover 17.05 km. The map also includes 3.06 km across the two [Boarder 2000 courses](https://www.lesarcs.com/fr/boardercross) and one shared [SPARK](https://www.lesarcs.com/fr/spark-snowpark-and-summerpark) corridor. These three activity lines count in the ski-day log separately from the Passport. The marked plan locates Boarder 1800 but the available survey does not establish a course through that part of the golf slopes. Lengths describe in-game geometry only.

### Lifts and boarding

Choose a start with `?start=ID`. The sector pages above list the [start IDs](../src/domain.json) and model details. Ten gondola or aerial tram installations, 24 chairs, 12 surface tows, five carpets and the funicular have 52 shared map, queue and Passport identities. The [lift directory](https://www.skiresort.fr/domaine-skiable/les-arcs-peisey-vallandry-paradiski/remontees-mecaniques/) supplements the recorded capacities.

[Stations](../tools/stations.py) specifies each load, downhill departure and first edge. The 57 boarding points include both ends of Funiculaire, Télévillage, Dahu and Cabriolet, and the uphill stop at Les Granges. The terrain and track continue through Montrigon. Its shelter is scenery. A lift action goes directly to the chosen exit. The two panoramic trains are static models.

Boarding positions sit within 26 m of the relevant survey endpoint or intermediate line. Piste ends stop clear of lift machinery. Unsigned connections represent open snow and transfers on foot, including short uphill sections between the funicular and Plan Devin and between Télévillage and the Plan Peisey snow front. They grant no extra piste credit.

### Shared snow

[The foundation](../public/les-arcs/foundation.json) holds 52 nodes used by more than one sector. The complete graph has 479 nodes and 710 edges. Each crossing shares one position and ground height. Signs and photo stamps follow the piste underfoot. For example, Arpette belongs to Arc 1600 and unloads on Arc 1800’s Arpette 3.

| Junction | E | N | Ground | Connection |
| --- | ---: | ---: | ---: | --- |
| `hub/belvedere-arpette` | −826.2 | 963.5 | 2,070 | Belvédère 3 → 2 and Arpette 2 → 1 |
| `hub/453530-0` | −1,410.4 | 257.0 | 1,916 | Belvédère 2 → 1 or Chantel |
| `hub/659ba9-0` | −2,110.0 | −750.5 | 1,861 | Maïtaz from Peisey-Vallandry towards Arc 1800 |
| `hub/arcabulle-top` | 53.2 | −2,131.2 | 2,542 | Col de la Chal and the transfer to Tuffes |
| `hub/89cda7-30` | 2,640.5 | 63.3 | 2,488 | Black Aiguille Rouge → red Aiguille Rouge or Combes |
| `hub/comborciere-top` | 294.1 | 1,797.3 | 2,313 | Comborcière chair → Belvédère 4 |

## From records to pistes

The frozen [survey extract](../public/les-arcs/survey.json) records full OpenSkiMap feature IDs, contributing OpenStreetMap IDs, projected points and archived elevations. The global 21 December 2026 snapshot contains 317 downhill lines, 20 downhill polygons and 48 lift lines with Les Arcs area ID `dec537b602584db89d89ab114a619f1ae356398e`. [The extractor](../tools/extract.py) also selects nearby features geographically, including recent installations and lines with other or missing area tags. Only the [sector manifests](../tools/sectors) nominate lines for the game.

- **Lift selection.** The listed ski area omits the funicular, Pré St Esprit, Villaroger gondola and two beginner carpets present in the global file. The game uses those records. The unlisted Tétras tow and the Vanoise Express crossing to La Plagne have no boarding points here. The Azuré installation uses an estimated axis at the current upper station in Villaroger.
- **Line selection.** The 416 lines comprise 410 operating survey records and six estimates. `approximate` marks the inferred axes for Les Coqs, Stade de slalom Tétras, 1ère Glisse 1800, 1ers Virages 1800, Perdrix and 1ère Glisse Villaroger. Their local evidence and the Azuré references are on the sector pages. The Aiguille Rouge summit walk has a short unmarked game return. Widths, splits between numbered runs and some sign assignments on unnamed fragments are approximate.
- **Assembly.** [The network builder](../tools/network.py) joins adjacent projected vertices from the referenced intervals, splits them at junctions and assigns one owning sector per edge. The only off-survey vertices allowed on signed lines are terminal approaches. The [stable names](../tools/markers.json) retain the original identifiers for key junctions and exits.
- **Passport.** A continuous 100 m earns a piste. Five short practice runs use 65% of the mapped length rounded down to whole metres. The Passport lists the individual distances. Transfers, fragments of a longer descent, hiking approaches and the park lines earn no additional downhill stamps.

## Relief and projection

Coordinates are metres east and north in WGS 84 azimuthal equidistant centred at 6.81° E, 45.57° N. Renderer Z is negative north. [The projection](../src/projection.js) faces across the domain from Bourg-Saint-Maurice. It uses a shallow cylindrical view for the central ridge and compresses the distant valley floor below Les Granges.

[The map builder](../tools/map.js) samples the snow surface, rounds projected coordinates to ten-thousandths from the top left and checks the start pins against the exits. It builds [the overlay](../public/les-arcs/overview.json) and the [start and installation list](../src/domain.json). The [painted underlay](artwork.md) is illustrative. The live position, piste lines and start pins share one projection.

- © IGN, France, retrieved 29 December 2026 under [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). [RGE ALTI](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_RGE-ALTI) level 14 supplies the ground and [MNS](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_MNS-CORREL) level 15 gives canopy estimates from their difference. The 4 m grid spans [−5120, 5632] east and [−3840, 5632] north. Tiles share boundary samples and receive a light Gaussian filter with a standard deviation of 0.74 cells. The median absolute difference at 6,961 archived line and lift vertices is 0.30 m and the 95th percentile is 1.04 m. The largest difference, 6.76 m, is on the unsigned connection `c07ccc`. These values measure alignment with the archive.
- [BD TOPO](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-TOPO) provides roads, named streams, 2,729 simplified building footprints and summit names. After filtering the footprints against the network and scenery, 2,507 background blocks remain alongside the local landmark models. [The 34 summit pins](../src/peaks.json) carry their IGN feature identifiers. [The peak survey](../tools/peaks.py) finds the crest in a 200 m square around each place label. Aiguille Rouge and Aiguille Rousse display their published heights from the winter plan. The [Mont Blanc measurement](https://www.geometre-expert.fr/actualite/quand-les-geometres-experts-mesurent-le-toit-de-leurope-lexcellence-collective-au-service-des-territoires/) is rounded to a metre.
- The wider 32 m and 128 m grids blend into [Copernicus DEM GLO-30](https://doi.org/10.5270/ESA-c5d3d65) beyond the local IGN coverage. Fine summit tiles retain distinct profiles. Mont Blanc uses the cross-border surface. See the [credits and licence notices](../public/les-arcs/credits.html) for the applicable Copernicus notice.

## Reproduce the inputs

The local game builds directly from `public/les-arcs` and `src`. For an offline network check use `python3 tools/network.py --check` and `node tools/map.js --check`. The [data tools](../tools/sources.py) consult their disk caches first. Place raw downloads in ignored `.check/`. The IGN sources use Géoplateforme WMTS and WFS. The horizon uses the public Copernicus DEM bucket.

The extractor reads [runs](https://tiles.openskimap.org/geojson/runs.geojson) and [lifts](https://tiles.openskimap.org/geojson/lifts.geojson) as gzipped GeoJSON with one feature per line. Save both under `.check/tour/`. For a new snapshot, preserve the original archives and compare IDs, vertex indices, operating status and directions against the current winter plan.

| Cached file | SHA-256 of the supplied gzip |
| --- | --- |
| `runs.geojson.gz` | `cf773f1cd4a4f9c28d7e3bf5d49f4e32b55c0c0d1213eed668c9a406b3474f6c` |
| `lifts.geojson.gz` | `c64bc0546b7f1e417ad3dc710c2f2e4cf7e82cb0afe7dbda18f30965c157a2fc` |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [OpenSkiMap](https://openskimap.org/). The derived database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The in-game **Map credits** page links to the extract, catalog, geometry, scenery, terrain and building files directly.

With dependencies installed as in the [quick start](../README.md#run-locally), use Python 3.12 and the WebP command-line encoder `cwebp`. The first three commands update the independent bulletin check. To rebuild with the frozen survey, skip `extract.py` and `low-rails.py`, and omit `--refresh`.

```sh
mkdir -p .check/tour
curl -fsSL 'https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs' -o .check/listing.html
python3 tools/bulletin.py .check/listing.html
uv venv --python 3.12 .check/venv
uv pip install --python .check/venv/bin/python -r tools/requirements.txt
. .check/venv/bin/activate
python tools/extract.py
python tools/network.py --refresh
python tools/sectors/low-rails.py
python tools/peaks.py
python tools/valley.py
python tools/terrain.py
python tools/relief.py
node tools/tour/bake.js
npm run map
npm test
npm run build
```

## Checks

- `npm test` checks the geometry, grades, map projection, transfer directions, station approaches, scenery, traffic and activities. Steering tests use the shared simulation from lift exits with skis and snowboard. They obtain every piste and lift stamp, collect every star, visit the hidden locations, clear the stadium and land all 20 side hits.
- Run `npm run preview` and then `npm run test:browser` in a second terminal. The suite drives Chromium with keyboard and touch events. It reads the rider’s position and day log without changing the course, speed or position. The [Grand tour](routes.md#grand-tour) uses one map selection, nine lift actions and a photo in each sector. Short loops exercise alternate crossings and the two-ride badge. Separate checks cover every map start, both directions on the valley and village transfers, lunch, the summit, three park jumps, all 14 Tétras gates and the return to Charmettoger, the [three competition modes](competition.md), phone layout and Passport backup. Two tabs share a local multiplayer room through the built-in SharedWorker.
- Run `node tests/browser/grand-tour.js` for the snowboard trip from a blank Passport in Basic mode. It checks the nine boarding stamps, all five photographs and the Grand tour badge in a single outing.
- For a second touch check on WebKit, install it with `npx playwright install webkit` and run `node tests/browser/webkit.js` against the same preview. Ride down to Bourg-Saint-Maurice and back, order tartiflette, rejoin Forêt 2 and open the Passport.
- The browser harness stubs analytics, sockets, scores and server calls. It fails on unexpected external requests. Screenshots and `result.json` stay in `.check/browser/`.
