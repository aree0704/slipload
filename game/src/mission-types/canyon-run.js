// Low-level run: stay below a height ceiling over the ground through a line of checkpoints.
// Every second below the line scores (more the lower you are, above a safety floor); every
// second above it costs points and counts as "seen". Checkpoints are ground beams, not rings:
// you pass them by flying within their radius. Low and fast means hard turns, so the freight
// slides; the ceiling forbids climbing out to sort it.

import { createRuleBase, bearingError } from './rule-base.js';
import { THEME, panel, text, fitText, bar } from '../hud/hud-theme.js';
import { formatClock, toFeet } from '../core/units.js';

const LOW_POINTS_PER_SECOND = 6;
const SEEN_PENALTY_PER_SECOND = 12;
const CHECKPOINT_POINTS = 50;

export function createCanyonRunRule(mission, ctx) {
  const rule = createRuleBase(mission, 'CANYON RUN');
  const params = mission.params;
  const ceiling = params.ceiling; // metres above ground
  const floor = params.floor || 8;
  const points = params.checkpoints(ctx.world).map((p) => Object.assign({ radius: params.radius || 60, done: false }, p));
  for (const p of points) p.y = Math.max(ctx.world.heightAt(p.x, p.z), ctx.world.waterLevel);
  rule.checkpoints = points;
  rule.current = 0;
  rule.lowSeconds = 0;
  rule.seenSeconds = 0;
  rule.state = 'low';
  let pending = 0;
  let wasAbove = false;

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    if (rule.current < points.length && !s.onGround) {
      const above = s.agl > ceiling;
      if (above) {
        rule.seenSeconds += c.dt;
        pending -= SEEN_PENALTY_PER_SECOND * c.dt;
        if (!wasAbove) c.radio.event('ceilingBust');
      } else if (s.agl > floor) {
        rule.lowSeconds += c.dt;
        // Lower is worth more: full rate at the floor, half at the ceiling.
        const depth = 1 - (s.agl - floor) / Math.max(1, ceiling - floor);
        pending += LOW_POINTS_PER_SECOND * (0.5 + 0.5 * depth) * c.dt;
        if (rule.lowSeconds > 20 && Math.floor(rule.lowSeconds) % 20 === 0) c.radio.event('underCeiling');
      }
      wasAbove = above;
      rule.state = above ? 'seen' : s.agl <= floor ? 'floor' : 'low';
      // Bank the running points in whole numbers.
      if (pending >= 1 || pending <= -1) {
        const whole = Math.trunc(pending);
        pending -= whole;
        rule.addScore(whole, whole > 0 ? 'Seconds under the ceiling' : 'Seen above the ceiling');
      }
      const cp = points[rule.current];
      if (Math.hypot(s.pos.x - cp.x, s.pos.z - cp.z) < cp.radius) {
        cp.done = true;
        const earned = rule.addScore(CHECKPOINT_POINTS, 'Checkpoints');
        rule.note('checkpoints');
        c.stage.popups.push(`+${earned}`, above ? 'CHECKPOINT (SEEN)' : 'CHECKPOINT LOW', { x: cp.x, y: s.pos.y + 6, z: cp.z }, 'gold');
        c.radio.event('checkpoint');
        rule.current += 1;
        if (rule.current >= points.length) {
          if (rule.seenSeconds < 0.5) {
            rule.addScore(150, 'Never seen');
            rule.note('neverSeen');
          }
          rule.finish(true, rule.seenSeconds < 0.5 ? 'RUN COMPLETE UNSEEN' : `RUN COMPLETE, SEEN ${Math.round(rule.seenSeconds)} S`);
        }
      }
    }
    const marks = points.map((p, i) => ({ x: p.x, y: p.y, z: p.z, radius: p.radius * 0.5, color: p.done ? 0x4ef08a : i === rule.current ? 0xffd23c : 0xff8a3c, beam: p.done ? 0 : Math.max(20, ceiling) }));
    c.stage.markers.set(marks, c.time);
  };

  rule.panel = function panel_() {
    return {
      counterLabel: 'CHECKPOINT',
      done: Math.min(rule.current + 1, points.length),
      total: points.length,
      dots: points.map((p, i) => (p.done ? 'hit' : i === rule.current ? 'next' : 'todo')),
      lines: [`CEILING ${Math.round(toFeet(ceiling))} FT AGL   LOW ${Math.round(rule.lowSeconds)} S   SEEN ${Math.round(rule.seenSeconds)} S`],
      tag: rule.state === 'seen' ? 'SEEN!' : rule.seenSeconds < 0.5 ? 'UNSEEN' : '',
    };
  };

  rule.target = function target() {
    const p = points[Math.min(rule.current, points.length - 1)];
    return { x: p.x, y: p.y + ceiling * 0.5, z: p.z, name: p.name || `CHECKPOINT ${Math.min(rule.current + 1, points.length)}` };
  };

  rule.callout = function callout(state) {
    if (rule.current >= points.length) return { text: 'RUN COMPLETE', tone: 'good' };
    if (state.agl > ceiling) return { text: `ABOVE THE CEILING: DESCEND ${Math.round(toFeet(state.agl - ceiling))} FT`, tone: 'bad' };
    const p = points[rule.current];
    const turn = bearingError(state, p.x, p.z);
    if (Math.abs(turn) > 15) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR CHECKPOINT ${rule.current + 1}`, tone: 'warn' };
    return { text: `UNDER THE CEILING \u00b7 ${Math.round(toFeet(ceiling - state.agl))} FT TO SPARE`, tone: 'good' };
  };

  rule.marks = function marks() {
    return points.map((p, i) => ({ x: p.x, z: p.z, kind: 'gate', done: p.done, next: i === rule.current }));
  };

  // Own HUD element: height against the ceiling as a bar, with the points rate.
  rule.drawHud = function drawHud(g, rect, state) {
    const above = state.agl > ceiling;
    panel(g, rect.x, rect.y, rect.w, rect.h, null, above ? THEME.bad : THEME.good);
    text(g, 'CEILING', rect.x + 10, rect.y + 17, 11, above ? THEME.bad : THEME.good);
    text(g, `${Math.round(toFeet(state.agl))} / ${Math.round(toFeet(ceiling))} FT AGL`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    bar(g, rect.x + 180, rect.y + 12, rect.w - 300, 10, Math.min(1, state.agl / (ceiling * 1.5)), above ? THEME.bad : THEME.good, 'rgba(255,255,255,0.12)');
    g.fillStyle = THEME.amber;
    g.fillRect(rect.x + 180 + (rect.w - 300) / 1.5, rect.y + 8, 2, 18);
    fitText(g, above ? `-${SEEN_PENALTY_PER_SECOND} PTS/S SEEN` : `+${LOW_POINTS_PER_SECOND} PTS/S LOW  ${formatClock(rule.elapsed)}`, rect.x + rect.w - 112, rect.y + 33, 104, 11, above ? THEME.bad : THEME.good);
  };
  return rule;
}
