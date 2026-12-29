# Villaroger

## From Le Pré to Arc 2000

- Take the ten-seat Villaroger gondola at Le Pré. Its upper station is also available as `?start=villaroger`. The four timber picnic cabins stand just above the landing.
- Take the short link toward Droset and board the four-seat chair. From its upper station follow blue Réservoir. Turn onto Marais for Lanchettes or follow Chalets to Varet. From Varet, take the cable car to reach the [high sector](arc-2000.md).
- To stay on this side of the mountain, choose Les Lys from the gondola. The trail shares sections with Aiguille Rouge. The split near Le Solliet offers the winding Les Lys, the red Aiguille Rouge and the black Solliet. For Le Planay, follow Les Lys to Sollières, then take the unlabelled Pré return to the gondola.
- For a short beginner loop, choose `?start=fil-azure`, follow 1ère Glisse Villaroger and take the Azuré tow back up.

## Ski area and survey

The [2026–27 plan](https://downloads.ctfassets.net/4a1jxa5u6hbl/2nNfSpPQn4frYV2WfZtBFX/42d51de4a941266997b5655553555597/PlanPistesLesArcs2027_avec_Legende-HD.pdf) and [operating bulletin](https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs) determine the seven downhill names and four lifts in the [sector manifest](../../tools/sectors/villaroger.json), checked on 29 December 2026.

| Grade | Runs |
| --- | --- |
| Green | 1ère Glisse Villaroger |
| Blue | Les Lys, Rhonaz, Villaroger |
| Red | Aiguille Rouge, Sollières |
| Black | Solliet |

[OpenSkiMap](https://openskimap.org/) supplies the mapped lines. The red Aiguille Rouge starts near Lanchettes and joins the black upper section at the Combes junction. Les Lys and Aiguille Rouge share some snow. The survey labels `163ade` as blue and `3683b0` as red, both with the two names. Each shared section has one playable label. Sollières passes Le Planay. The [municipal village guide](https://villaroger.fr/patrimoine-et-nature/les-villages/) identifies the Pré return. [Way 1084248522](https://www.openstreetmap.org/way/1084248522) and [way 1084248521](https://www.openstreetmap.org/way/1084248521) form part of that route. It remains a link because the operator groups the downhill runs under the seven names above.

The [Villaroger gondola](https://www.poma.net/realisation/villaroger/) follows [way 1372011632](https://www.openstreetmap.org/way/1372011632) from the global geographic survey. This single installation replaces the former lower chairs. Droset is a [fixed four-seat chair](https://www.skiresort.fr/domaine-skiable/les-arcs-peisey-vallandry-paradiski/remontees-mecaniques/). Rhonaz is a single platter. The game uses the current bulletin’s rope tow classification for Azuré.

### Azuré and 1ère Glisse

The tow and green have **approximate geometry**. The [environmental assessment, pages 6–7](https://www.mrae.developpement-durable.gouv.fr/IMG/pdf/230214_apara21_villaroger_73.pdf#page=6) places a 4,700 m² beginner area and an approximately 35 m conveyor at the upper gondola terminal, with removal of the earlier Tétras tow. The [subsequent planning report](https://www.mrae.developpement-durable.gouv.fr/IMG/pdf/240212-ap1645-tcvillaroger_urba_pre_villaroger_73_v_finale.pdf#page=5) also describes the beginner area. The operating bulletin gives the installed lift type. Neither a surveyed tow axis nor a separate beginner centreline appears in the source line archive.

The [mapped piste boundary](https://www.openstreetmap.org/way/612010235), [red centreline](https://www.openstreetmap.org/way/819545406), upper-terminal plan and terrain grid constrain the local coordinates in `extra`. The model places the tow along the west side of this snowfield over roughly 36 m. The green covers about 58.5 m including the runout to the shared loading area. It drops about 13 m on the game terrain. Only the part served by the tow is marked beginner. Its upper end sits 12.6 m beside the tow’s upper terminal. The position and slope are game approximations.

## Village scenery

The [four picnic cabins](https://www.lesarcs.com/fr/les-cabanes-de-villaroger) sit on separate supports above the upper gondola station. Their placement is offset about 22 m from the operator’s location pin for clearance. The terrace and farm buildings above the forêt follow [Le Solliet and La Ferme](https://villaroger.fr/restaurants/). The stone bases, timber upper floors, chapels and village rooflines draw on the [municipal gallery](https://villaroger.fr/patrimoine-et-nature/les-villages/).

The [site inventory](../../public/les-arcs/sectors/villaroger/scenery.json) uses original [procedural models](../../src/sectors/villaroger/models.js). Footprints and bearings use OpenStreetMap ways 175915905, 175916643, 175916520, 1421376116, 175916587, 175917015, 1238115636, 1238115637, 1197112237, 460053057, 1445270092, 1238115635, 175916841, 175916881, 175916775, 175916767, 175916089 and 175915876. Some façades and footprints are shortened or shifted to clear travel corridors. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Terrain © IGN France, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). See [data credits](../../public/les-arcs/credits.html).

Run `node --test tests/villaroger/scenery.test.js` to check clearances, the individual cabin floors and Le Solliet’s position.
