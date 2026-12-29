# La Cachette

Select **Race**, **Freeride** or **Freestyle** on the start screen. Each uses the same descent to Arc 1600 on skis or snowboard. The Cachette lift in **Explore** still opens the connected ski area.

| Mode | On the snow |
| --- | --- |
| Freeride | Start on the lip below the chair. Follow the red markers across the lift line, through the Arpette junction and onto the wider Mont Blanc snow front. |
| Race | Pass through 29 pairs of gates. Set up early for the steep wall below Arpette and ease left at the merge. Each missed gate adds two seconds. |
| Freestyle | Look for seven blue-edged kickers. Aim between the flags, hold **G** in the air for a grab and release before landing. |

The start is at **2,158 m** and the arch is at **1,659 m**. The timed line covers **1,574 m** in plan view. A further 100 m of surveyed snow extends below the arch.

## The line

The [2026–27 ski plan](https://downloads.ctfassets.net/4a1jxa5u6hbl/2nNfSpPQn4frYV2WfZtBFX/42d51de4a941266997b5655553555597/PlanPistesLesArcs2027_avec_Legende-HD.pdf) shows the red piste descending to Arc 1600. The game follows [Cachette](https://www.openstreetmap.org/way/156819908) from vertex 5 of `d16e98` to its junction with Mont Blanc. The last 269 m descend the shared snow front along `740757` from vertex 13 to 18. Vertices 19–21 form the runout. Both lines are in the [local survey](../public/les-arcs/survey.json).

The [French Ski Federation's May 2026 register, pages 37–38](https://ffs.fr/app/uploads/FFSreg-pistesA.pdf#page=37) lists separate Cachette giant slalom and slalom courses with finishes at 1,917 m and 1,659 m. The game combines the upper and lower terrain into one continuous descent to the lower finish elevation. The arch, gates, nets and freestyle kickers are game layouts. The kickers appear only in Freestyle.

The [course settings](../src/tour/runs.js) follow the 38 m and 42 m Cachette corridors and the 43 m snow front used in Explore. The two nearest [Cachette chair](https://www.openstreetmap.org/way/15220106) supports are padded obstacles. Mont-Blanc, Combettes, Clocheret, Vezaille and Tommelet also use surveyed lift lines. Snow Sim places conifers from the canopy mask and simplified chalet groups near Arc 1600 and Bourg-Saint-Maurice. Their positions within each cluster are illustrative.

## Local data and checks

The [course builder](../tools/tour/bake.js) takes the [shared terrain](survey.md), village coordinates and surveyed paths. It retains the original elevation samples, rounds sharp changes of direction over short distances and samples 420 cross-sections. Its 4 m terrain tiles cover the course and nearby lifts. The 32 m and 128 m grids provide the valley and surrounding peaks. A signed snow mask clears the surrounding pistes, and the [relief generator](../tools/tour/relief.js) shades the same elevation and canopy data for the classic camera. Both files live in [the public course directory](../public/les-arcs/tour/).

From the repository root with the shared resort assets and `cwebp` available, run

```sh
node tools/tour/bake.js
npm run map
node --test tests/tour/cachette.test.js
```

The [map overlay](../tools/tour/map.js) samples the rendered line up to the arch. The tests compare it with the start marker and check the course against the survey. A [keyboard controller](../tests/tour/controller.js) steers for both rides in all three modes using only turn and grab inputs. It checks full gate clearance and a scored landing from every kicker.

[OpenSkiMap](https://openskimap.org/) data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Terrain and canopy © IGN France, [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). The [data credits](../public/les-arcs/credits.html) include the Copernicus DEM attribution for the outer horizon.
