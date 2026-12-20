# SLIPLOAD: freight flying where loose cargo slides in hard turns, moving the CG so she pulls and stalls sooner - 26 sorties in 11 types, 4 stages, 4 airframes, 6 refits, 34 feats

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/aree0704/slipload/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/aree0704/slipload/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Loose freight slides when you bank or pitch hard: the centre of gravity moves, and the aircraft pulls, trims and stalls differently.**

SLIPLOAD is a bush-freight flying game in stylised low-poly 3D. You fly freight for Pelican Post Air Freight, and Odalys at Pelican Base dispatches you over four stages: a red-rock river canyon, a reef coast, an alpine valley and farmland downs. Every sortie carries crates held by a cargo net that grips only to about 24 degrees of bank. Turn harder, pull hard or land firmly, and the freight slides. The HUD then shows in numbers what that has done to the aircraft:

- the centre of gravity in centimetres, drawn on a load diagram;
- the roll pull it causes ("PULLS LEFT 12.5 DEG/S");
- pitch trim, nose-heavy or tail-heavy;
- the stall speed rising ("STALL 66 KT (+12)");
- mass, and best climb rate.

You can fly the load back by banking gently the other way, land to re-lash it, or answer a timed **decision card**.

## The signature rule and the decisions

- **Shifting cargo** (`game/src/flight/cargo-shift.js`, `handling-modifiers.js`): every step, the sideways push on the load comes from bank, roll rate and sideslip, and the fore-aft push from pitch and g. While that push is bigger than the net's grip, the crates slide toward the CG limits. Every step also recomputes these from the load and the damage: mass, CG offset, roll pull, trim shift, pitch stability, roll authority, lift factor, stall angle, stall speed and best climb.
- **Decision cards** (`game/src/decisions/`), timed, with options on keys 1 and 2. Each option shows its cost in points, kilograms, knots, minutes and fuel. If the timer runs out, the default is taken.
  - *Load has shifted*: jettison crates (points lost per crate, CG recentred) or press on with the load shifted (objective points x1.5 while it stays shifted).
  - *Low fuel or damage*: divert to the nearest strip (keep x0.7 of the score on a full stop there) or press on (+90 if you finish).
- **Damage by part**: engine, left wing, right wing, tail, gear and fuselage. A damaged part changes the handling. For example, "L WING 71% · lift -10% · pulls left" means the aircraft rolls toward the weak wing and stalls that wing first.

## What is in it (true counts)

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
  - mission panel with a roster;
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
| 1 / 2 | answer a decision card |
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
- `tools/mission-check.mjs` starts every sortie, draws its HUD and flies it hands-off for 400 steps.
- `tools/rule-check.mjs <ids>` flies sorties with the autopilot aimed at each rule's own target and drops on the rule's cue, to exercise the scoring.
- `tools/perf.mjs` prints draw calls and triangles for each flight shot scene, split into near scatter, far scatter and world meshes.
- `tools/layout-check.mjs` renders the cover at 1280x600, 1366x768, 1920x1080, 2048x1030, 2560x1300 and 1024x768. It reads every HUD panel's rectangle from `game/src/hud/hud-layout.js`, for both the chase and the cockpit view, and fails if two panels intersect or one leaves the screen.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` checks the screenshots and writes the hand-in.

Add `?fps=1` to the address to show frames per second, draw calls and triangles in a corner.

### Performance

- **Scatter detail.** Each busy scatter kind draws the full model within 600 m of the camera. Beyond that it draws a four-triangle stand-in in the kind's own colour, out to 4.2 km for trees and 2.1 km for small objects. Each kind is two instanced meshes, and their instance lists are refilled from precomputed matrices every 100 m flown.
- **Pixel ratio.** The renderer drops to a pixel ratio of 1 when the window is wider than 1600 CSS pixels.
- **HUD canvas.** It is redrawn 20 times a second, at no more than 1920 pixels wide.
- **HUD scaling.** The HUD scales by `min(width / 1280, height / 720)`, with every panel anchored to its edge. A window wider or taller than 16:9 gets more space between the panels, never overlap.

Per frame in the shot scenes:

| scene | draw calls before → after | triangles before → after |
|---|---|---|
| cover (canyon) | 81 → 86 | 1,481,396 → 280,238 |
| coast | 83 → 77 | 785,969 → 242,310 |
| cockpit (alpine) | 36 → 38 | 693,965 → 297,377 |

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

The game code is the author's own (see `LICENSE`). **three.js 0.185.0** is vendored under its MIT licence, as its two minified builds only: `game/vendor/three.module.min.js` and `game/vendor/three.core.min.js`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
