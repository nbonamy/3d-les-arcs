# Peisey-Vallandry

## Three ways to ski this sector

- **Vallandry and the forest.** Start at `?start=vallandry`. Keep to 1ère Glisse past the museum. About 180 m from the start the green meets Forêt 2 at Aux Enfants Terribles. Stop there for lunch or follow Forêt 2 through the cone shelters. Below Derby, continue on Forêt 1 to return to the Vallandry gondola. Staying on the two Forêt pistes gives a 6.3 km descent including the green approach.
- **Across to Arc 1800.** Start at `?start=derby`. Follow Renard and take Traversée 3 to the Transarc middle station. For the blue return to Derby follow the short link toward Blanche Murée, then Charmettoger and Plan Bois.
- **The 2300 chair.** Start at `?start=2300`. Take blue Grive past the observation deck to ride the fixed four-seat chair again. Red Perdrix uses the other side of the installation. Further down, the Télévillage gondola connects Le Villaret and Plan Peisey in both directions. Its valley station has no downhill run.

## Ski area and survey

The [2026–27 winter plan](https://downloads.ctfassets.net/4a1jxa5u6hbl/2nNfSpPQn4frYV2WfZtBFX/42d51de4a941266997b5655553555597/PlanPistesLesArcs2027_avec_Legende-HD.pdf) and [operator bulletin](https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs) determine the 25 downhill entries and ten public ski lifts in the [sector manifest](../../tools/sectors/peisey-vallandry.json). The inventory was checked on 29 December 2026.

| Grade | Runs |
| --- | --- |
| Green | 1ère Glisse Vallandry, 1ers Virages Vallandry, Cabri |
| Blue | Barmont, Belvédère 1, Forêt 1 and 2, Grive, Maïtaz, Parchey, Plan Bois, Poney, Renard, Rhodos, Traversée 3 |
| Red | Aigle, Belette, Combe, Morey, Myrtilles, Ours, Ourson, Perdrix |
| Black | Bosses, Écureuils |

[OpenSkiMap](https://openskimap.org/) supplies the source lines and capacities. The [operator's bulletin](https://bulletinv3.lumiplan.pro/bulletin.php?isSoir=false&lang=fr&station=les-arcs) distinguishes detachable from fixed chairs. [Télévillage](https://www.peisey-vallandry.com/telecabine-televillage.html) and Vallandry have ten-seat gondolas. Derby, Grizzly and Peisey use detachable six-seat chairs. The 2300 and Parchey use fixed four-seat chairs. Cabri and Premiers Virages are single platters. The [Vallandry beginner area](https://www.peisey-vallandry.com/les-espaces-de-progression.html) also has a [conveyor](https://www.openstreetmap.org/way/1150711147). The normalised name of the Premiers Virages platter corresponds to the bulletin's `1ER VIRAGES`.

### Reading the line references

Each six-character key identifies an entry in the [shared survey](../../public/les-arcs/survey.json). A range includes both numbered vertices. A piste may contain several surveyed branches. [The network](../../public/les-arcs/sectors/peisey-vallandry/network.json) splits those branches at their junctions. For the input archives, coordinate system and terrain generation see the [survey notes](../survey.md).

| Place | Interpretation |
| --- | --- |
| Arc 1800 crossing | Belvédère changes from 2 to 1 at `7e4ac7[5]`. The Peisey section of Maïtaz uses `c57449` and `eeb537` before the Arc 1800 continuation. Traversée 3 includes the surveyed Accès Transarc approach. |
| Vallandry | Forêt 2 descends to Derby and Forêt 1 continues below it. The two green practice lanes use the [carpet corridor](https://www.openstreetmap.org/way/1150711149), [summit apron](https://www.openstreetmap.org/way/819113268) and [Premiers Virages](https://www.openstreetmap.org/way/53224369). |
| Plan Peisey | The local names Poney and Parchey divide the surveyed Poney and Retour Plan Peisey branches at `9ce641[8]`. The fork assignment follows the printed plan. [Stade Slalom Peisey](https://www.openstreetmap.org/way/770747421) is connecting snow outside the bulletin count. |
| Perdrix | The red run appears on the plan and bulletin. Its centreline is an estimate on the open slope north of 2300. It connects a vertex on [the upper link](https://www.openstreetmap.org/way/48067402) at `79666f[2]` to the [chair](https://www.openstreetmap.org/way/48064388) at `1667d5[0]`. [Grive](https://www.openstreetmap.org/way/42838056) runs south of the cable. The source entry `pv-perdrix` retains all estimated vertices and the game offsets the last point to the loading area. |

The Perdrix alignment was checked against [IGN orthophotography](https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX=994782,6501181,995759,6501825&WIDTH=1368&HEIGHT=902&FORMAT=image/jpeg) and [RGE ALTI](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_RGE-ALTI). It descends about 170 m in 690 m of modelled horizontal distance. The game map is for play only.

## Landmarks and lunch

[Original models](../../src/sectors/peisey-vallandry/models.js) use the local [site placements](../../public/les-arcs/sectors/peisey-vallandry/scenery.json) and [lunch configuration](../../src/sectors/peisey-vallandry/lunch.js). Visitor photographs and the printed plan serve as references only. The models simplify rooflines and adapt their foundations and positions to the ski lanes and rendered terrain.

- The glazed wing beside the Vallandry terminal represents the [museum and terrace](https://www.peisey-vallandry.com/la-terrasse-panoramique-de-vallandry.html) near [the visitor pin](https://www.openstreetmap.org/node/11633722895). [Balcon sur la Vanoise](https://www.peisey-vallandry.com/balcon-sur-la-vanoise.html) uses the visitor office position at 45.547869° N, 6.788646° E. The [Mélèza forest](https://www.lesarcs-peiseyvallandry.com/fr/foret-de-meleza) has cone shelters at illustrative positions along Forêt 2, inspired by the [winter family area](https://www.peisey-vallandry.com/les-nouveautes-2026-2027.html).
- [Aux Enfants Terribles](https://www.peisey-vallandry.com/restaurant/aux-enfants-terribles.html) has a ski-accessible terrace beside the summit station. The chalet is about 4 m southwest of its [footprint centre](https://www.openstreetmap.org/way/48067360). The six dishes are a game selection based on [reported dishes at the restaurant](https://www.sluurpy.fr/les-arcs/restaurant/2036565/aux-enfants-terribles) and the [local dining guide](https://peisey-info.com/restaurants-de-peisey-vallandry-nancroix/). The restaurant sets its own daily menu.
- Other terrace references include [Blanche Murée](https://www.peisey-vallandry.com/restaurant/blanche-muree.html), [Les 3 Saveurs](https://www.peisey-vallandry.com/restaurant/les-3-saveurs.html), [La Fragola di Neve](https://www.peisey-vallandry.com/restaurant/la-fragola-di-neve.html), [Le Kitz](https://www.inauvergnerhonealpes.com/en/files/le-kitz/) and [Le Mont-Blanc](https://www.peisey-vallandry.com/restaurant/le-mont-blanc.html). The Savoyard valley silhouettes follow [Sainte-Trinité](https://www.peisey-vallandry.com/site-et-monument-historiques/eglise-de-la-sainte-trinite-a-peisey.html) and [Chapelle Saint-Pierre](https://www.peisey-vallandry.com/site-et-monument-historiques/chapelle-saint-pierre-au-villaret.html).

Footprints and bearings use IGN [BD TOPO](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-TOPO) and OpenStreetMap ways 1221513522, 220870972, 48067360, 236441299, 1221957810, 771597868, 186247434, 184940160, 189684228, 189684269, 430185463, 184940175, 1193385044, 184944698 and 184940042. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). © IGN France, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). See the [data credits](../../public/les-arcs/credits.html).

Run `node --test tests/peisey-vallandry/scenery.test.js` to check rendered clearances, piste sightlines, mesh budgets, both restaurant approaches and the seated view.
