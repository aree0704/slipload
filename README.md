# SLIPLOAD: freight flying where loose cargo slides in hard turns, moving the CG so she pulls and stalls sooner - 26 sorties in 11 types, 4 stages, 4 airframes, 6 refits, 34 feats

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/aree0704/slipload/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/aree0704/slipload/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Loose freight slides when you bank or pitch hard: the centre of gravity moves, and the aircraft pulls, trims and stalls differently.**

SLIPLOAD is a bush-freight flying game in stylised low-poly 3D. You fly freight for Pelican Post Air Freight, and Odalys at Pelican Base dispatches you over four stages: a red-rock river canyon, a reef coast, an alpine valley and farmland downs. The standard freight net holds crates up to about 24 degrees of bank. Liquid loads can slosh too. Turn harder, pull hard or land firmly, and the freight slides. The HUD tracks the resulting changes in flight.

- The load diagram shows where the freight moved. The aircraft label shows the resulting CG offset in centimetres.
- Roll pull includes the effect of any wing damage ("PULLS LEFT 12.5 DEG/S").
- Pitch trim reveals a nose-heavy or tail-heavy load.
- The stall readout includes the increase over the clean aircraft ("STALL 66 KT (+12)").
- The load panel also reports mass and best climb rate.

In chase view the Dunlin’s cutaway bay shows the actual load. The strapped crates slide and tilt as the cargo moves, and disappear as you drop them. A diamond tracks the CG on the fuselage with a magnified arrow from neutral. Its label reports the total pull and stall penalty, including any damage.

You can fly the load back by banking gently the other way, land to re-lash it, or answer a timed **decision card**.

## The signature rule and the decisions

- **Shifting cargo** (`game/src/flight/cargo-shift.js`, `handling-modifiers.js`): every step, the sideways push on the load comes from bank, roll rate and sideslip, and the fore-aft push from pitch and g. While that push is bigger than the net's grip, the crates slide toward the CG limits. Every step also recomputes these from the load and the damage: mass, CG offset, roll pull, trim shift, pitch stability, roll authority, lift factor, stall angle, stall speed and best climb.
- **Decision cards** (`game/src/decisions/`) appear above the mission progress. Press 1 or 2 or click a numbered choice. Each row previews the outcome using current flight data. If time runs out, the marked default takes effect.
  - *Load has shifted*: jettison crates (points lost per crate, CG moves back toward centre) or press on with the load shifted (objective points x1.5 while it stays shifted).
  - *Low fuel or damage*: divert to the nearest compatible strip (keep x0.7 of the score on a full stop there) or press on (+90 if you finish).
- **Damage by part**: engine, left wing, right wing, tail, gear and fuselage. A damaged part changes the handling. For example, "L WING 71% · lift -10% · pulls left" means the aircraft rolls toward the weak wing and stalls that wing first.

## What is in it (true counts)

**26 sorties × 4 airframes = 104 flights** once all ranks and sorties are unlocked. Pick a sortie and any unlocked aircraft in the hangar. Each sortie sets its region and wind. Purchased refits apply automatically.

- **26 sorties in 11 mission types**. Each type has its own rule, its own HUD element and its own scoring, and every one of them carries a load that can shift:
  - *ring course* (4): gates below the rim, round the headland or down the alpine valley, a streak multiplier up to x5, and a speed-band bonus;
  - *air drop* (3): crates onto marked camps; the chutes drift with the wind, and a predicted landing point is drawn;
  - *ferry and land* (4): a glideslope and centreline approach with a PAPI and a scored touchdown, including a 14 kt crosswind;
  - *canyon run* (1): stay under a height ceiling over the river; points per second low, points lost while "seen";
  - *freight shuttle* (2): land and stop to load or deliver crates, so each leg flies at a different weight and stall speed;
  - *water bombing* (3): skim to scoop, then drop on particle fires. The water sloshes at a lower bank than freight, and a wheeled aircraft that touches the water ditches;
  - *sea rescue* (1): swimmers show only by flare within 900 m; rafts must land within 40 m of them;
  - *photo survey* (2): pass each frame inside a box of ground track, height and bank;
  - *crop dusting* (2): boom on over the field lanes at 6 to 26 ft. Coverage is counted per lane, and spray above the band drifts and is wasted; the chemical hopper sloshes and empties as you spray;
  - *engine-out glide* (2): the engine quits; glide reach is computed from the mass and the shift, so jettisoning crates stretches it;
  - *cargo slalom* (2): gates set left and right of the line, flown with a slack net. Each gate pays for how centred the CG is as you pass it, so every turn has to be reversed firmly enough to walk the load back to the middle.
- **4 stages**:
  - Emberfall Canyon: layered strata walls, a turquoise river with sandbars, pines, three airstrips;
  - Corallin Coast: reef shallows from pale to deep blue, surf foam, sea stacks, the Bellwick lighthouse, a harbour town, boats, a water lane;
  - Hollin Valley: a U-shaped alpine valley with a meadow floor, Hollin Lake, the village of Velden, spruce walls, snow on the ridges, a meadow strip and a grass strip on a shelf of the west wall;
  - Marrow Downs: a field patchwork in seven crop colours with rows, hedgerows, farmsteads with barns and silos, a slow river with willows, wind turbines on a chalk ridge, and the grass strip at Coldharbour Farm.
- **4 airframes**, built from named parts (fuselage, wings, struts, tail, propeller, gear or floats, livery stripes, registration letters, cabin glass, nacelles, spray boom):
  - PP-1 Dunlin, a high-wing bush plane;
  - PP-2 Skimmer, a floatplane;
  - PP-3 Twin Heron, a twin with retractable gear;
  - PP-4 Tansy, a duster.
  Each has its own handling numbers. Pilot rank unlocks them.
- **6 refits**, bought with career points. Each changes handling numbers: ratchet straps (the net holds to 32 degrees), long-range tank, vortex generators, a three-blade prop, heavy-duty gear and drooped wingtips.
- **34 feats** in four groups (freight and decisions, flying, mission types, career). There are also bronze, silver and gold medals for each sortie, a pilot rank ladder, and a career saved in `localStorage`.
- **Flight model** (`game/src/flight/`): lift, drag and side force with a soft stall; flaps and gear; engine thrust and RPM; fuel burn; wind with gusts; ground roll, touchdown, bounce and wing scrape. Landings are scored on sink rate, centreline and speed, and crashes state their cause.
- **HUD**:
  - top: the tagline and the count strip;
  - mission progress, streak and distance to the next target;
  - the decision card;
  - load and balance panel with the CG diagram;
  - compass tape, a status callout, and radio lines from Odalys with a portrait drawn in code;
  - minimap and wind;
  - airframe panel with a top-view silhouette, health per part and what each part does to the handling;
  - systems panel;
  - speed and altitude tapes with stall and Vref marks;
  - a bottom instrument panel with six round gauges, RPM, fuel and oil gauges, throttle and flap levers, and annunciator lights;
  - labels pinned in the world: the gate's distance and speed band, the runway number with distance and PAPI, and the predicted touchdown point.
- **Chase and cockpit cameras**. In the cockpit the panel becomes the dashboard.
- **Screens**: title, mission board (stages, sorties with type icons and medals, hangar, refit shop, pilot rank, feats, count strip), pause and debrief.

## Controls

| Keys | Action |
| --- | --- |
| W / S | pitch down / up |
| A / D | roll |
| Q / E | rudder |
| R / F | throttle up / down |
| Z / X | flaps down / up |
| G | gear (twin) |
| B | wheel brakes |
| Space | release a crate (air drop) |
| 1 / 2 or click a choice | answer a decision card |
| C | chase / cockpit camera |
| Esc or P | pause |
| Backspace | restart the sortie |
| Mouse | hold the left button and move for the stick; right button to look around |

## Running it

```
node serve.ts --port 8080      # then open http://localhost:8080
```

The game is plain static files under `game/`. It makes no network request at run time.

- `tools/shoot.mjs` reproduces the screenshots. Each `?shot=<name>&seed=<n>` scene in `shots.json` flies the real rules forward with an autopilot for a fixed number of steps, then captures the frame through the DevTools protocol in headless Chromium.
- `tools/playtest.mjs` plays the title, the board, three mission types, a crash and the debrief, and checks for NaN and console errors.
- `tools/flight-check.mjs` checks the flight model of every airframe in Node.
- `tools/mission-check.mjs` renders and flies 400 simulation steps per sortie with its default aircraft. Add `--all-airframes` for 104 short flights. This mode uses the stick and throttle to climb, updates the model and HUD, and checks the Dunlin’s crate count and lateral position. It skips GPU draws and does not test mission completion.
- `tools/rule-check.mjs <ids>` flies sorties with the autopilot aimed at each rule's own target and drops on the rule's cue, to exercise the scoring.
- `tools/perf.mjs` prints draw calls and triangles for each flight shot scene, split into near scatter, far scatter and world meshes.
- `tools/layout-check.mjs` renders the cover at 1280x600, 1366x768, 1920x1080, 2048x1030, 2560x1300 and 1024x768. It reads every HUD panel's rectangle from `game/src/hud/hud-layout.js`, in chase and cockpit views with and without a pending decision, and fails if two panels intersect or one leaves the screen.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` checks the screenshots and writes the hand-in.

Add `?fps=1` to see the frame rate, draw calls and triangles during live play. Use `?fx=0` to turn off post-processing, or `?fx=0&fps=1` to see the cost difference. Both modes keep the same camera, lighting, water and HUD.

### Flight view

- In level flight the chase camera sits about 26° off the tail on the Dunlin and 22° on the others, looking from the port side. It moves closer to the centreline near touchdown and pulls back in steep turns. The aircraft stays the same size as speed changes. The PP-1 carries red and white paint, wing and fuselage lettering, a helmeted pilot and a rotating propeller disc. Wingtip mist forms in tight turns.
- Emberfall has a low golden sun. The other three regions use clear daytime skies. Three.js Sky, the key light, water highlights and shadows share a sun direction. The ground texture stores soft shadows from trees and buildings. The aircraft projects its own moving shadow.
- Three.js Water combines a repeating normal map generated from five octaves of noise with local depth colours, foam and a 256×128 reflection of the sky and simplified land. The sea stacks sit on shallow reef shelves clear of the rescue sites and the water lane.
- Flight frames go through EffectComposer, RenderPass, UnrealBloomPass, SMAAPass and OutputPass. Neutral tone mapping and sRGB conversion happen at output. The 2D HUD stays separate, with 240-unit side panels, a 410-unit decision card and a 124-unit chase instrument row on the 1280×720 design grid. The hangar caches one small render of each aircraft on the first visit.

### Performance

- **Scatter detail.** Each busy scatter kind draws the full model within 600 m of the camera. Beyond that it draws a four-triangle stand-in in the kind's own colour, out to 4.2 km for trees and 2.1 km for small objects. Each kind is two instanced meshes, and their instance lists are refilled from precomputed matrices every 100 m flown.
- **Pixel ratio.** The renderer drops to a pixel ratio of 1 when the window is wider than 1600 CSS pixels.
- **HUD canvas.** It is redrawn 20 times a second, at no more than 1920 pixels wide.
- **HUD scaling.** The HUD scales by `min(width / 1280, height / 720)`, with every panel anchored to its edge. A window wider or taller than 16:9 gets more space between the panels, never overlap.

Headless Chromium at 1280×720 and pixel ratio 1, measured with `node tools/perf.mjs`. Revisions 3 and 4 count the water reflection and every post-processing pass. The Dunlin’s cutaway and instanced cargo add one draw call in each chase scene. The cover uses 972 more triangles (+0.33%) than revision 3. The cockpit hides the bay.

| Scene | Draw calls v1 → v2 → v3 → v4 | Triangles v1 → v2 → v3 → v4 |
|---|---|---|
| Canyon chase | 81 → 86 → 118 → 119 | 1,481,396 → 280,238 → 290,543 → 291,515 |
| Coast drop | 83 → 77 → 110 → 111 | 785,969 → 242,310 → 254,607 → 255,423 |
| Alpine cockpit | 36 → 38 → 57 → 57 | 693,965 → 297,377 → 306,690 → 306,690 |

The revision 3 cover with `?shot=cover&seed=1&fx=0` used 101 calls and 290,526 triangles. For a live comparison, a nine-second sample of the first canyon sortie with `?fps=1` averaged 3.56 FPS in v2, 1.86 FPS in v3 and 2.51 FPS in v3 with `fx=0`. These are software-rendered SwiftShader measurements at 1280×720 after a four-second warm-up. Hardware GPU performance remains unmeasured.

## Source layout

The game's own code is in `game/src/`, in small modules, each with one job:

- `flight/`: physics, cargo shift, handling, damage, landing and crash;
- `aircraft/`: specs, blueprints and parts;
- `terrain/`, `regions/`, `scatter/`, `water/`, `sky/`: the world;
- `missions/` and `mission-types/`: sorties and rules;
- `decisions/`;
- `hud/` and `instruments/`;
- `camera/`, `effects/`, `radio/`, `input/`, `career/`, `screens/`, `shot-mode/` and `app/`.

## Licence

The game code is the author's own (see `LICENSE`). **three.js 0.185.0** is vendored under its MIT licence, including both minified builds in `game/vendor/` and the unchanged Sky, Water, EffectComposer, RenderPass, UnrealBloomPass, SMAAPass, OutputPass and supporting passes and shaders in `game/vendor/three-addons/`. The import map resolves `three` to the same local module used throughout the game.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
