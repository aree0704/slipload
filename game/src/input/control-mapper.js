// Maps keyboard and mouse to the flight controls and to the sortie's one-shot actions
// (camera, pause, restart, decision keys).

import { clearControlEvents } from '../flight/control-response.js';

export const KEYS = {
  pitchDown: ['KeyW', 'ArrowUp'],
  pitchUp: ['KeyS', 'ArrowDown'],
  rollLeft: ['KeyA', 'ArrowLeft'],
  rollRight: ['KeyD', 'ArrowRight'],
  yawLeft: ['KeyQ'],
  yawRight: ['KeyE'],
  throttleUp: ['KeyR', 'ShiftLeft', 'Equal'],
  throttleDown: ['KeyF', 'ControlLeft', 'Minus'],
  flapsDown: ['KeyX'],
  flapsUp: ['KeyZ'],
  gear: ['KeyG'],
  brake: ['KeyB'],
  action: ['Space'],
  camera: ['KeyC'],
  pause: ['Escape', 'KeyP'],
  restart: ['Backspace'],
  decide1: ['Digit1', 'Numpad1'],
  decide2: ['Digit2', 'Numpad2'],
};

// Fills `controls` for this step from the devices; returns the one-shot actions pressed.
export function readControls(keyboard, mouse, controls) {
  clearControlEvents(controls);
  let pitch = 0;
  let roll = 0;
  if (keyboard.anyHeld(KEYS.pitchUp)) pitch += 1;
  if (keyboard.anyHeld(KEYS.pitchDown)) pitch -= 1;
  if (keyboard.anyHeld(KEYS.rollRight)) roll += 1;
  if (keyboard.anyHeld(KEYS.rollLeft)) roll -= 1;
  if (mouse && mouse.stick.active) {
    // Mouse back (down the screen) pulls the nose up, as a stick does.
    pitch += mouse.stick.y;
    roll += mouse.stick.x;
  }
  controls.pitch = Math.max(-1, Math.min(1, pitch));
  controls.roll = Math.max(-1, Math.min(1, roll));
  controls.yaw = (keyboard.anyHeld(KEYS.yawRight) ? 1 : 0) - (keyboard.anyHeld(KEYS.yawLeft) ? 1 : 0);
  controls.throttleAxis = (keyboard.anyHeld(KEYS.throttleUp) ? 1 : 0) - (keyboard.anyHeld(KEYS.throttleDown) ? 1 : 0);
  controls.throttleSet = null;
  if (mouse) {
    const wheel = mouse.takeWheel();
    if (wheel !== 0) controls.throttleAxis += wheel * 4;
  }
  controls.brake = keyboard.anyHeld(KEYS.brake);
  controls.flapsDown = keyboard.anyPressed(KEYS.flapsDown);
  controls.flapsUp = keyboard.anyPressed(KEYS.flapsUp);
  controls.gearToggle = keyboard.anyPressed(KEYS.gear);
  controls.action = keyboard.anyPressed(KEYS.action);
  controls.actionHeld = keyboard.anyHeld(KEYS.action);
  return {
    camera: keyboard.anyPressed(KEYS.camera),
    pause: keyboard.anyPressed(KEYS.pause),
    restart: keyboard.anyPressed(KEYS.restart),
    decide: keyboard.anyPressed(KEYS.decide1) ? 0 : keyboard.anyPressed(KEYS.decide2) ? 1 : -1,
  };
}
