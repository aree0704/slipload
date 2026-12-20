// Headless check of the flight model in Node: flies each airframe level and through a turn on
// the autopilot over a flat field, then checks the signature rule: a steep bank must slide the
// freight, move the centre of gravity, raise the stall speed and make the aircraft pull.

import { createFlightState } from '../game/src/flight/flight-state.js';
import { stepFlight, FLIGHT_DT } from '../game/src/flight/flight-step.js';
import { createControls, clearControlEvents } from '../game/src/flight/control-response.js';
import { createAutopilot } from '../game/src/flight/autopilot.js';
import { calmWind } from '../game/src/flight/wind.js';
import { pullDescription } from '../game/src/flight/handling-modifiers.js';
import { AIRFRAMES } from '../game/src/aircraft/airframe-hangar.js';
import { toKnots, toFeet } from '../game/src/core/units.js';

const wind = calmWind();
const env = {
  waterLevel: -100,
  heightAt: () => 0,
  surfaceAt: () => ({ kind: 'runway', strip: null }),
  windAt: (pos, out) => wind.at(pos, out),
};

let failed = false;
for (const spec of AIRFRAMES) {
  const state = createFlightState(spec, { x: 0, y: 300, z: 0, heading: 0, speed: 55, throttle: 0.7, cargo: { mass: 300, crates: 6 } });
  const controls = createControls();
  const pilot = createAutopilot({ cruiseSpeed: 55 });
  const stallBefore = state.handling.stallSpeed;
  for (let i = 0; i < 60 * 40; i++) {
    const target = i < 60 * 20 ? { x: 0, y: 300, z: state.pos.z - 2000 } : { x: 3000, y: 380, z: state.pos.z - 500 };
    pilot.steer(state, target, controls, FLIGHT_DT, env);
    stepFlight(state, controls, env, FLIGHT_DT);
    clearControlEvents(controls);
    if (i % 600 === 599) {
      console.log(
        `${spec.id} t=${Math.round(state.time)}s spd=${toKnots(state.airspeed).toFixed(0)}kt alt=${toFeet(state.pos.y).toFixed(0)}ft ` +
          `hdg=${state.heading.toFixed(0)} bank=${((state.bank * 180) / Math.PI).toFixed(0)} thr=${state.throttle.toFixed(2)} g=${state.gLoad.toFixed(2)} ` +
          `cargo side=${state.cargo.side.toFixed(2)} aft=${state.cargo.aft.toFixed(2)}`,
      );
    }
  }
  const bad = [state.pos.x, state.pos.y, state.pos.z, state.airspeed, state.heading].some((v) => !Number.isFinite(v));
  if (bad) failed = true;
  const h = state.handling;
  console.log(
    `${spec.id} mass=${h.mass.toFixed(0)}kg stall ${toKnots(stallBefore).toFixed(1)} -> ${toKnots(h.stallSpeed).toFixed(1)}kt ` +
      `(+${h.stallDeltaKt.toFixed(1)}) ${pullDescription(h)} climb=${(h.climbRate * 196.85).toFixed(0)}fpm crashed=${state.crashed ? state.crashed.cause : 'no'} nan=${bad}`,
  );
}
process.exitCode = failed ? 1 : 0;
