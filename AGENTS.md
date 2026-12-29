# Les Arcs

Own the Les Arcs resort package and integration. [The resort brief](RESORT.md) gives the scope, references and first playable check.

- Keep area identity, local data, imagery, model builders, activities and badges here. Use the public modules from `@nbonamy/3d-snow-sim`. Its [resort contract](../3d-snow-sim/docs/resort.md) and [fixture](../3d-snow-sim/tests/mountain.js) cover the inputs. The sister resort is a read-only reference.
- Snow Sim owns game rules, input orchestration, scene assembly, lifts, navigation, crowds, Passport, multiplayer and their UI. Take shared requests to the 3D Snow Sim owner. The 3D Snow Engine owner handles ski physics, models, audio, weather, camera and snow rendering. The generic 3D owner handles the renderer.
- Run `npm ci` here with the local simulator on disk. `.npmrc` packs its current files. Refresh after simulator changes. Keep both engine pins as full Git HTTPS revisions. Use `npm run dev` on loopback port 5196, `npm run build` and `npm run preview` on port 4196. Keep tests and generated notes local. Mock analytics and shared services in browser checks.
- Configure a separate game ID and storage prefix, `les-arcs`. Preserve skis and snowboard as the two rides. Keep models, place names, trails, badge IDs and saves independent from other games.
- Work on main. Keep raw caches in ignored `.check/` and document reproducible inputs, attribution and licenses. No private infrastructure details in this repo.
