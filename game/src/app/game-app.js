// The application: renderer, scene, the current world and sortie, the input devices, the HUD
// and the main loop. Screens ask it to start, pause, restart and end sorties.

import * as THREE from '../../vendor/three.module.min.js';
import { createRenderer, createFlightCamera, fitRenderer, drawCallCount, triangleCount } from './renderer-setup.js';
import { createFlightComposer } from './flight-composer.js';
import { createFlightSession } from './flight-session.js';
import { contentCounts, countStrip } from './game-title.js';
import { FLIGHT_DT } from '../flight/flight-step.js';
import { missionById } from '../missions/mission-list.js';
import { airframeById } from '../aircraft/airframe-hangar.js';
import { refittedSpec } from '../career/refit-catalogue.js';
import { regionById } from '../regions/region-list.js';
import { buildWorld } from '../world/build-world.js';
import { createHudRenderer } from '../hud/hud-renderer.js';
import { createKeyboard } from '../input/keyboard.js';
import { createMouseStick } from '../input/mouse-stick.js';
import { readControls } from '../input/control-mapper.js';

// The HUD canvas is redrawn at most this many times a second in live play.
export const HUD_RATE = 20;

export function createGameApp(viewCanvas, hudCanvas) {
  const fx = new URLSearchParams(window.location.search).get('fx') !== '0';
  const renderer = createRenderer(viewCanvas, fx);
  const camera = createFlightCamera();
  const scene = new THREE.Scene();
  const composer = fx ? createFlightComposer(renderer, scene, camera) : null;
  const hud = createHudRenderer(hudCanvas);
  const keyboard = createKeyboard(window);
  let world = null;
  let session = null;
  let paused = false;
  const mouse = createMouseStick(viewCanvas, event => {
    if (paused || !session?.decisions.active) return false;
    const index = hud.decisionIndex(event, session.decisions.active);
    return index >= 0 && !!session.decide(index);
  });
  let running = false;
  let lastTime = 0;
  let accumulator = 0;
  let size = { width: 1280, height: 720 };
  let hudClock = 1;

  const app = {
    renderer,
    camera,
    scene,
    hud,
    keyboard,
    mouse,
    career: null,
    extraCounts: {},
    handlers: {},
    debug: { calls: 0, triangles: 0, frameMs: 0, frames: 0 },
    get session() {
      return session;
    },
    get world() {
      return world;
    },
    get paused() {
      return paused;
    },
    resize() {
      size = fitRenderer(renderer, camera);
      composer?.resize();
      hud.resize(size.width, size.height, renderer.getPixelRatio());
      if (session) session.stage.setViewport(size.height * renderer.getPixelRatio(), camera.fov);
    },
    // Builds (or reuses) the world of a region and puts it in the scene.
    loadRegion(regionId) {
      if (world && world.region.id === regionId) return world;
      if (world) {
        scene.remove(world.group);
        world.dispose();
      }
      world = buildWorld(regionById(regionId));
      scene.add(world.group);
      scene.fog = world.fog;
      renderer.setClearColor(world.region.sky.haze, 1);
      return world;
    },
    // Starts a sortie; options: { seed, airframeId }.
    startSortie(missionId, options) {
      const opts = options || {};
      const mission = missionById(missionId);
      this.endSortie();
      this.loadRegion(mission.region);
      const career = this.career;
      const baseSpec = airframeById(opts.airframeId || mission.airframe);
      const spec = career ? refittedSpec(baseSpec, career.fittedRefits(baseSpec.id)) : baseSpec;
      session = createFlightSession({
        mission,
        spec,
        world,
        scene,
        camera,
        seed: opts.seed || 1,
        refits: career ? career.fittedRefits(spec.id) : {},
        refitNames: career ? career.fittedRefitNames(spec.id) : [],
        countStrip: countStrip(contentCounts(this.extraCounts)),
      });
      session.stage.setViewport(size.height * renderer.getPixelRatio(), camera.fov);
      paused = false;
      accumulator = 0;
      hudCanvas.style.display = 'block';
      return session;
    },
    endSortie() {
      if (session) session.dispose();
      session = null;
      hud.clear();
    },
    setPaused(value) {
      paused = value;
    },
    // One rendered frame of the current sortie (also used by the screenshot mode). The HUD canvas
    // is redrawn only when drawHud is not false: live play asks at most HUD_RATE times a second.
    renderFrame(dt, drawHud) {
      renderer.info.reset();
      if (!session) {
        if (world) {
          world.update(dt, performance.now() / 1000, camera);
          renderer.render(scene, camera);
        }
        return;
      }
      session.frame(dt);
      if (composer) composer.render(dt);
      else renderer.render(scene, camera);
      this.debug.calls = drawCallCount(renderer);
      this.debug.triangles = triangleCount(renderer);
      if (drawHud !== false) hud.draw(session.view);
    },
    tick(now) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      if (session && !paused) {
        const actions = readControls(keyboard, mouse, session.controls);
        if (actions.camera) session.toggleCamera();
        if (actions.decide >= 0) session.decide(actions.decide);
        if (actions.pause && this.handlers.pause) this.handlers.pause();
        if (actions.restart && this.handlers.restart) this.handlers.restart();
        if (mouse.stick.looking) session.rig.look(mouse.stick.lookYaw, mouse.stick.lookPitch);
        if (this.handlers.pilot) this.handlers.pilot(session);
        accumulator += dt;
        let steps = 0;
        while (accumulator >= FLIGHT_DT && steps < 5) {
          session.step();
          // One-shot control events are consumed by the first step of the frame.
          session.controls.flapsDown = false;
          session.controls.flapsUp = false;
          session.controls.gearToggle = false;
          session.controls.action = false;
          accumulator -= FLIGHT_DT;
          steps++;
        }
        if (steps === 5) accumulator = 0;
        if (session.result && this.handlers.result) {
          const result = session.result;
          this.handlers.result(result, session);
        }
      } else if (session && paused) {
        if (keyboard.anyPressed(['Escape', 'KeyP']) && this.handlers.resume) this.handlers.resume();
      }
      const t0 = performance.now();
      hudClock += dt;
      const drawHud = hudClock >= 1 / HUD_RATE || paused;
      if (drawHud) hudClock = 0;
      this.renderFrame(dt, drawHud);
      this.debug.frameMs = performance.now() - t0;
      this.debug.frames += 1;
      if (this.handlers.frame) this.handlers.frame(dt);
    },
    start() {
      if (running) return;
      running = true;
      lastTime = performance.now();
      const loop = (now) => {
        if (!running) return;
        this.tick(now);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },
    stop() {
      running = false;
    },
  };
  window.addEventListener('resize', () => app.resize());
  app.resize();
  return app;
}
