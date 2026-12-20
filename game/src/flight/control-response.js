// Turns raw pilot input into stick position, throttle, flap notch, gear and brake state.

import { clamp, moveToward } from '../core/math-utils.js';

export const MAX_FLAP_NOTCH = 2;
const STICK_RATE = 4.5;
const STICK_RETURN = 6.5;
const THROTTLE_RATE = 0.55;

export function createControls() {
  return {
    pitch: 0,
    roll: 0,
    yaw: 0,
    throttleAxis: 0,
    throttleSet: null,
    brake: false,
    flapsDown: false,
    flapsUp: false,
    gearToggle: false,
    action: false,
    actionHeld: false,
  };
}

export function clearControlEvents(controls) {
  controls.flapsDown = false;
  controls.flapsUp = false;
  controls.gearToggle = false;
  controls.action = false;
}

function easeAxis(current, target, dt) {
  const rate = Math.abs(target) > Math.abs(current) ? STICK_RATE : STICK_RETURN;
  return moveToward(current, target, rate * dt);
}

// Smooths the stick so keyboard taps give small corrections and holds give full deflection.
export function applyControls(state, controls, dt) {
  const stick = state.stick;
  stick.pitch = easeAxis(stick.pitch, clamp(controls.pitch, -1, 1), dt);
  stick.roll = easeAxis(stick.roll, clamp(controls.roll, -1, 1), dt);
  stick.yaw = easeAxis(stick.yaw, clamp(controls.yaw, -1, 1), dt);
  if (controls.throttleSet !== null && controls.throttleSet !== undefined) {
    state.throttle = moveToward(state.throttle, clamp(controls.throttleSet, 0, 1), 1.2 * dt);
  } else if (controls.throttleAxis !== 0) {
    state.throttle = clamp(state.throttle + controls.throttleAxis * THROTTLE_RATE * dt, 0, 1);
  }
  if (controls.flapsDown && state.flaps < MAX_FLAP_NOTCH) state.flaps += 1;
  if (controls.flapsUp && state.flaps > 0) state.flaps -= 1;
  if (controls.gearToggle && state.spec.retractable && !state.onGround && state.health.gear > 0.2) {
    state.gearDown = !state.gearDown;
  }
  state.brakes = !!controls.brake;
}
