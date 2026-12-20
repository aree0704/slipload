// Turns the load's position and each part's health into what the pilot feels: total mass, a
// roll pull, a trim offset, weaker stability, an earlier stall, lost lift. One place computes
// the numbers the flight model applies and the HUD prints.

import { GRAVITY, AIR_DENSITY, MS_TO_KT } from '../core/units.js';
import { clamp } from '../core/math-utils.js';
import { CG_LIMIT_SIDE, CG_LIMIT_AFT } from './cargo-shift.js';

const ROLL_PULL_PER_METRE = 1.05;
const WING_ROLL_PULL = 0.36;
const WING_LIFT_LOSS = 0.35;

export function createHandling(spec) {
  return {
    mass: spec.mass,
    cgSide: 0,
    cgAft: 0,
    rollPull: 0,
    cargoRollPull: 0,
    wingRollPull: 0,
    trimShift: 0,
    stability: 1,
    pitchAuthority: 1,
    rollAuthority: 1,
    liftFactor: 1,
    alphaStall: spec.alphaStall,
    dragExtra: 0,
    stallSpeed: 0,
    cleanStallSpeed: 0,
    stallDeltaKt: 0,
    climbRate: 0,
  };
}

// Recomputes the handling numbers from the current fuel, cargo and part health.
export function updateHandling(state) {
  const spec = state.spec;
  const h = state.handling;
  const cargo = state.cargo;
  const health = state.health;
  h.mass = spec.mass + state.fuel + cargo.mass;
  const share = cargo.mass / h.mass;
  // The whole aircraft's centre of gravity moves by the load's share of the mass.
  h.cgSide = cargo.side * share;
  h.cgAft = cargo.aft * share;

  h.cargoRollPull = cargo.side * share * ROLL_PULL_PER_METRE;
  h.wingRollPull = ((1 - health.rightWing) - (1 - health.leftWing)) * WING_ROLL_PULL;
  h.rollPull = h.cargoRollPull + h.wingRollPull;
  h.trimShift = cargo.aft * share * 0.42;
  h.stability = clamp(1 - Math.max(0, cargo.aft) * share * 3.4, 0.35, 1) * (0.6 + 0.4 * health.tail);
  h.pitchAuthority = (0.5 + 0.5 * health.tail) * clamp(1 + Math.min(0, cargo.aft) * share * 2.2, 0.55, 1);
  h.rollAuthority = 0.55 + 0.45 * Math.min(health.leftWing, health.rightWing);
  h.liftFactor = 1 - ((1 - health.leftWing) + (1 - health.rightWing)) * WING_LIFT_LOSS;
  const shiftPenalty = ((Math.abs(cargo.side) / CG_LIMIT_SIDE) * 0.11 + (Math.abs(cargo.aft) / CG_LIMIT_AFT) * 0.13) * Math.min(1.4, share / 0.2);
  h.alphaStall = spec.alphaStall * (1 - shiftPenalty);
  h.dragExtra = (1 - health.airframe) * 0.03 + (Math.abs(cargo.side) + Math.abs(cargo.aft)) * share * 0.03;

  const clFlap = state.flaps * 0.26;
  const clMaxNow = (spec.cl0 + clFlap + spec.clAlpha * h.alphaStall) * h.liftFactor;
  const clMaxClean = spec.cl0 + clFlap + spec.clAlpha * spec.alphaStall;
  h.stallSpeed = Math.sqrt((2 * h.mass * GRAVITY) / (AIR_DENSITY * spec.wingArea * clMaxNow));
  h.cleanStallSpeed = Math.sqrt((2 * (spec.mass + state.fuel) * GRAVITY) / (AIR_DENSITY * spec.wingArea * clMaxClean));
  h.stallDeltaKt = (h.stallSpeed - h.cleanStallSpeed) * MS_TO_KT;
  // Best climb estimate at full power: excess power over weight.
  const v = h.stallSpeed * 1.4;
  const q = 0.5 * AIR_DENSITY * v * v;
  const cl = (h.mass * GRAVITY) / (q * spec.wingArea);
  const drag = q * spec.wingArea * (spec.cd0 + h.dragExtra + spec.inducedK * cl * cl);
  const power = 0.8 * spec.enginePower * (0.35 + 0.65 * health.engine);
  h.climbRate = Math.max(0, (power - drag * v) / (h.mass * GRAVITY));
  return h;
}

// Plain words for the HUD: which way she pulls and how hard, in degrees per second.
export function pullDescription(h) {
  const deg = (h.rollPull * 180) / Math.PI;
  if (Math.abs(deg) < 0.5) return 'FLIES TRUE';
  return `PULLS ${deg > 0 ? 'RIGHT' : 'LEFT'} ${Math.abs(deg).toFixed(1)} DEG/S`;
}

export function trimDescription(h) {
  if (Math.abs(h.cgAft) < 0.01) return 'TRIM NEUTRAL';
  return h.cgAft > 0 ? 'TAIL HEAVY: NOSE RISES' : 'NOSE HEAVY: MORE PULL';
}

// What each damaged part does to handling, for the airframe panel.
export function partEffect(part, health, h) {
  const loss = 1 - health;
  if (loss < 0.02) return '';
  if (part === 'leftWing') return `lift -${Math.round(loss * WING_LIFT_LOSS * 100)}% pulls left`;
  if (part === 'rightWing') return `lift -${Math.round(loss * WING_LIFT_LOSS * 100)}% pulls right`;
  if (part === 'engine') return `power -${Math.round(loss * 65)}%`;
  if (part === 'tail') return `pitch -${Math.round(loss * 50)}% wanders`;
  if (part === 'gear') return `drag x${(1 + loss * 3).toFixed(1)} on roll`;
  if (part === 'airframe') return `drag +${Math.round(loss * 90)}%`;
  return '';
}
