// Crop dusting: spray the marked lanes of a field. SPACE turns the boom on and off. Spray only
// counts between 2 and 8 m above the crop, within a boom width of the lane line; higher, it drifts
// away and the chemical is wasted. The hopper is a liquid load: it sloshes like the water tank
// and empties as you spray, so the aircraft gets lighter and the CG moves back through the run.
// Score by coverage per lane, with a bonus for a field finished clean.

import { createRuleBase, bearingError } from './rule-base.js';
import { emitCropSpray } from '../effects/spray-effects.js';
import { THEME, panel, text, fitText, bar } from '../hud/hud-theme.js';
import { formatClock, toFeet } from '../core/units.js';

const SAMPLE_SPACING = 10;
const BOOM_HALF = 9;
const SPRAY_MIN = 2;
const SPRAY_MAX = 8;
const FLOW_KG_S = 5;
const SLOSH_GRIP = 0.34;
const DONE_SHARE = 0.85;

export function createCropDustingRule(mission, ctx) {
  const rule = createRuleBase(mission, 'CROP DUSTING');
  const params = mission.params;
  const lanes = params.lanes(ctx.world).map((l) => {
    const length = Math.hypot(l.bx - l.ax, l.bz - l.az);
    const n = Math.max(2, Math.round(length / SAMPLE_SPACING));
    return Object.assign({ length, samples: new Array(n).fill(false), covered: 0, done: false }, l);
  });
  rule.lanes = lanes;
  rule.current = 0;
  rule.boom = false;
  rule.hopper = params.hopperKg || 300;
  rule.wasted = 0;
  const hopperFull = rule.hopper;
  const netGrip = ctx.state.cargo.grip;
  const dryMass = ctx.state.cargo.mass;

  function coverage(lane) {
    return lane.covered / lane.samples.length;
  }

  function laneProgress(lane, x, z) {
    const dx = lane.bx - lane.ax;
    const dz = lane.bz - lane.az;
    const t = ((x - lane.ax) * dx + (z - lane.az) * dz) / (lane.length * lane.length);
    const across = Math.abs((x - lane.ax) * dz - (z - lane.az) * dx) / lane.length;
    return { t, across };
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    if (c.controls.action) rule.boom = !rule.boom;
    const spraying = rule.boom && rule.hopper > 0 && !s.onGround;
    if (spraying) {
      const used = Math.min(rule.hopper, FLOW_KG_S * c.dt);
      rule.hopper -= used;
      emitCropSpray(c.stage.smoke, c.stage.rng, s.pos.x, s.pos.y - 1.2, s.pos.z, s.vel);
      if (s.agl > SPRAY_MAX || s.agl < SPRAY_MIN) {
        rule.wasted += used;
      } else {
        let hitAny = false;
        for (const lane of lanes) {
          const p = laneProgress(lane, s.pos.x, s.pos.z);
          if (p.across > BOOM_HALF || p.t < -0.02 || p.t > 1.02) continue;
          const i = Math.min(lane.samples.length - 1, Math.max(0, Math.floor(p.t * lane.samples.length)));
          hitAny = true;
          if (!lane.samples[i]) {
            lane.samples[i] = true;
            lane.covered += 1;
            if (!lane.done && coverage(lane) >= DONE_SHARE) {
              lane.done = true;
              const earned = rule.addScore(Math.round(90 * coverage(lane)), 'Lanes sprayed');
              rule.note('lanes');
              c.stage.popups.push(`+${earned}`, `LANE ${lanes.indexOf(lane) + 1} ${Math.round(coverage(lane) * 100)}%`, { x: s.pos.x, y: s.pos.y + 6, z: s.pos.z }, 'gold');
              c.radio.event('gate');
            }
          }
        }
        if (!hitAny) rule.wasted += used;
      }
    }
    // The hopper rides with the freight and sloshes while it holds liquid.
    s.cargo.mass = dryMass + rule.hopper;
    s.cargo.grip = rule.hopper > 10 ? Math.min(netGrip, SLOSH_GRIP) : netGrip;
    const next = lanes.findIndex((l) => !l.done);
    rule.current = next < 0 ? lanes.length : next;
    if (rule.current >= lanes.length && !rule.finished) {
      const wasteShare = rule.wasted / hopperFull;
      if (wasteShare < 0.15) rule.addScore(120, 'Clean field, little drift');
      rule.addScore(Math.max(0, Math.round(((params.parTime || 200) - rule.elapsed) * 1.5)), 'Time under par');
      rule.finish(true, `FIELD SPRAYED, ${Math.round(wasteShare * 100)}% DRIFTED`);
    } else if (rule.hopper <= 0 && !rule.finished) {
      const done = lanes.filter((l) => l.done).length;
      rule.finish(done >= Math.ceil(lanes.length / 2), `HOPPER EMPTY: ${done} OF ${lanes.length} LANES`);
    }
    const marks = [];
    lanes.forEach((l, i) => {
      if (l.done) return;
      const color = i === rule.current ? 0xffd23c : 0xff8a3c;
      marks.push({ x: l.ax, y: c.world.heightAt(l.ax, l.az), z: l.az, radius: 5, color, beam: i === rule.current ? 40 : 14 });
      marks.push({ x: l.bx, y: c.world.heightAt(l.bx, l.bz), z: l.bz, radius: 5, color, beam: i === rule.current ? 40 : 14 });
    });
    c.stage.markers.set(marks, c.time);
  };

  rule.panel = function panel_() {
    const total = lanes.reduce((sum, l) => sum + coverage(l), 0) / lanes.length;
    return {
      counterLabel: 'LANES',
      done: lanes.filter((l) => l.done).length,
      total: lanes.length,
      dots: lanes.map((l, i) => (l.done ? 'hit' : i === rule.current ? 'next' : 'todo')),
      lines: [`COVERAGE ${Math.round(total * 100)}%   HOPPER ${Math.round(rule.hopper)} KG   ${formatClock(rule.elapsed)}`],
      tag: rule.boom ? 'BOOM ON' : '',
    };
  };

  rule.target = function target() {
    const lane = lanes[Math.min(rule.current, lanes.length - 1)];
    return { x: lane.ax, y: ctx.world.heightAt(lane.ax, lane.az) + 5, z: lane.az, name: `LANE ${Math.min(rule.current + 1, lanes.length)}` };
  };

  rule.callout = function callout(state) {
    if (rule.current >= lanes.length) return { text: 'FIELD DONE', tone: 'good' };
    const lane = lanes[rule.current];
    const p = laneProgress(lane, state.pos.x, state.pos.z);
    if (p.across < BOOM_HALF * 2 && p.t > -0.1 && p.t < 1.05) {
      if (!rule.boom) return { text: 'ON THE LANE: BOOM ON (SPACE)', tone: 'warn' };
      if (state.agl > SPRAY_MAX) return { text: `TOO HIGH: SPRAY DRIFTS. DOWN ${Math.round(toFeet(state.agl - SPRAY_MAX))} FT`, tone: 'bad' };
      if (state.agl < SPRAY_MIN) return { text: 'TOO LOW: LIFT A LITTLE', tone: 'bad' };
      return { text: `SPRAYING LANE ${rule.current + 1} \u00b7 ${Math.round(coverage(lane) * 100)}%`, tone: 'good' };
    }
    const turn = bearingError(state, lane.ax, lane.az);
    if (Math.abs(turn) > 12) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR LANE ${rule.current + 1}`, tone: 'warn' };
    return { text: `LINE UP FOR LANE ${rule.current + 1}, DOWN TO 15 FT`, tone: 'warn' };
  };

  rule.marks = function marks() {
    return lanes.map((l, i) => ({ x: (l.ax + l.bx) / 2, z: (l.az + l.bz) / 2, kind: 'lane', done: l.done, next: i === rule.current }));
  };

  // Own HUD element: the spray height band, boom state and per-lane coverage bars.
  rule.drawHud = function drawHud(g, rect, state) {
    const inBand = state.agl >= SPRAY_MIN && state.agl <= SPRAY_MAX;
    panel(g, rect.x, rect.y, rect.w, rect.h, null, rule.boom ? (inBand ? THEME.good : THEME.bad) : THEME.amber);
    text(g, rule.boom ? 'BOOM ON' : 'BOOM OFF', rect.x + 10, rect.y + 17, 11, rule.boom ? THEME.good : THEME.amber);
    text(g, `${Math.round(toFeet(state.agl))} FT \u00b7 BAND ${Math.round(toFeet(SPRAY_MIN))}-${Math.round(toFeet(SPRAY_MAX))}`, rect.x + 10, rect.y + 33, 12, inBand ? THEME.good : THEME.text);
    const bw = Math.min(28, (rect.w - 330) / lanes.length - 4);
    lanes.forEach((l, i) => {
      bar(g, rect.x + 190 + i * (bw + 4), rect.y + 12, bw, 10, coverage(l), l.done ? THEME.good : THEME.amber, 'rgba(255,255,255,0.12)');
    });
    fitText(g, `HOPPER ${Math.round(rule.hopper)} KG \u00b7 DRIFT ${Math.round(rule.wasted)} KG`, rect.x + 190, rect.y + 36, rect.w - 200, 11, THEME.text);
  };

  rule.dispose = function dispose() {
    ctx.state.cargo.grip = netGrip;
  };
  return rule;
}
