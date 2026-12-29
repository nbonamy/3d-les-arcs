# Les Arcs on skis and snowboard

Give players one continuous, recognizable [Les Arcs and Peisey-Vallandry domain](https://www.lesarcs.com/fr/que-faire-aux-arcs/activites-dhiver-aux-arcs/ski-snowboard-aux-arcs). Keep La Plagne outside this game. Start at a lift exit, read the terrain, choose a line and follow it into the next sector. Use the same controls, terrain response, camera, weather, HDR and Basic modes, multiplayer, visitors and Passport experience as Serre Che.

## Connected domain

Connect all five operator sectors using current plans, named lifts and measured elevations. Keep the [Grand tour](docs/routes.md#grand-tour) and the shorter returns playable in either riding style without a map jump or reset.

1. Record the sector boundaries, projection, shared crossings, start and lift IDs. Prepare one local elevation grid for the playable domain, one network and a catalog of unique named pistes and lifts. Record how fragments and retired lines were reconciled.
2. Give the player a legible original starting map with lift-top starts and the shared mode and weather controls. Make sure map positions and piste markers agree with the ground. Retain the current piste name and difficulty through approaches, forks and lift signs.
3. At a real boarding area, pressing **E** takes the player straight to a safe, correctly oriented exit. No ride animation. Joining another sector preserves momentum. Put characteristic landmarks and mountain profiles in the right sightlines. Use local artwork and assets with redistribution rights.
4. Add a local Passport challenge with a missing-place checklist and a photo in each sector. Support the two-ride achievement at 5 km each. Only advertise activities, lifts and pistes people can actually reach.
5. Check connectivity, heights, resort IDs, lift approach and departure clearances. Leave a reproducible browser test using actual controls and verifying all five sectors, return routes, labels and lift actions. Verify the built game on loopback, including an alternate ride, phone layout and a Basic run.

## Source material

Use the [official plans and brochures](https://www.lesarcs.com/fr/documentations-brochures) and [lift information](https://www.lesarcs.com/fr/guide-pratique-les-arcs/domaines-et-remontees-mecaniques) as references. Keep third-party maps and photographs out of the shipped files. Verify any ambiguous crossing, category or elevation and document approximations.

The local OpenSkiMap archives in `.check/tour/{runs,lifts}.geojson.gz` contain global data. The Les Arcs area ID in `properties.skiAreas[].properties.id` is `dec537b602584db89d89ab114a619f1ae356398e`. The snapshot contains 317 downhill line records, 20 downhill polygons and 48 lift lines with that ID. A record is a geometry, so check the operator inventory before counting or excluding anything. Keep OpenStreetMap contributor and OpenSkiMap credit, ODbL 1.0 terms and source access for derived data. Use licensed elevation data and credit the survey provider.

## Maintaining the domain

Keep each sector's content, artwork and checks in separate folders, with cross-sector links and IDs centrally defined. Check the [survey and sector inventories](docs/survey.md) against each winter’s plans. Aim for long uninterrupted play with recognizable villages, lift types, terrain, weather, landmarks, discoverable routes, local stories and photo opportunities. Document how to start, ride and verify the game and its sector connections.
