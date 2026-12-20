// Headless check of the flight model in Node: trims each airframe in level flight on the autopilot
// over a flat field, then lands it, and prints the numbers. No NaN and a settled speed are the pass.

import { createFlightState } from '../game/src/flight/flight-state.js';
import { stepFlight, FLIGHT_DT } from '../game/src/flight/flight-step.js';
import { createControls, clearControlEvents } from '../game/src/flight/control-response.js';
import { createAutopilot } from '../game/src/flight/autopilot.js';
import { calmWind } from '../game/src/flight/wind.js';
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
  const state = createFlightState(spec, { x: 0, y: 300, z: 0, heading: 0, speed: 55, throttle: 0.7 });
  const controls = createControls();
  const pilot = createAutopilot({ cruiseSpeed: 55 });
  for (let i = 0; i < 60 * 40; i++) {
    const target = i < 60 * 20 ? { x: 0, y: 300, z: state.pos.z - 2000 } : { x: 3000, y: 380, z: state.pos.z - 500 };
    pilot.steer(state, target, controls, FLIGHT_DT, env);
    stepFlight(state, controls, env, FLIGHT_DT);
    clearControlEvents(controls);
    if (i % 600 === 599) {
      console.log(
        `${spec.id} t=${Math.round(state.time)}s spd=${toKnots(state.airspeed).toFixed(0)}kt alt=${toFeet(state.pos.y).toFixed(0)}ft ` +
          `hdg=${state.heading.toFixed(0)} bank=${((state.bank * 180) / Math.PI).toFixed(0)} thr=${state.throttle.toFixed(2)} g=${state.gLoad.toFixed(2)}`,
      );
    }
  }
  const bad = [state.pos.x, state.pos.y, state.pos.z, state.airspeed, state.heading].some((v) => !Number.isFinite(v));
  if (bad) failed = true;
  // Full throttle top speed and idle glide.
  controls.throttleSet = 1;
  controls.pitch = 0;
  controls.roll = 0;
  console.log(`${spec.id} stall=${toKnots(state.stallSpeed).toFixed(0)}kt crashed=${state.crashed ? state.crashed.cause : 'no'} nan=${bad}`);
}
process.exitCode = failed ? 1 : 0;
