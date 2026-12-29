# Les Arcs

Ski or snowboard between Arc 1600 and Arc 1800 on one continuous mountain. Choose from four lift exits and explore sections of 13 named pistes. The [map credits](public/les-arcs/credits.html) identify the sources. Use the operator’s maps and signs for real-world skiing.

## Ride the loop

Open the [local preview](http://127.0.0.1:4196/), choose **Cachette** on the map, pick a ride and press **Drop in**. The orange marker is your start. The guide at top left points to the next lift.

1. **Arc 1600 → Arc 1800, about 2.6 km.** Follow blue Belvédère 3. At 2,070 m take the left branch straight onto Belvédère 2. Bear right past the Arpette chair, brake for the hairpin and follow Chantel towards the buildings. When **Take Carreley** appears, press **E** or tap the prompt. You land on Arpette 3 at 2,383 m.
2. **Arc 1800 → Arc 1600, about 3.8 km.** Brake for the sharp right onto red Col des Frettes. Stay on that red through the next crossing. Take the right arms for Arpette 2 and Arpette 1. Turn left onto red Cachette at about 1,895 m. Blue Mont Blanc carries you into the snow front. Pick the left queue and press **E** at **Take Cachette**. You’re back on Belvédère 3 at 2,171 m.

**All-blue return, about 5.5 km.** From [Carreley](http://127.0.0.1:4196/?start=carreley), keep left on Arpette 3 at the Col des Frettes turn. Take the right hairpin at 2,300 m, then keep right through the crossings for Arpette 2 and 1. Pass the red Cachette turn on your left, carry on to Mont Blanc and choose the left queue. Follow step 1 to return to Carreley.

**Ridge loop.** Start at [Mont-Blanc](http://127.0.0.1:4196/?start=mont-blanc). Pin Arpette on the lift map with **L**. Follow the Belvédère blues, then keep left at the Arpette queue. After boarding, pin Mont-Blanc. Bear right twice to take red Clair Blanc. Follow Arpette 2 and 1, stay blue and take the right queue at the snow front.

## Controls and Passport

- Carve with **← →**, brake with **↓**, tap **Space** to jump or hold to tuck. On touchscreens, drag to steer, pull down to brake and use **Jump**.
- **L** opens the live map. Pin a lift or piste for directions. **E** boards only when a lift prompt appears. **V** opens the mountain panorama and **C** changes camera.
- For **Deux Arcs**, board Cachette and Carreley and take one photo in each sector. Try **F** at each exit, **X** to flip, **Space** for the shutter and **F** to resume. **B** opens the Passport and its missing-place lists.
- Find ten stars and two secret places. For **Double threat**, ride at least 5 km on skis and 5 km on a snowboard. Progress and photos stay in this browser. [Export or restore a backup](http://127.0.0.1:4196/passport/).

## Run locally

Use a current Node.js with npm and the local [Snow Sim package](../3d-snow-sim/docs/resort.md) alongside this checkout. `npm ci` packs its current files. Repeat it after shared simulator changes. Runtime imagery, fonts and mountain data are included.

```sh
npm ci --prefer-offline
npm test
npm run build
npm run preview
```

With the preview running on port 4196, run `npm run test:browser` in another terminal. Install the pinned Playwright browser with `npx playwright install chromium` if needed. Use `npm run dev` for [development](http://127.0.0.1:5196/). Add `?basic` for [Basic rendering](http://127.0.0.1:4196/?basic) or choose a start with `?start=arpette`.

The browser check rides the three loops above using Chromium, keyboard events and an accelerated test clock. It exercises the map, lift prompts, signs, photos, backup, a Basic snowboard lap and a 390 × 844 touch layout. Analytics, scores, API calls and sockets are intercepted. Off-site requests fail the check. Reports and captures go to `.check/browser/`.

See [Survey and connections](docs/survey.md) for geography, source access, checks and extension points. [Artwork](docs/artwork.md) lists the original illustrations, model sources and generation prompts.
