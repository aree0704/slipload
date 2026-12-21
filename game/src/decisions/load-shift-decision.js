// The load-shift decision: the freight has slid. Jettison part of it (lose points and mass,
// get the balance back) or press on with the aircraft pulling and stalling sooner for a bonus.

import { jettisonCrates, isShifted } from '../flight/cargo-shift.js';
import { createHandling, updateHandling } from '../flight/handling-modifiers.js';
import { toKnots } from '../core/units.js';

export const JETTISON_COST = 45;
export const PRESS_ON_FACTOR = 1.5;

function pullText(h) {
  const deg = (h.rollPull * 180) / Math.PI;
  return Math.abs(deg) < 0.5 ? 'FLIES TRUE' : `PULLS ${deg > 0 ? 'R' : 'L'} ${Math.abs(deg).toFixed(1)}\u00b0/S`;
}

export function buildLoadShiftDecision(ctx) {
  const state = ctx.state;
  const cargo = state.cargo;
  // Refresh the preview from the current flaps, fuel, damage and remaining
  // freight. An air drop can change the count while this choice is open.
  const requested = Math.ceil(cargo.crates / 3);
  const preview = { spec: state.spec, health: state.health, cargo: {}, handling: createHandling(state.spec) };
  function afterJettison() {
    preview.fuel = state.fuel;
    preview.flaps = state.flaps;
    Object.assign(preview.cargo, cargo);
    jettisonCrates(preview.cargo, requested);
    return Math.round(toKnots(updateHandling(preview).stallSpeed));
  }
  const hNow = state.handling;
  return {
    id: 'loadShift',
    title: 'LOAD HAS SHIFTED',
    seconds: 15,
    defaultIndex: 1,
    options: [
      {
        get label() {
          const n = Math.min(requested, cargo.crates);
          return `JETTISON ${n} CRATE${n === 1 ? '' : 'S'}`;
        },
        get consequence() {
          const n = Math.min(requested, cargo.crates);
          return `−${n * JETTISON_COST} PTS  ·  −${Math.round(n * cargo.crateMass)} KG  ·  STALL ${afterJettison()} KT`;
        },
        apply(c) {
          const stall = afterJettison();
          const n = jettisonCrates(c.state.cargo, requested);
          const kg = Math.round(n * cargo.crateMass);
          c.rule.addScore(-n * JETTISON_COST, 'Freight jettisoned');
          c.rule.note('jettisoned', n);
          for (let i = 0; i < n; i++) c.stage.drops.drop('crate', c.state.pos, c.state.vel, null);
          c.radio.say(`${n} crate${n > 1 ? 's' : ''} out the door. Check your trim.`, 4);
          return [`${n} CRATES GONE: -${n * JETTISON_COST} PTS, -${kg} KG`, `STALL NOW ${stall} KT`];
        },
      },
      {
        label: 'PRESS ON',
        get consequence() {
          return `×${PRESS_ON_FACTOR} PTS WHILE SHIFTED  ·  STALL ${Math.round(toKnots(hNow.stallSpeed))} KT`;
        },
        apply(c) {
          c.rule.pressOnFactor = PRESS_ON_FACTOR;
          c.rule.note('pressedOn');
          c.radio.say('Pressing on with it loose. Hold her straight and keep the speed up.', 4);
          return [`POINTS x${PRESS_ON_FACTOR} WHILE THE LOAD IS SHIFTED`, `STALL +${hNow.stallDeltaKt.toFixed(0)} KT, ${pullText(hNow)}`];
        },
      },
    ],
  };
}

// The factor objective points earn right now: the press-on bonus only pays while still shifted.
export function pressOnMultiplier(rule, state) {
  return rule.pressOnFactor && isShifted(state.cargo) ? rule.pressOnFactor : 1;
}
