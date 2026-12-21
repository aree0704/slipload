// Watches the sortie for the moments that call for a decision and raises the right card:
// the load shifting out of its box, fuel falling under a fifth, a part dropping below 60%.

import { isShifted } from '../flight/cargo-shift.js';
import { buildLoadShiftDecision } from './load-shift-decision.js';
import { buildDivertDecision } from './divert-decision.js';
import { PARTS } from '../flight/damage-model.js';
import { LOW_FUEL_FRACTION } from '../flight/fuel-system.js';

const SHIFT_COOLDOWN = 40;

export function createDecisionTriggers(engine) {
  let shiftAskedAt = -1e9;
  let wasShifted = false;
  let fuelAsked = false;
  let damageAsked = false;
  return {
    update(ctx) {
      const state = ctx.state;
      // A drop or delivery can empty the hold before the countdown expires.
      if (engine.active?.id === 'loadShift' && !state.cargo.crates) engine.clear();
      if (state.crashed || ctx.rule.finished || engine.active) return;
      if (state.onGround && state.groundSpeed < 2) return;
      const shifted = isShifted(state.cargo);
      if (shifted && !wasShifted && ctx.time - shiftAskedAt > SHIFT_COOLDOWN && state.cargo.crates > 1) {
        shiftAskedAt = ctx.time;
        engine.raise(buildLoadShiftDecision(ctx));
        ctx.radio.say('Your load has shifted. Decide: dump some or fly it as it is.', 5);
      }
      wasShifted = shifted;
      if (engine.active) return;
      if (!fuelAsked && state.fuel / state.spec.fuelCapacity < LOW_FUEL_FRACTION && !ctx.rule.divertStrip && !ctx.mission.noDivert) {
        fuelAsked = true;
        engine.raise(buildDivertDecision(ctx, 'fuel'));
        return;
      }
      if (!damageAsked && !ctx.rule.divertStrip && !ctx.mission.noDivert) {
        for (const part of PARTS) {
          if (state.health[part] < 0.6 && state.health[part] < state.startHealth[part] - 0.05) {
            damageAsked = true;
            engine.raise(buildDivertDecision(ctx, 'damage'));
            break;
          }
        }
      }
    },
  };
}
