// Cargo slalom: gates set left and right of the line, flown with the load net slackened. Every
// gate scores by how centred the CG is at the moment you pass it, so each turn has to be flown
// hard enough to make the gate and then reversed to walk the freight back to the middle.

import * as THREE from '../../vendor/three.module.min.js';
import { createRuleBase, bearingError } from './rule-base.js';
import { orientGates } from './ring-course.js';
import { createRingGates } from '../effects/ring-gates.js';
import { CG_LIMIT_SIDE } from '../flight/cargo-shift.js';
import { formatClock } from '../core/units.js';

const PREV = new THREE.Vector3();
const CROSS = new THREE.Vector3();
const GATE_POINTS = 30;
const BALANCE_POINTS = 90;

// Share of the side limit the CG sits at, 0 (centred) to 1 (against the stops).
export function balanceOffset(cargo) {
  return cargo ? Math.min(1, Math.abs(cargo.side) / CG_LIMIT_SIDE) : 0;
}

export function slalomGatePoints(offset) {
  const balance = Math.max(0, 1 - offset);
  return { points: Math.round(GATE_POINTS + BALANCE_POINTS * balance * balance), balance };
}

function sideText(cargo) {
  const cm = Math.round(Math.abs(cargo ? cargo.side : 0) * 100);
  return cm < 3 ? 'CG CENTRED' : `CG ${cm} CM ${cargo.side > 0 ? 'R' : 'L'}`;
}

export function createCargoSlalomRule(mission, ctx) {
  const rule = createRuleBase(mission, 'CARGO SLALOM');
  const params = mission.params;
  const gates = params.gates(ctx.world).map((g) => Object.assign({ radius: params.radius || 30 }, g));
  orientGates(gates, ctx.state.pos.x, ctx.state.pos.z);
  const visual = createRingGates(gates);
  ctx.stage.add(visual.group);
  // The net is slackened for this job: the freight starts moving at a gentler bank.
  if (ctx.state.cargo && params.grip) ctx.state.cargo.grip = Math.min(ctx.state.cargo.grip, params.grip);
  rule.gates = gates;
  rule.current = 0;
  rule.passed = 0;
  rule.balanced = 0;
  rule.flags = gates.map(() => 'todo');
  PREV.copy(ctx.state.pos);
  let first = true;

  function advance(c, hit) {
    const gate = gates[rule.current];
    if (hit) {
      const offset = balanceOffset(c.state.cargo);
      const scored = slalomGatePoints(offset);
      rule.passed += 1;
      const earned = rule.addScore(scored.points, 'Gates, by balance');
      rule.note('gates');
      if (scored.balance > 0.8) {
        rule.balanced += 1;
        rule.note('balancedGates');
      }
      rule.flags[rule.current] = 'hit';
      c.stage.popups.push(`+${earned}`, scored.balance > 0.8 ? 'LOAD CENTRED' : sideText(c.state.cargo), gate, scored.balance > 0.5 ? 'gold' : 'warn');
      c.radio.event(scored.balance > 0.8 ? 'gateCentre' : 'gate');
    } else {
      rule.flags[rule.current] = 'miss';
      rule.note('missedGates');
      c.stage.popups.push('MISSED', 'NO POINTS', gate, 'bad');
      c.radio.event('gateMissed');
    }
    rule.current += 1;
    if (rule.current >= gates.length) {
      if (rule.balanced === gates.length) rule.addScore(150, 'Every gate centred');
      const par = params.parTime || 100;
      const timeBonus = Math.max(0, Math.round((par - rule.elapsed) * 2));
      if (timeBonus > 0) rule.addScore(timeBonus, 'Time under par');
      rule.finish(rule.passed >= Math.ceil(gates.length * 0.6), `${rule.passed} OF ${gates.length} GATES, ${rule.balanced} CENTRED`);
    }
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    if (first) {
      PREV.copy(c.state.pos);
      first = false;
    }
    if (rule.current < gates.length) {
      const gate = gates[rule.current];
      const rad = (gate.heading * Math.PI) / 180;
      const nx = Math.sin(rad);
      const nz = -Math.cos(rad);
      const before = (PREV.x - gate.x) * nx + (PREV.z - gate.z) * nz;
      const now = (c.state.pos.x - gate.x) * nx + (c.state.pos.z - gate.z) * nz;
      if (before < 0 && now >= 0) {
        CROSS.copy(PREV).lerp(c.state.pos, before / (before - now));
        advance(c, Math.hypot(CROSS.x - gate.x, CROSS.y - gate.y, CROSS.z - gate.z) <= gate.radius);
      } else if (now > 300) {
        advance(c, false);
      }
    }
    PREV.copy(c.state.pos);
    visual.update(rule.current, c.time, rule.flags.map((f) => f === 'hit'));
  };

  rule.panel = function panel(state) {
    const cargo = state && state.cargo;
    return {
      counterLabel: 'SLALOM',
      done: Math.min(rule.current + 1, gates.length),
      total: gates.length,
      dots: rule.flags.map((f, i) => (i === rule.current ? 'next' : f)),
      lines: [`${sideText(cargo)}   CENTRED ${rule.balanced}`, `SCORE ${rule.score}   TIME ${formatClock(rule.elapsed)} / PAR ${formatClock(params.parTime || 100)}`],
      tag: balanceOffset(cargo) < 0.2 ? 'BALANCED' : '',
    };
  };

  // One target object, refilled on each call: the HUD asks for it several times a frame.
  const TARGET = { x: 0, y: 0, z: 0, name: '', radius: 0 };
  const NAMES = gates.map((g, i) => `GATE ${i + 1}`);
  rule.target = function target() {
    const index = Math.min(rule.current, gates.length - 1);
    const gate = gates[index];
    TARGET.x = gate.x;
    TARGET.y = gate.y;
    TARGET.z = gate.z;
    TARGET.name = NAMES[index];
    TARGET.radius = gate.radius;
    return TARGET;
  };

  rule.callout = function callout(state) {
    if (rule.current >= gates.length) return { text: 'SLALOM COMPLETE', tone: 'good' };
    const gate = gates[rule.current];
    const n = rule.current + 1;
    const offset = balanceOffset(state.cargo);
    const turn = bearingError(state, gate.x, gate.z);
    if (offset > 0.5) return { text: `${sideText(state.cargo)}: BANK ${state.cargo.side > 0 ? 'LEFT' : 'RIGHT'} TO WALK IT BACK`, tone: 'warn' };
    if (Math.abs(turn) >= 8) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR GATE ${n}`, tone: 'warn' };
    return { text: `ON LINE FOR GATE ${n} \u00b7 ${sideText(state.cargo)}`, tone: 'good' };
  };

  rule.marks = function marks() {
    return gates.map((g, i) => ({ x: g.x, z: g.z, kind: 'gate', done: i < rule.current, next: i === rule.current }));
  };

  rule.dispose = function dispose() {
    visual.dispose();
  };
  return rule;
}
