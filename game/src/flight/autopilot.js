// A simple autopilot that flies the real controls toward a point: used by the title-screen demo
// flight, the reproducible screenshot mode and the scripted play-tests. It never touches the state.

import { clamp, angleDelta, DEG } from '../core/math-utils.js';

export function createAutopilot(options) {
  const opts = Object.assign({ cruiseSpeed: 55, maxBank: 0.6, minAgl: 60 }, options || {});
  let lastGamma = 0;
  return {
    options: opts,
    // Fills `controls` to steer `state` toward target {x, y, z} at the wanted speed.
    steer(state, target, controls, dt, env) {
      const dx = target.x - state.pos.x;
      const dz = target.z - state.pos.z;
      const dist = Math.hypot(dx, dz);
      const wantHeading = Math.atan2(dx, -dz);
      const headingError = angleDelta(wantHeading, state.heading * DEG);
      const wantBank = clamp(headingError * 1.6, -opts.maxBank, opts.maxBank);
      controls.roll = clamp((wantBank - state.bank) * 2.6 - state.rates.roll * 0.35, -1, 1);

      let wantY = target.y;
      if (env && opts.minAgl > 0) {
        const ahead = env.heightAt(state.pos.x + state.vel.x * 3, state.pos.z + state.vel.z * 3);
        wantY = Math.max(wantY, Math.max(ahead, env.waterLevel ?? -1e9) + opts.minAgl);
      }
      const dy = wantY - state.pos.y;
      const lead = Math.max(dist, 150);
      const wantGamma = clamp(Math.atan2(dy, Math.min(lead, 500)), -0.16, 0.16);
      const speed = Math.max(state.vel.length(), 1);
      const gamma = Math.asin(clamp(state.vel.y / speed, -1, 1));
      const gammaRate = (gamma - lastGamma) / Math.max(dt, 1e-3);
      lastGamma = gamma;
      const turnPull = (1 / Math.max(Math.cos(state.bank), 0.5) - 1) * 0.5;
      controls.pitch = clamp((wantGamma - gamma) * 5 - gammaRate * 1.4 + turnPull, -1, 1);
      controls.yaw = 0;

      const wantSpeed = target.speed || opts.cruiseSpeed;
      controls.throttleSet = clamp(0.62 + (wantSpeed - state.airspeed) * 0.06 + wantGamma * 2.2, 0.05, 1);
      controls.throttleAxis = 0;
      return dist;
    },
    reset() {
      lastGamma = 0;
    },
  };
}
