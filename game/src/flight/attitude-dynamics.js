// Rotation of the aircraft in the air: pitch follows an angle-of-attack command, roll follows the
// stick, the nose weathervanes into the airflow, the stall takes the authority away, and a
// shifted load or a hurt wing adds a steady pull the pilot has to hold against.

import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp } from '../core/math-utils.js';
import { controlAuthority } from './aerodynamics.js';

const AXIS = new THREE.Vector3();
const SPIN = new THREE.Quaternion();
const TRIM_RATE = 0.085;
const STICK_ALPHA = 0.075;
const WING_LEVEL_ASSIST = 0.22;

// Target body rates (rad/s) about right (pitch up +), up (nose left +) and forward (roll right +).
export function computeTargetRates(state, alpha, beta, airspeed, dt, out) {
  const spec = state.spec;
  const stick = state.stick;
  const h = state.handling;
  const authority = controlAuthority(spec, airspeed) * (0.6 + 0.4 * state.health.airframe);
  const vane = Math.max(authority, 0.12);

  state.alphaTrim = clamp(state.alphaTrim + stick.pitch * TRIM_RATE * h.pitchAuthority * dt, -0.06, spec.alphaStall * 1.12);
  // A tail-heavy load raises the angle of attack the aircraft settles at.
  const alphaCommand = state.alphaTrim + stick.pitch * STICK_ALPHA * h.pitchAuthority + h.trimShift;
  let pitch = clamp(spec.pitchStability * h.stability * (alphaCommand - alpha), -spec.pitchRate, spec.pitchRate) * vane;
  let roll = stick.roll * spec.rollRate * authority * h.rollAuthority;
  let yaw = -spec.yawStability * (0.5 + 0.5 * state.health.tail) * beta * vane - stick.yaw * spec.yawRate * authority;

  const pulling = Math.abs(h.rollPull) > 0.004;
  if (Math.abs(stick.roll) < 0.05 && Math.abs(state.bank) < 0.5 && !pulling) {
    roll -= state.bank * WING_LEVEL_ASSIST * authority;
  }
  // The steady pull from an off-centre load or an uneven wing, strongest at speed.
  roll += h.rollPull * Math.min(authority, 1);
  if (state.stalled) {
    // The break: nose falls through and one wing drops, toward the heavy side or the rudder.
    pitch -= 0.45;
    roll += (Math.sin(state.time * 3.1) * 0.5 + stick.yaw * 0.9 + Math.sign(h.rollPull) * 0.5) * 0.6;
  }
  out.pitch = pitch;
  out.roll = roll;
  out.yaw = yaw;
  out.authority = authority;
  return out;
}

export function easeRates(state, target, dt) {
  const response = state.spec.response;
  state.rates.pitch = damp(state.rates.pitch, target.pitch, response, dt);
  state.rates.roll = damp(state.rates.roll, target.roll, response, dt);
  state.rates.yaw = damp(state.rates.yaw, target.yaw, response * 0.8, dt);
}

// Integrates the body rates into the attitude quaternion.
export function rotateAttitude(state, fwd, right, up, dt) {
  const r = state.rates;
  AXIS.set(0, 0, 0).addScaledVector(right, r.pitch).addScaledVector(up, r.yaw).addScaledVector(fwd, r.roll);
  const rate = AXIS.length();
  if (rate < 1e-6) return;
  AXIS.multiplyScalar(1 / rate);
  SPIN.setFromAxisAngle(AXIS, rate * dt);
  state.quat.premultiply(SPIN).normalize();
}
