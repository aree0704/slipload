// Damage by part (engine, left wing, right wing, tail, gear, fuselage): what hurts each one.
// What a hurt part does to the flight is computed in handling-modifiers.js.

import { clamp01 } from '../core/math-utils.js';

export const PARTS = ['engine', 'leftWing', 'rightWing', 'tail', 'gear', 'airframe'];
export const PART_LABELS = { engine: 'ENGINE', leftWing: 'L WING', rightWing: 'R WING', tail: 'TAIL', gear: 'GEAR', airframe: 'FUSELAGE' };

export function applyDamage(state, part, amount) {
  const before = state.health[part];
  state.health[part] = clamp01(before - amount);
  state.damageEvents = (state.damageEvents || 0) + 1;
  state.lastDamage = { part, amount: before - state.health[part], time: state.time };
  return before - state.health[part];
}

export function repairAll(state) {
  for (const part of PARTS) state.health[part] = 1;
}

export function totalHealth(state) {
  let sum = 0;
  for (const part of PARTS) sum += state.health[part];
  return sum / PARTS.length;
}

export function worstPart(state) {
  let worst = PARTS[0];
  for (const part of PARTS) if (state.health[part] < state.health[worst]) worst = part;
  return worst;
}

export function isUndamaged(state) {
  for (const part of PARTS) if (state.health[part] < state.startHealth[part] - 0.001) return false;
  return true;
}

// Pulling too much g bends the wings; flying past the red line shakes the tail; holding full
// throttle at the red line cooks the engine.
export function wearFromFlight(state, dt) {
  const spec = state.spec;
  if (state.gLoad > spec.gLimit) {
    const over = (state.gLoad - spec.gLimit) * 0.1 * dt;
    state.health.leftWing = clamp01(state.health.leftWing - over);
    state.health.rightWing = clamp01(state.health.rightWing - over);
    state.overGTime = (state.overGTime || 0) + dt;
    if (state.overGTime > 0.5) {
      state.overGTime = 0;
      state.damageEvents = (state.damageEvents || 0) + 1;
    }
  }
  if (state.airspeed > spec.neverExceed) {
    state.health.tail = clamp01(state.health.tail - ((state.airspeed - spec.neverExceed) / spec.neverExceed) * 0.9 * dt);
    state.health.airframe = clamp01(state.health.airframe - ((state.airspeed - spec.neverExceed) / spec.neverExceed) * 0.5 * dt);
  }
  if (state.airspeed > spec.neverExceed * 0.97 && state.throttle > 0.95) {
    state.health.engine = clamp01(state.health.engine - 0.02 * dt);
  }
}

// A weak gear leg adds rolling drag and pulls to one side on the ground.
export function gearDragFactor(state) {
  return 1 + (1 - state.health.gear) * 3;
}

export function damageLabel(health) {
  if (health > 0.9) return 'OK';
  if (health > 0.6) return 'WORN';
  if (health > 0.25) return 'DAMAGED';
  return 'FAILED';
}
