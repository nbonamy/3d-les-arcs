# 3D Les Arcs

[Play locally](http://127.0.0.1:4196/) on skis or snowboard. **Explore** connects Arc 1600, Arc 1800, Arc 1950 and Arc 2000, Villaroger and Peisey-Vallandry. Pick any of 52 lift tops and ski the 115 downhill pistes and the Tétras stadium on one continuous mountain.

## Choose a descent

- **Easy start** · [Villards](http://127.0.0.1:4196/?start=villards) puts you on the green Piste des Minis. Look for the giant magnifying glass and wooden ant.
- **Two villages** · [Cachette](http://127.0.0.1:4196/?start=cachette) opens on Belvédère 3. Follow Belvédère 2 and Chantel to Carreley. Ride the chair, then stay on Arpette 3, 2 and 1 and Mont Blanc for an all-blue return.
- **Big descent** · [Aiguille Rouge](http://127.0.0.1:4196/?start=aiguille-rouge) to Villaroger covers about 7.6 km and drops just over 2,000 m. The black summit piste becomes red above the village. Press **E** at the top for the summit walk.
- **Grand tour** · Start at [Cachette](http://127.0.0.1:4196/?start=cachette). Press **L** and choose **Grizzly** under **Lifts**. Follow the guide and board at each prompt to [cross all five sectors](docs/routes.md#grand-tour) in 23.25 km with nine lift rides. Collect a photo in each sector along the way.
- **Parks** · Take the [Snowpark tow](http://127.0.0.1:4196/?start=snowpark) for a lap through SPARK. At [Transarc 2](http://127.0.0.1:4196/?start=transarc-2), press **L** and pick either Boarder 2000 course under **Pistes**.
- **Slalom** · Start at [Charmettoger](http://127.0.0.1:4196/?start=charmettoger) and choose **Stade de slalom Tétras** under **Pistes**. Pass through 14 alternating gates and the finish, then follow Belvédère 1 back to the chair.
- **Against the clock** · Choose [Race, Freeride or Freestyle](docs/competition.md) on La Cachette for 29 gates, an open descent or seven jumps.

## On the snow

Carve with **← →**, brake with **↓**, tap **Space** to jump or hold to tuck. On touchscreens, drag to steer, pull down to brake and use **Jump**. Press **E** or tap the prompt to board. A lift takes you straight to the exit.

Press **L** or tap the guide to open the map. **Route** draws a line to the next boarding point, a piste or lunch. **Teleport** goes straight to the selected spot. **Unvisited** filters the list for your current outing. **C** changes camera and **V** identifies visible summits in clear weather. To walk to the viewpoint, press **E** at Aiguille Rouge. For lunch, take the green run from [Vallandry](http://127.0.0.1:4196/?start=vallandry) to Aux Enfants Terribles.

Look for the ski lessons on Tommelet and at Lac des Combes. Each sector has a surprise skier. Watch the right side of Tuffes for a pair of runaway skis. To ski with a friend, choose **Multiplayer**, create a room and enter its six-character code in the other tab.

Open the Passport with **B** for checklists and clues to 125 stars, 20 side hits and a hidden place in each sector. Ride through gold stars and jump through blue ones. For a side hit, follow the tracks beyond the piste markers and carry enough speed over the bump to land back on the run. For **Double threat**, cover 5 km each on skis and snowboard.

For a photo, press **F**, switch views with **X**, take the shot with **Space** and press **F** to return. Progress and photos stay in this browser. [Export or restore a backup](http://127.0.0.1:4196/passport/).

[Route guide](docs/routes.md) · [Survey and sources](docs/survey.md) · [Artwork](docs/artwork.md) · [Map credits](public/les-arcs/credits.html)

## Run locally

Use Node.js 22.12+ with the local [Snow Sim package](../3d-snow-sim/docs/resort.md) beside this checkout. Repeat the install after changing the simulator. The game includes its mountain data, artwork and fonts. Use a browser with WebGL 2. HDR uses WebGPU when available.

```sh
npm ci --prefer-offline
npm test
npm run build
npm run preview
```

Open [the built game](http://127.0.0.1:4196/) or [Basic mode](http://127.0.0.1:4196/?basic). For development, use `npm run dev` on [port 5196](http://127.0.0.1:5196/).

With the preview running, use `npm run test:browser` in another terminal. Install the pinned browser with `npx playwright install chromium` if needed. The [checks](docs/survey.md#checks) use local mocks for analytics, scores, API calls and sockets. Reports and captures stay under `.check/browser/`.
