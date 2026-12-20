// Propeller thrust from throttle and airspeed, engine RPM, and what a damaged or dry engine still gives.

import { damp } from '../core/math-utils.js';

const PROP_EFFICIENCY = 0.8;

export function engineIsProducing(state) {
  return state.engine.running && !state.engine.failed && state.fuel > 0 && state.health.engine > 0.05;
}

// Thrust in newtons: constant power at speed, capped by static thrust at low speed.
export function computeThrust(state, airspeed) {
  if (!engineIsProducing(state)) return 0;
  const spec = state.spec;
  const health = 0.35 + 0.65 * state.health.engine;
  const power = spec.enginePower * state.throttle * health;
  const dynamic = (PROP_EFFICIENCY * power) / Math.max(airspeed, 12);
  return Math.min(spec.staticThrust * state.throttle * health, dynamic);
}

// RPM follows the throttle with a little lag; a dead engine windmills with airspeed.
export function updateRpm(state, airspeed, dt) {
  const spec = state.spec;
  let target;
  if (engineIsProducing(state)) {
    target = spec.idleRpm + (spec.maxRpm - spec.idleRpm) * state.throttle;
  } else {
    target = Math.min(900, airspeed * 14);
  }
  state.engine.rpm = damp(state.engine.rpm, target, 3.2, dt);
  return state.engine.rpm;
}

export function failEngine(state) {
  state.engine.failed = true;
}
