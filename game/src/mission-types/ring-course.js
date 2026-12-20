// Ring course: fly through every gate in order. Each gate scores by how near its centre you
// pass, multiplied by the streak of consecutive gates; a missed gate breaks the streak.

import * as THREE from '../../vendor/three.module.min.js';
import { createRuleBase, bearingError } from './rule-base.js';
import { createRingGates } from '../effects/ring-gates.js';
import { formatClock } from '../core/units.js';

const PREV = new THREE.Vector3();
const CROSS = new THREE.Vector3();
export const MAX_STREAK_MULTIPLIER = 5;
const BASE_POINTS = 40;
const CENTRE_POINTS = 30;
const SPEED_BAND_POINTS = 10;

// Gives each gate the heading of the course through it.
export function orientGates(gates, startX, startZ) {
  for (let i = 0; i < gates.length; i++) {
    const before = i === 0 ? { x: startX, z: startZ } : gates[i - 1];
    const after = i === gates.length - 1 ? gates[i] : gates[i + 1];
    const from = i === gates.length - 1 ? before : before;
    const dx = after.x - from.x || gates[i].x - before.x;
    const dz = after.z - from.z || gates[i].z - before.z;
    let heading = (Math.atan2(dx, -dz) * 180) / Math.PI;
    if (heading < 0) heading += 360;
    gates[i].heading = heading;
  }
  return gates;
}

export function gatePoints(radial, radius, streak) {
  const accuracy = Math.max(0, 1 - radial / radius);
  const multiplier = Math.min(streak, MAX_STREAK_MULTIPLIER);
  return { points: Math.round((BASE_POINTS + CENTRE_POINTS * accuracy) * multiplier), multiplier, accuracy };
}

export function createRingCourseRule(mission, ctx) {
  const rule = createRuleBase(mission, 'RING COURSE');
  const params = mission.params;
  const gates = params.gates(ctx.world).map((g) => Object.assign({ radius: params.radius || 26 }, g));
  orientGates(gates, ctx.state.pos.x, ctx.state.pos.z);
  const visual = createRingGates(gates);
  ctx.stage.add(visual.group);
  rule.gates = gates;
  rule.current = 0;
  rule.streak = 0;
  rule.bestStreak = 0;
  rule.passed = 0;
  rule.passedFlags = gates.map(() => false);
  rule.lastGate = null;
  PREV.copy(ctx.state.pos);
  let first = true;

  function advance(ctx2, hit, radial) {
    const gate = gates[rule.current];
    if (hit) {
      rule.streak += 1;
      rule.passed += 1;
      rule.passedFlags[rule.current] = true;
      if (rule.streak > rule.bestStreak) rule.bestStreak = rule.streak;
      const scored = gatePoints(radial, gate.radius, rule.streak);
      const band = params.speedBand;
      const kt = ctx2.state.airspeed * 1.943844;
      const inBand = band && kt >= band[0] && kt <= band[1];
      const earned = rule.addScore(scored.points + (inBand ? SPEED_BAND_POINTS * scored.multiplier : 0), 'Gates');
      rule.note('gates');
      if (inBand) rule.note('gatesInBand');
      if (scored.accuracy > 0.8) rule.note('bullseyeGates');
      rule.lastGate = { points: earned, multiplier: scored.multiplier, time: rule.elapsed };
      ctx2.stage.popups.push(`+${earned}`, scored.multiplier > 1 ? `x${scored.multiplier} STREAK` : scored.accuracy > 0.8 ? 'DEAD CENTRE' : '', gate, 'gold');
      ctx2.radio.event(scored.multiplier >= 3 ? 'streak' : scored.accuracy > 0.8 ? 'gateCentre' : 'gate');
    } else {
      rule.streak = 0;
      rule.note('missedGates');
      ctx2.stage.popups.push('MISSED', 'STREAK LOST', gate, 'bad');
      ctx2.radio.event('gateMissed');
    }
    rule.current += 1;
    if (rule.current >= gates.length) {
      const par = params.parTime || 120;
      const timeBonus = Math.max(0, Math.round((par - rule.elapsed) * 3));
      if (timeBonus > 0) rule.addScore(timeBonus, 'Time under par');
      if (rule.passed === gates.length) {
        rule.addScore(100, 'Clean course');
        rule.note('cleanCourse');
      }
      rule.finish(rule.passed >= Math.ceil(gates.length * 0.6), rule.passed === gates.length ? 'ALL GATES FLOWN' : `${rule.passed} OF ${gates.length} GATES`);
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
        const t = before / (before - now);
        CROSS.copy(PREV).lerp(c.state.pos, t);
        const radial = Math.hypot(CROSS.x - gate.x, CROSS.y - gate.y, CROSS.z - gate.z);
        advance(c, radial <= gate.radius, radial);
      } else if (now > 350) {
        advance(c, false, 999);
      }
    }
    PREV.copy(c.state.pos);
    visual.update(rule.current, c.time, rule.passedFlags);
  };

  rule.panel = function panel() {
    const mult = Math.min(Math.max(rule.streak, 1), MAX_STREAK_MULTIPLIER);
    return {
      counterLabel: 'RING',
      done: Math.min(rule.current + 1, gates.length),
      total: gates.length,
      dots: rule.passedFlags.map((p, i) => (i < rule.current ? (p ? 'hit' : 'miss') : i === rule.current ? 'next' : 'todo')),
      lines: [`SCORE ${rule.score}   TIME ${formatClock(rule.elapsed)} / PAR ${formatClock(params.parTime || 120)}`],
      tag: rule.streak >= 2 ? `x${mult} STREAK` : '',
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
    if (rule.current >= gates.length) return { text: 'COURSE COMPLETE', tone: 'good' };
    const gate = gates[rule.current];
    const n = rule.current + 1;
    const turn = bearingError(state, gate.x, gate.z);
    const dy = gate.y - state.pos.y;
    if (Math.abs(turn) < 8 && Math.abs(dy) < gate.radius * 0.8) return { text: `ON LINE FOR GATE ${n}`, tone: 'good' };
    if (Math.abs(turn) >= 8) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR GATE ${n}`, tone: 'warn' };
    return { text: `${dy > 0 ? 'CLIMB' : 'DESCEND'} ${Math.round(Math.abs(dy) * 3.28)} FT FOR GATE ${n}`, tone: 'warn' };
  };

  rule.marks = function marks() {
    return gates.map((g, i) => ({ x: g.x, z: g.z, kind: 'gate', done: i < rule.current, next: i === rule.current }));
  };

  rule.dispose = function dispose() {
    visual.dispose();
  };
  return rule;
}
