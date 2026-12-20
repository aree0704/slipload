// Damage by part (engine, airframe, gear): what hurts each one and what a hurt part does to the flight.

import { clamp01 } from '../core/math-utils.js';

export const PARTS = ['engine', 'airframe', 'gear'];

export function applyDamage(state, part, amount) {
  const before = state.health[part];
  state.health[part] = clamp01(before - amount);
  state.damageEvents = (state.damageEvents || 0) + 1;
  return before - state.health[part];
}

export function totalHealth(state) {
  return (state.health.engine + state.health.airframe + state.health.gear) / 3;
}

export function isUndamaged(state) {
  return state.health.engine > 0.999 && state.health.airframe > 0.999 && state.health.gear > 0.999;
}

// Pulling too much g bends the airframe; over-revving at full throttle in a dive cooks the engine.
export function wearFromFlight(state, dt) {
  const spec = state.spec;
  if (state.gLoad > spec.gLimit) {
    applyDamage(state, 'airframe', (state.gLoad - spec.gLimit) * 0.12 * dt);
  }
  if (state.airspeed > spec.neverExceed) {
    applyDamage(state, 'airframe', ((state.airspeed - spec.neverExceed) / spec.neverExceed) * 0.8 * dt);
  }
  if (state.airspeed > spec.neverExceed * 0.97 && state.throttle > 0.95) {
    applyDamage(state, 'engine', 0.02 * dt);
  }
}

// A weak gear leg adds rolling drag and pulls to one side on the ground.
export function gearDragFactor(state) {
  return 1 + (1 - state.health.gear) * 3;
}

export function damageLabel(health) {
  if (health > 0.85) return 'OK';
  if (health > 0.5) return 'WORN';
  if (health > 0.2) return 'DAMAGED';
  return 'FAILED';
}
