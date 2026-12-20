// The load-shift decision: the freight has slid. Jettison part of it (lose points and mass,
// get the balance back) or press on with the aircraft pulling and stalling sooner for a bonus.

import { jettisonCrates, isShifted } from '../flight/cargo-shift.js';
import { createHandling, updateHandling } from '../flight/handling-modifiers.js';
import { toKnots } from '../core/units.js';

export const JETTISON_COST = 45;
export const PRESS_ON_FACTOR = 1.5;

// Handling numbers for the same aircraft with a changed load, without touching the real one.
export function previewHandling(state, cargo) {
  const copy = { spec: state.spec, fuel: state.fuel, flaps: state.flaps, health: state.health, cargo, handling: createHandling(state.spec) };
  return updateHandling(copy);
}

function pullText(h) {
  const deg = (h.rollPull * 180) / Math.PI;
  return Math.abs(deg) < 0.5 ? 'FLIES TRUE' : `PULLS ${deg > 0 ? 'R' : 'L'} ${Math.abs(deg).toFixed(1)}\u00b0/S`;
}

export function buildLoadShiftDecision(ctx) {
  const state = ctx.state;
  const cargo = state.cargo;
  const count = Math.max(1, Math.ceil(cargo.crates / 3));
  const after = Object.assign({}, cargo);
  jettisonCrates(after, count);
  const hAfter = previewHandling(state, after);
  const hNow = state.handling;
  const kg = Math.round(count * cargo.crateMass);
  return {
    id: 'loadShift',
    title: 'LOAD HAS SHIFTED',
    seconds: 15,
    defaultIndex: 1,
    options: [
      {
        label: `JETTISON ${count} CRATE${count > 1 ? 'S' : ''}`,
        lines: [`-${count * JETTISON_COST} PTS  -${kg} KG  STALL ${Math.round(toKnots(hAfter.stallSpeed))} KT`, `CG BACK IN THE BOX  ${pullText(hAfter)}`],
        apply(c) {
          const n = jettisonCrates(c.state.cargo, count);
          c.rule.addScore(-n * JETTISON_COST, 'Freight jettisoned');
          c.rule.note('jettisoned', n);
          for (let i = 0; i < n; i++) c.stage.drops.drop('crate', c.state.pos, c.state.vel, null);
          c.radio.say(`${n} crate${n > 1 ? 's' : ''} out the door. She should fly straight now.`, 4);
          return [`${n} CRATES GONE: -${n * JETTISON_COST} PTS, -${kg} KG`, `STALL NOW ${Math.round(toKnots(hAfter.stallSpeed))} KT`];
        },
      },
      {
        label: 'PRESS ON SHIFTED',
        lines: [`POINTS x${PRESS_ON_FACTOR} WHILE SHIFTED  STALL ${Math.round(toKnots(hNow.stallSpeed))} KT (+${hNow.stallDeltaKt.toFixed(0)})`, `${pullText(hNow)}  FLY IT BACK OR LAND TO RE-LASH`],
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
