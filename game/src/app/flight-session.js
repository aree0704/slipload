// One sortie: the world, the aircraft, its flight state, the mission rule, the decisions, the
// radio, the effects and the cameras, stepped at a fixed rate and drawn once per frame.

import * as THREE from '../../vendor/three.module.min.js';
import { createFlightState } from '../flight/flight-state.js';
import { stepFlight, FLIGHT_DT } from '../flight/flight-step.js';
import { createControls } from '../flight/control-response.js';
import { createWind } from '../flight/wind.js';
import { predictTouchdown, createTouchdownPrediction } from '../flight/glide-reach.js';
import { createMissionRunner } from '../mission-types/mission-runner.js';
import { createDecisionEngine } from '../decisions/decision-engine.js';
import { createDecisionTriggers } from '../decisions/decision-triggers.js';
import { buildAircraft } from '../aircraft/build-aircraft.js';
import { createAircraftAnimator } from '../aircraft/aircraft-animator.js';
import { createEffectsStage } from '../effects/effects-stage.js';
import { createCameraRig } from '../camera/camera-rig.js';
import { createDispatcher } from '../radio/dispatcher.js';
import { createFlightWatch } from '../radio/flight-watch.js';
import { buildMinimapImage } from '../hud/minimap.js';
import { createRng } from '../core/random.js';
import { MISSIONS } from '../missions/mission-list.js';
import { spawnHeight } from '../missions/spawn-helpers.js';

// options: { mission, spec, world, scene, camera, seed, refits, medals, countStrip, refitNames }
export function createFlightSession(options) {
  const { mission, spec, world, scene, camera } = options;
  const seed = options.seed || 1;
  const rng = createRng(seed * 7919 + mission.number);
  const windDef = mission.wind || { from: 0, knots: 0, gust: 0 };
  const wind = createWind(windDef.from, windDef.knots, windDef.gust);
  const env = {
    heightAt: world.heightAt,
    surfaceAt: world.surfaceAt,
    waterLevel: world.waterLevel,
    windAt: (pos, out) => wind.at(pos, out),
  };
  const spawn = Object.assign({}, mission.start(world, spec));
  spawn.y = spawnHeight(spawn, spec);
  spawn.fuelFraction = mission.fuelFraction ?? 1;
  spawn.cargo = mission.cargo || null;
  spawn.health = mission.startHealth || null;
  spawn.refits = options.refits || {};
  const state = createFlightState(spec, spawn);
  if (options.refits && options.refits.longRangeTank) state.fuel *= 1.25;

  const aircraft = buildAircraft(spec);
  const animator = createAircraftAnimator(aircraft);
  const stage = createEffectsStage(world, seed);
  const rig = createCameraRig(camera, aircraft);
  const radio = createDispatcher(seed);
  const watch = createFlightWatch(radio);
  const decisions = createDecisionEngine();
  const triggers = createDecisionTriggers(decisions);
  const controls = createControls();
  const prediction = createTouchdownPrediction();
  scene.add(aircraft.group, stage.group);

  const ctx = { state, world, env, stage, radio, wind, controls, rng, mission, decisions, dt: FLIGHT_DT, time: 0, rule: null, strips: world.strips };
  const runner = createMissionRunner(mission, ctx);
  ctx.rule = runner.rule;
  radio.event('start');

  const view = {
    state,
    rule: runner.rule,
    mission,
    region: world.region,
    world,
    wind,
    radio,
    decisions,
    camera,
    popups: stage.popups,
    prediction,
    typeInfo: runner.typeInfo,
    missionTotal: MISSIONS.length,
    medals: options.medals || {},
    countStrip: options.countStrip || '',
    refitNames: options.refitNames || [],
    mapImage: buildMinimapImage(world),
    elevationOffset: world.region.elevationOffset || 0,
    cockpit: false,
    outOfBounds: -1,
    time: 0,
  };

  return {
    mission,
    spec,
    state,
    world,
    env,
    controls,
    runner,
    rule: runner.rule,
    decisions,
    radio,
    stage,
    rig,
    aircraft,
    view,
    ctx,
    steps: 0,
    get result() {
      return runner.result;
    },
    // Chooses an option of the active decision card (0 or 1).
    decide(index) {
      return decisions.choose(index, ctx, false);
    },
    // One fixed simulation step under the current controls.
    step() {
      const dt = FLIGHT_DT;
      ctx.time += dt;
      this.steps += 1;
      wind.update(dt);
      stepFlight(state, controls, env, dt);
      triggers.update(ctx);
      decisions.update(dt, ctx);
      runner.update(ctx);
      watch.update(state, env);
      radio.update(dt);
      stage.update(dt, state, env, wind, ctx.time);
    },
    // Per-frame visuals: model pose, cameras, world animation and the HUD view.
    frame(dt) {
      animator.update(state, dt);
      rig.update(state, dt, env);
      world.update(dt, ctx.time, camera);
      predictTouchdown(state, env, prediction);
      view.cockpit = rig.isCockpit();
      view.outOfBounds = runner.outOfBounds();
      view.time = ctx.time;
      camera.updateMatrixWorld();
    },
    toggleCamera() {
      return rig.toggle();
    },
    dispose() {
      scene.remove(aircraft.group, stage.group);
      runner.dispose();
      aircraft.dispose();
      stage.dispose();
    },
  };
}

export function sessionTime(session) {
  return session.ctx.time;
}

export { THREE };
