// Moves the aircraft model with the flight state: placement, propellers, control surfaces,
// flaps, gear, the blinking beacon and the wreck pose after a crash.

import { animatePropeller } from './parts/propeller.js';
import { animateLandingGear } from './parts/landing-gear.js';
import { damp } from '../core/math-utils.js';

export function createAircraftAnimator(aircraft) {
  const parts = aircraft.parts;
  let flapAngle = 0;
  let blink = 0;
  return {
    update(state, dt) {
      const group = aircraft.group;
      parts.bay?.update(state.cargo);
      group.position.copy(state.pos);
      group.quaternion.copy(state.quat);
      for (const prop of parts.propellers) animatePropeller(prop, state.engine.rpm, dt);
      if (parts.gear.wheels) animateLandingGear(parts.gear, state.groundSpeed, state.onGround, state.gearDown, state.spec.retractable, dt);

      const stick = state.stick;
      for (const a of parts.wings.ailerons) a.pivot.rotation.x = stick.roll * 0.35 * a.side;
      parts.tail.elevator.rotation.x = -stick.pitch * 0.4;
      parts.tail.rudder.rotation.y = stick.yaw * 0.45;
      flapAngle = damp(flapAngle, state.flaps * 0.32, 4, dt);
      for (const flap of parts.wings.flaps) flap.rotation.x = flapAngle;

      blink += dt;
      parts.tail.beacon.visible = blink % 1.2 < 0.25;
      if (state.crashed) {
        for (const prop of parts.propellers) {
          prop.disc.visible = false;
          prop.ring.visible = false;
          prop.blades.visible = true;
        }
      }
    },
  };
}
