// Engine-out glide: the engine quits at a set point (or time) of the sortie and does not come
// back. Glide to a strip using the live reach prediction; the freight's weight and where it has
// slid decide how far she glides and how fast she must fly to stay above the stall. Jettisoning
// crates on the decision card buys glide range. Score by landing quality and distance glided.

import { createRuleBase, bearingError } from './rule-base.js';
import { failEngine } from '../flight/engine-thrust.js';
import { scoreLanding, isOnStrip } from '../flight/landing-score.js';
import { THEME, panel, text, fitText } from '../hud/hud-theme.js';
import { formatDistance } from '../core/units.js';

export function createEngineOutGlideRule(mission, ctx) {
  const rule = createRuleBase(mission, 'ENGINE-OUT GLIDE');
  const params = mission.params;
  const strip = ctx.world.strips.find((s) => s.id === params.strip);
  rule.strip = strip;
  rule.failed = false;
  rule.failAt = params.failAfter || 6;
  rule.glided = 0;
  let failPos = null;
  let scored = false;

  function reachInfo(c) {
    const s = c.state;
    const d = Math.hypot(strip.x - s.pos.x, strip.z - s.pos.z);
    const height = Math.max(0, s.pos.y - strip.elevation);
    // Glide ratio falls with mass and with a shifted load (more trim drag).
    const ratio = (params.glideRatio || 9) * (s.spec.mass / s.handling.mass) * (1 - 0.18 * Math.min(1, Math.abs(s.cargo.side) / 0.6));
    return { distance: d, reach: height * ratio, ratio };
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    if (!rule.failed && rule.elapsed >= rule.failAt) {
      rule.failed = true;
      failEngine(s);
      failPos = { x: s.pos.x, z: s.pos.z };
      c.radio.event('engineOut');
      c.stage.popups.push('ENGINE OUT', 'BEST GLIDE', { x: s.pos.x, y: s.pos.y + 10, z: s.pos.z }, 'bad');
    }
    if (rule.failed && failPos && !s.onGround) rule.glided = Math.hypot(s.pos.x - failPos.x, s.pos.z - failPos.z);
    if (rule.failed && !s.onGround) {
      const r = reachInfo(c);
      if (r.reach > r.distance * 1.1) c.radio.event('inReach');
    }
    if (s.touchdown && !scored && rule.failed) {
      scored = true;
      const landing = scoreLanding(s.touchdown, s.spec);
      rule.landing = landing;
      if (s.touchdown.strip && s.touchdown.strip.id === strip.id) {
        rule.addScore(landing.total * 3, 'Dead-stick landing');
        rule.addScore(Math.round(rule.glided / 10), 'Distance glided');
        rule.note('deadStick');
      } else {
        rule.addScore(Math.round(landing.total), 'Off-field landing');
      }
    }
    if (scored && s.onGround && s.groundSpeed < 1 && !s.crashed) {
      const onStrip = isOnStrip(strip, s.pos.x, s.pos.z, 20);
      rule.finish(onStrip, onStrip ? `DEAD-STICK ON ${strip.name}` : 'SAFE OFF-FIELD LANDING');
    }
  };

  rule.panel = function panel_() {
    return {
      counterLabel: 'GLIDE',
      done: rule.failed ? 1 : 0,
      total: 1,
      dots: [rule.failed ? 'next' : 'todo'],
      lines: [rule.failed ? `GLIDED ${formatDistance(rule.glided)} TO ${strip.name}` : `ENGINE QUITS IN ${Math.max(0, Math.ceil(rule.failAt - rule.elapsed))} S`],
      tag: rule.failed ? 'ENGINE OUT' : '',
    };
  };

  rule.target = function target() {
    return { x: strip.x, y: strip.elevation, z: strip.z, name: strip.name };
  };

  rule.callout = function callout(state) {
    if (!rule.failed) return { text: 'CRUISE: SOMETHING SOUNDS WRONG UP FRONT', tone: 'warn' };
    const turn = bearingError(state, strip.x, strip.z);
    if (Math.abs(turn) > 15 && !state.onGround) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR ${strip.name}`, tone: 'warn' };
    return { text: `BEST GLIDE \u00b7 ${strip.name} AHEAD`, tone: 'good' };
  };

  rule.marks = function marks() {
    return [{ x: strip.x, z: strip.z, kind: 'strip', done: false, next: true }];
  };

  // Own HUD element: reach against distance, with the glide ratio the load allows.
  rule.drawHud = function drawHud(g, rect, state, view) {
    const r = reachInfo({ state });
    const ok = r.reach >= r.distance;
    panel(g, rect.x, rect.y, rect.w, rect.h, null, ok ? THEME.good : THEME.bad);
    text(g, 'GLIDE REACH', rect.x + 10, rect.y + 17, 11, ok ? THEME.good : THEME.bad);
    text(g, `${formatDistance(r.reach)} REACH / ${formatDistance(r.distance)} TO GO`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    fitText(g, `GLIDE ${r.ratio.toFixed(1)}:1 WITH ${Math.round(state.cargo.mass)} KG ${ok ? '\u00b7 MAKES IT' : '\u00b7 SHORT: LIGHTEN'}`, rect.x + 300, rect.y + 25, rect.w - 310, 13, ok ? THEME.good : THEME.amber);
  };
  return rule;
}
