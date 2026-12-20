// One fixed step of the flight model: controls, engine, fuel, forces, rotation, ground contact.

import * as THREE from '../../vendor/three.module.min.js';
import { GRAVITY } from '../core/units.js';
import { applyControls } from './control-response.js';
import { computeAeroForces } from './aerodynamics.js';
import { computeThrust, updateRpm } from './engine-thrust.js';
import { burnFuel } from './fuel-system.js';
import { wearFromFlight } from './damage-model.js';
import { computeTargetRates, easeRates, rotateAttitude } from './attitude-dynamics.js';
import { resolveTouchdown, stepGroundRoll, crash } from './ground-contact.js';
import { bodyAxes, refreshAttitudeReadouts } from './flight-state.js';
import { stepCargoShift } from './cargo-shift.js';
import { updateHandling } from './handling-modifiers.js';

const FWD = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const UP = new THREE.Vector3();
const AIR = new THREE.Vector3();
const VDIR = new THREE.Vector3();
const LIFT_DIR = new THREE.Vector3();
const ACCEL = new THREE.Vector3();
const WIND = new THREE.Vector3();
const FORCES = { lift: 0, drag: 0, side: 0, cl: 0, cd: 0 };
const RATES = { pitch: 0, roll: 0, yaw: 0, authority: 0 };

export const FLIGHT_DT = 1 / 60;

function stepAirborne(state, env, dt) {
  const spec = state.spec;
  bodyAxes(state, FWD, RIGHT, UP);
  env.windAt(state.pos, WIND);
  AIR.copy(state.vel).sub(WIND);
  const airspeed = AIR.length();
  if (airspeed > 0.5) VDIR.copy(AIR).multiplyScalar(1 / airspeed);
  else VDIR.copy(FWD);
  const vForward = Math.max(AIR.dot(FWD), 0.1);
  const alpha = Math.atan2(-AIR.dot(UP), vForward);
  const beta = Math.atan2(AIR.dot(RIGHT), vForward);
  state.alpha = alpha;
  state.beta = beta;
  state.airspeed = airspeed;
  const mass = state.handling.mass;
  state.stalled = alpha > state.handling.alphaStall && airspeed > 3;

  computeAeroForces(spec, airspeed, alpha, beta, state.flaps, state.gearDown, state.handling, FORCES);
  const thrust = computeThrust(state, airspeed);
  LIFT_DIR.crossVectors(RIGHT, VDIR).normalize();
  ACCEL.set(0, 0, 0)
    .addScaledVector(LIFT_DIR, FORCES.lift)
    .addScaledVector(VDIR, -FORCES.drag)
    .addScaledVector(RIGHT, FORCES.side)
    .addScaledVector(FWD, thrust)
    .multiplyScalar(1 / mass);
  ACCEL.y -= GRAVITY;
  state.gLoad = FORCES.lift / (mass * GRAVITY);
  state.vel.addScaledVector(ACCEL, dt);
  state.pos.addScaledVector(state.vel, dt);

  computeTargetRates(state, alpha, beta, airspeed, dt, RATES);
  easeRates(state, RATES, dt);
  rotateAttitude(state, FWD, RIGHT, UP, dt);
  state.airTime += dt;
  state.distanceFlown += Math.hypot(state.vel.x, state.vel.z) * dt;

  const surface = env.surfaceAt(state.pos.x, state.pos.z);
  const surfaceY = surface.kind === 'water' ? env.waterLevel : env.heightAt(state.pos.x, state.pos.z);
  const gearY = state.pos.y - spec.gearHeight;
  if (gearY <= surfaceY) {
    refreshAttitudeReadouts(state);
    resolveTouchdown(state, env, surface, surfaceY);
  }
  if ((state.health.airframe <= 0.01 || state.health.leftWing <= 0.01 || state.health.rightWing <= 0.01) && !state.crashed) crash(state, 'structural');
}

// Advances the aircraft by dt seconds under the given controls in the given environment.
export function stepFlight(state, controls, env, dt) {
  state.time += dt;
  if (!state.crashed) {
    applyControls(state, controls, dt);
    burnFuel(state, dt);
    stepCargoShift(state, dt);
  }
  updateHandling(state);
  if (state.onGround) stepGroundRoll(state, env, dt);
  else stepAirborne(state, env, dt);
  updateRpm(state, state.airspeed, dt);
  refreshAttitudeReadouts(state);

  const surfaceY = Math.max(env.heightAt(state.pos.x, state.pos.z), env.waterLevel ?? -1e9);
  state.agl = Math.max(0, state.pos.y - state.spec.gearHeight - surfaceY);
  state.verticalSpeed = state.vel.y;
  state.groundSpeed = Math.hypot(state.vel.x, state.vel.z);
  if (state.onGround) {
    state.airspeed = state.groundSpeed;
    state.gLoad = 1;
    state.alpha = 0;
    state.stalled = false;
  }
  state.stallSpeed = state.handling.stallSpeed;
  if (!state.onGround && !state.crashed) {
    wearFromFlight(state, dt);
    if (state.gLoad > state.maxG) state.maxG = state.gLoad;
    if (state.agl < state.lowestAgl) state.lowestAgl = state.agl;
  }
}
