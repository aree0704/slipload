// What happens when the wheels (or floats) meet the surface: a landing, a bounce, damage or a crash,
// and the ground roll that follows with brakes, steering and rough-ground wear.

import * as THREE from '../../vendor/three.module.min.js';
import { GRAVITY } from '../core/units.js';
import { clamp, damp, angleDelta, DEG } from '../core/math-utils.js';
import { applyDamage, gearDragFactor } from './damage-model.js';
import { buildCrashReport } from './crash-report.js';
import { computeThrust } from './engine-thrust.js';
import { liftCoefficient, dynamicPressure, stallSpeed } from './aerodynamics.js';
import { setAttitude } from './flight-state.js';
import { stripCoordinates } from './landing-score.js';
import { relashCargo } from './cargo-shift.js';

const NORMAL = new THREE.Vector3();
const CRASH_SINK = 7.5;
const BOUNCE_SINK = 2.6;
const SURFACE_FRICTION = { runway: 0.03, grass: 0.055, ground: 0.11, water: 0.16 };

// Surface normal from three height samples around a point.
export function terrainNormal(env, x, z, out) {
  const e = 6;
  const hx = env.heightAt(x + e, z) - env.heightAt(x - e, z);
  const hz = env.heightAt(x, z + e) - env.heightAt(x, z - e);
  return out.set(-hx, 2 * e, -hz).normalize();
}

export function crash(state, causeKey, detail) {
  if (state.crashed) return;
  state.crashed = buildCrashReport(state, causeKey, detail);
  state.health.airframe = 0;
  state.engine.failed = true;
  state.onGround = true;
}

// Called the moment the gear reaches the surface while airborne.
export function resolveTouchdown(state, env, surface, surfaceY) {
  const spec = state.spec;
  const isWater = surface.kind === 'water';
  if (isWater) NORMAL.set(0, 1, 0);
  else terrainNormal(env, state.pos.x, state.pos.z, NORMAL);
  const sink = Math.max(0, -state.vel.dot(NORMAL));
  const pitchDeg = state.pitch / DEG;
  const bankDeg = Math.abs(state.bank) / DEG;

  if (isWater && !spec.floats) return crash(state, 'ditched');
  if (!isWater && NORMAL.y < 0.84) return crash(state, 'terrain', surface.wallName || null);
  if (sink > CRASH_SINK) return crash(state, state.stalled ? 'stallSpin' : isWater ? 'waterImpact' : 'hardImpact');
  if (pitchDeg < -11) return crash(state, isWater ? 'waterImpact' : 'noseFirst');
  if (bankDeg > 32) return crash(state, 'wingStrike');

  const gearUp = spec.retractable && !state.gearDown && !isWater;
  if (gearUp) {
    applyDamage(state, 'airframe', 0.35 + sink * 0.05);
    applyDamage(state, 'engine', 0.3);
    state.bellyLanding = true;
  } else if (sink > spec.gearLimit) {
    applyDamage(state, 'gear', (sink - spec.gearLimit) * 0.22);
    applyDamage(state, 'airframe', (sink - spec.gearLimit) * 0.06);
  }
  if (!isWater && surface.kind === 'ground' && state.vel.length() > 30 && !spec.bushTyres) {
    applyDamage(state, 'gear', 0.15);
  }
  // A wing held low at touchdown scrapes: the low wing takes the damage.
  if (bankDeg > 14) applyDamage(state, state.bank > 0 ? 'rightWing' : 'leftWing', (bankDeg - 14) * 0.02);
  // A firm arrival throws unsecured freight forward.
  if (state.cargo.mass > 0 && sink > 2.2) state.cargo.aft = Math.max(-0.5, state.cargo.aft - (sink - 2.2) * 0.12);

  const strip = surface.strip || null;
  let across = 0;
  let headingError = 0;
  if (strip) {
    across = stripCoordinates(strip, state.pos.x, state.pos.z).across;
    const d1 = Math.abs(angleDelta(state.heading * DEG, strip.heading * DEG)) / DEG;
    headingError = Math.min(d1, 180 - d1);
  }
  const first = !state.touchdown || state.touchdown.settled;
  if (first) {
    state.touchdown = {
      sink,
      speed: state.vel.length(),
      stallSpeed: state.handling.stallSpeed || stallSpeed(spec, state.flaps, spec.mass),
      bankDeg,
      surface: surface.kind,
      strip,
      across,
      headingError,
      bounces: 0,
      time: state.time,
      settled: false,
      gearUp,
      x: state.pos.x,
      z: state.pos.z,
    };
    state.touchdownCount += 1;
  }
  state.pos.y = surfaceY + spec.gearHeight;
  if (sink > BOUNCE_SINK && !gearUp && state.touchdown.bounces < 2) {
    state.touchdown.bounces += 1;
    state.vel.y = sink * 0.32;
    return;
  }
  state.touchdown.settled = true;
  state.onGround = true;
  state.onWater = isWater;
  state.vel.y = 0;
  state.groundPitch = clamp(state.pitch, 0, 0.16);
  state.rates.pitch = 0;
  state.rates.roll = 0;
  state.rates.yaw = 0;
}

// One step of rolling (or taxiing on floats): thrust, friction, brakes, steering and lift-off.
export function stepGroundRoll(state, env, dt) {
  const spec = state.spec;
  const surface = env.surfaceAt(state.pos.x, state.pos.z);
  const isWater = surface.kind === 'water';
  if (isWater && !spec.floats && !state.crashed) return crash(state, 'ditched');
  let speed = Math.hypot(state.vel.x, state.vel.z);
  const headingRad = state.heading * DEG;
  let friction = SURFACE_FRICTION[surface.kind] ?? 0.1;
  if (state.bellyLanding) friction = 0.55;
  friction *= gearDragFactor(state);
  if (state.brakes && !isWater) friction += 0.42 * (0.4 + 0.6 * state.health.gear);
  if (isWater) friction += speed * 0.004;

  const q = dynamicPressure(speed);
  const pitchInput = state.stick.pitch;
  const authority = clamp((speed * speed) / (spec.cornerSpeed * spec.cornerSpeed), 0, 1);
  const pitchTarget = clamp(pitchInput, 0, 1) * 0.19 * authority;
  state.groundPitch = damp(state.groundPitch || 0, pitchTarget, 3, dt);
  const cl = liftCoefficient(spec, state.groundPitch + 0.03, state.flaps, state.handling.alphaStall, state.handling.liftFactor);
  const lift = q * spec.wingArea * cl;
  const mass = state.handling.mass;
  const weight = mass * GRAVITY;
  const drag = q * spec.wingArea * (spec.cd0 + 0.02 * state.flaps + spec.inducedK * cl * cl);
  const thrust = state.crashed ? 0 : computeThrust(state, speed);
  const normalForce = Math.max(0, weight - lift);
  const accel = (thrust - drag) / mass;
  const frictionDecel = (friction * normalForce) / mass;
  // Standing still on the ground: the load is put back and lashed down.
  if (speed < 0.6 && !state.crashed && relashCargo(state.cargo)) state.relashEvents = (state.relashEvents || 0) + 1;
  speed += accel * dt;
  speed = Math.max(0, speed - frictionDecel * dt);

  const steer = -state.stick.yaw * (isWater ? 0.35 : 0.75) * clamp(speed / 6, 0.25, 1) * (speed > 0.2 ? 1 : 0);
  const pull = (1 - state.health.gear) * 0.12 * clamp(speed / 10, 0, 1);
  const newHeading = headingRad - (steer - pull) * dt;
  const bankTarget = state.crashed ? state.wreckBank || 0 : 0;
  const bank = damp(state.bank, bankTarget, 6, dt);
  setAttitude(state, newHeading / DEG, state.crashed ? state.pitch : state.groundPitch, bank);

  const fx = Math.sin(newHeading);
  const fz = -Math.cos(newHeading);
  state.vel.set(fx * speed, 0, fz * speed);
  state.pos.x += state.vel.x * dt;
  state.pos.z += state.vel.z * dt;
  const groundY = isWater ? env.waterLevel : env.heightAt(state.pos.x, state.pos.z);
  state.pos.y = damp(state.pos.y, groundY + spec.gearHeight, 18, dt);

  if (!state.crashed) {
    terrainNormal(env, state.pos.x, state.pos.z, NORMAL);
    if (!isWater && NORMAL.y < 0.8 && speed > 6) return crash(state, 'overrun');
    if (!isWater && surface.kind === 'ground' && speed > 16) {
      applyDamage(state, 'gear', (spec.bushTyres ? 0.012 : 0.05) * dt * (speed / 16));
    }
    if (lift > weight * 1.02 && state.groundPitch > 0.05 && !state.bellyLanding) {
      state.onGround = false;
      state.onWater = false;
      state.vel.y = 1.2;
      state.alphaTrim = 0.09;
      if (state.touchdown) state.touchdown.settled = true;
      state.liftoffs = (state.liftoffs || 0) + 1;
    }
  }
}
