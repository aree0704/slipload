// SLIPLOAD's signature rule: unsecured freight slides when you bank or pitch hard. The load's
// position moves the centre of gravity; the aircraft then pulls, trims and stalls differently
// until you fly the load back, jettison it or land and re-lash it.

import { clamp } from '../core/math-utils.js';

export const CG_LIMIT_SIDE = 0.6;
export const CG_LIMIT_AFT = 0.5;
export const SHIFT_ALERT = 0.22;
const SLIDE_RATE_SIDE = 1.5;
const SLIDE_RATE_AFT = 1.1;
const BASE_GRIP = 0.4;

// load: { mass (kg), crates }. grip is the bank (as sin) the cargo net holds before freight moves.
export function createCargo(load, refits) {
  const crates = load ? load.crates : 0;
  const mass = load ? load.mass : 0;
  return {
    mass,
    crates,
    crateMass: crates > 0 ? mass / crates : 0,
    side: 0,
    aft: 0,
    grip: BASE_GRIP + ((refits && refits.ratchetStraps) ? 0.14 : 0),
    slideMetres: 0,
    worstShift: 0,
    sliding: false,
    jettisoned: 0,
    relashed: 0,
  };
}

// Bank angle in degrees past which the freight starts to slide sideways.
export function slideBankDegrees(cargo) {
  return (Math.asin(Math.min(1, cargo.grip)) * 180) / Math.PI;
}

// Size of the shift as a share of the limits, 0 (centred) to 1 (hard against the wall).
export function shiftAmount(cargo) {
  return Math.max(Math.abs(cargo.side) / CG_LIMIT_SIDE, Math.abs(cargo.aft) / CG_LIMIT_AFT);
}

export function isShifted(cargo) {
  return cargo.mass > 0 && (Math.abs(cargo.side) > SHIFT_ALERT || Math.abs(cargo.aft) > SHIFT_ALERT);
}

// One step of sliding: the sideways drive is bank, roll rate and slip; the fore-aft drive is
// pitch attitude and g. Freight only moves while the drive beats the grip of the net.
export function stepCargoShift(state, dt) {
  const cargo = state.cargo;
  cargo.sliding = false;
  if (!cargo || cargo.mass <= 0 || state.crashed) return;
  if (state.onGround && state.groundSpeed < 1) return;
  const driveSide = Math.sin(state.bank) + state.rates.roll * 0.16 + state.beta * 1.4;
  const driveAft = Math.sin(state.pitch) * 1.05 + (state.gLoad - 1) * 0.2;
  const beforeSide = cargo.side;
  const beforeAft = cargo.aft;
  if (Math.abs(driveSide) > cargo.grip) {
    cargo.side = clamp(cargo.side + Math.sign(driveSide) * (Math.abs(driveSide) - cargo.grip) * SLIDE_RATE_SIDE * dt, -CG_LIMIT_SIDE, CG_LIMIT_SIDE);
  }
  if (Math.abs(driveAft) > cargo.grip) {
    cargo.aft = clamp(cargo.aft + Math.sign(driveAft) * (Math.abs(driveAft) - cargo.grip) * SLIDE_RATE_AFT * dt, -CG_LIMIT_AFT, CG_LIMIT_AFT);
  }
  const moved = Math.abs(cargo.side - beforeSide) + Math.abs(cargo.aft - beforeAft);
  if (moved > 0) {
    cargo.sliding = true;
    cargo.slideMetres += moved;
  }
  const amount = shiftAmount(cargo);
  if (amount > cargo.worstShift) cargo.worstShift = amount;
}

// Throws crates out of the door: less mass, and what is left is pulled back toward the centre.
export function jettisonCrates(cargo, count) {
  const n = Math.min(count, cargo.crates);
  if (n <= 0) return 0;
  const keep = (cargo.crates - n) / cargo.crates;
  cargo.crates -= n;
  cargo.mass = cargo.crates * cargo.crateMass;
  cargo.side *= keep * 0.35;
  cargo.aft *= keep * 0.35;
  cargo.jettisoned += n;
  return n;
}

// Stopped on the ground: the load is put back and lashed down.
export function relashCargo(cargo) {
  if (Math.abs(cargo.side) < 0.01 && Math.abs(cargo.aft) < 0.01) return false;
  cargo.side = 0;
  cargo.aft = 0;
  cargo.relashed += 1;
  return true;
}

// Delivering crates (an air drop) lightens the aircraft without moving what remains.
export function unloadCrates(cargo, count) {
  const n = Math.min(count, cargo.crates);
  cargo.crates -= n;
  cargo.mass = cargo.crates * cargo.crateMass;
  if (cargo.crates === 0) {
    cargo.side = 0;
    cargo.aft = 0;
  }
  return n;
}
