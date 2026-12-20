// The whole state of one aircraft in flight: position, attitude, systems and the numbers the HUD reads.

import * as THREE from '../../vendor/three.module.min.js';
import { DEG } from '../core/math-utils.js';
import { createCargo } from './cargo-shift.js';
import { createHandling, updateHandling } from './handling-modifiers.js';

const EULER = new THREE.Euler();
const FWD = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const UP = new THREE.Vector3();

export function createFlightState(spec, spawn) {
  const state = {
    spec,
    pos: new THREE.Vector3(spawn.x, spawn.y, spawn.z),
    vel: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
    rates: { pitch: 0, yaw: 0, roll: 0 },
    stick: { pitch: 0, roll: 0, yaw: 0 },
    alphaTrim: 0.02,
    throttle: spawn.throttle ?? 0.7,
    flaps: spawn.flaps ?? 0,
    gearDown: spawn.gearDown ?? true,
    brakes: false,
    fuel: spec.fuelCapacity * (spawn.fuelFraction ?? 1),
    engine: { running: true, rpm: 0, failed: false },
    health: Object.assign({ engine: 1, leftWing: 1, rightWing: 1, tail: 1, gear: 1, airframe: 1 }, spawn.health || {}),
    cargo: createCargo(spawn.cargo || null, spawn.refits || null),
    handling: createHandling(spec),
    refits: spawn.refits || {},
    onGround: false,
    onWater: false,
    stalled: false,
    crashed: null,
    touchdown: null,
    touchdownCount: 0,
    airspeed: 0,
    groundSpeed: 0,
    alpha: 0,
    beta: 0,
    gLoad: 1,
    verticalSpeed: 0,
    agl: 0,
    heading: 0,
    pitch: 0,
    bank: 0,
    stallSpeed: 0,
    time: 0,
    distanceFlown: 0,
    airTime: 0,
    maxG: 1,
    lowestAgl: 9999,
  };
  setAttitude(state, spawn.heading ?? 0, spawn.pitch ?? 0, 0);
  const speed = spawn.speed ?? 0;
  bodyAxes(state, FWD, RIGHT, UP);
  state.vel.copy(FWD).multiplyScalar(speed);
  state.onGround = !!spawn.onGround;
  state.startHealth = Object.assign({}, state.health);
  updateHandling(state);
  return state;
}

// Heading in degrees (0 north, clockwise), pitch and bank in radians.
export function setAttitude(state, headingDeg, pitch, bank) {
  EULER.set(pitch, -headingDeg * DEG, -bank, 'YXZ');
  state.quat.setFromEuler(EULER);
}

// Fills forward (-Z local), right (+X local) and up (+Y local) in world space.
export function bodyAxes(state, fwd, right, up) {
  fwd.set(0, 0, -1).applyQuaternion(state.quat);
  right.set(1, 0, 0).applyQuaternion(state.quat);
  up.set(0, 1, 0).applyQuaternion(state.quat);
}

// Derives heading, pitch and bank from the quaternion for the HUD and the mission rules.
export function refreshAttitudeReadouts(state) {
  bodyAxes(state, FWD, RIGHT, UP);
  let heading = Math.atan2(FWD.x, -FWD.z) / DEG;
  if (heading < 0) heading += 360;
  state.heading = heading;
  state.pitch = Math.asin(Math.max(-1, Math.min(1, FWD.y)));
  state.bank = Math.atan2(-RIGHT.y, UP.y);
}

export function fuelFraction(state) {
  return state.fuel / state.spec.fuelCapacity;
}

export function isFlying(state) {
  return !state.onGround && !state.crashed;
}
