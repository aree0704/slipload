// Freight shuttle: a chain of strips. At each one, land, come to a stop on the strip and wait
// while the ground crew loads or unloads crates (the load is re-lashed, mass and stall speed
// change on the spot). Each leg is flown with whatever is aboard, so a light first leg and a
// heavy second leg fly differently. Scores per delivered crate, landing quality and time.

import { createRuleBase, bearingError } from './rule-base.js';
import { isOnStrip, scoreLanding } from '../flight/landing-score.js';
import { relashCargo } from '../flight/cargo-shift.js';
import { THEME, panel, text, fitText, bar } from '../hud/hud-theme.js';
import { formatClock } from '../core/units.js';

const STOP_SECONDS = 4;
const CRATE_POINTS = 45;

function setCrates(cargo, crates, crateMass) {
  cargo.crateMass = crateMass;
  cargo.crates = crates;
  cargo.mass = crates * crateMass;
  cargo.side = 0;
  cargo.aft = 0;
}

export function createFreightShuttleRule(mission, ctx) {
  const rule = createRuleBase(mission, 'FREIGHT SHUTTLE');
  const params = mission.params;
  // stops: [{ strip: id, load: crates to take on (+) or deliver (-) }]
  const stops = params.stops.map((s) => Object.assign({ done: false }, s, { strip: ctx.world.strips.find((w) => w.id === s.strip) }));
  rule.stops = stops;
  rule.current = 0;
  rule.delivered = 0;
  rule.loading = 0;
  rule.landings = [];
  const crateMass = params.crateMass || 45;
  let lastTouchdown = null;

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    if (rule.current >= stops.length) return;
    const stop = stops[rule.current];
    // Score each new touchdown on the stop's strip.
    if (s.touchdown && s.touchdown !== lastTouchdown) {
      lastTouchdown = s.touchdown;
      if (s.touchdown.strip && s.touchdown.strip.id === stop.strip.id) {
        const landing = scoreLanding(s.touchdown, s.spec);
        rule.landings.push(landing);
        const earned = rule.addScore(landing.total, 'Landings');
        c.stage.popups.push(`+${earned}`, `LANDING ${landing.grade}`, { x: s.pos.x, y: s.pos.y + 6, z: s.pos.z }, 'gold');
      }
    }
    const stopped = s.onGround && s.groundSpeed < 1 && isOnStrip(stop.strip, s.pos.x, s.pos.z, 10);
    if (stopped) {
      rule.loading += c.dt;
      if (rule.loading >= STOP_SECONDS) {
        rule.loading = 0;
        relashCargo(s.cargo);
        if (stop.load > 0) {
          setCrates(s.cargo, s.cargo.crates + stop.load, crateMass);
          c.radio.event('loaded');
          c.stage.popups.push(`+${stop.load} CRATES`, `${Math.round(s.cargo.mass)} KG ABOARD`, { x: s.pos.x, y: s.pos.y + 6, z: s.pos.z }, 'gold');
        } else {
          const n = Math.min(-stop.load, s.cargo.crates);
          setCrates(s.cargo, s.cargo.crates - n, crateMass);
          rule.delivered += n;
          const earned = rule.addScore(n * CRATE_POINTS, 'Crates delivered');
          rule.note('delivered', n);
          c.radio.event('delivered');
          c.stage.popups.push(`+${earned}`, `${n} CRATES DELIVERED`, { x: s.pos.x, y: s.pos.y + 6, z: s.pos.z }, 'gold');
        }
        stop.done = true;
        rule.current += 1;
        if (rule.current >= stops.length) {
          rule.addScore(Math.max(0, Math.round(((params.parTime || 300) - rule.elapsed) * 1.5)), 'Time under par');
          rule.finish(true, `${rule.delivered} CRATES DELIVERED`);
        }
      }
    } else {
      rule.loading = 0;
    }
  };

  rule.panel = function panel_() {
    const stop = stops[Math.min(rule.current, stops.length - 1)];
    return {
      counterLabel: 'STOP',
      done: Math.min(rule.current + 1, stops.length),
      total: stops.length,
      dots: stops.map((st, i) => (st.done ? 'hit' : i === rule.current ? 'next' : 'todo')),
      lines: [`${stop.load > 0 ? `PICK UP ${stop.load}` : `DELIVER ${-stop.load}`} AT ${stop.strip.name}   ${formatClock(rule.elapsed)}`],
      tag: rule.loading > 0 ? 'LOADING' : '',
    };
  };

  rule.target = function target() {
    const stop = stops[Math.min(rule.current, stops.length - 1)];
    return { x: stop.strip.x, y: stop.strip.elevation, z: stop.strip.z, name: stop.strip.name };
  };

  rule.callout = function callout(state) {
    if (rule.current >= stops.length) return { text: 'ALL STOPS DONE', tone: 'good' };
    const stop = stops[rule.current];
    if (rule.loading > 0) return { text: `${stop.load > 0 ? 'LOADING' : 'UNLOADING'}: HOLD ${Math.ceil(STOP_SECONDS - rule.loading)} S`, tone: 'good' };
    if (state.onGround) return { text: `TAXI ONTO ${stop.strip.name} AND STOP`, tone: 'warn' };
    const turn = bearingError(state, stop.strip.x, stop.strip.z);
    if (Math.abs(turn) > 12) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR ${stop.strip.name}`, tone: 'warn' };
    return { text: `LAND AT ${stop.strip.name} AND STOP`, tone: 'good' };
  };

  rule.marks = function marks() {
    return stops.map((st, i) => ({ x: st.strip.x, z: st.strip.z, kind: 'strip', done: st.done, next: i === rule.current }));
  };

  // Own HUD element: the manifest, what is aboard and what this stop will do to it.
  rule.drawHud = function drawHud(g, rect, state) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null, THEME.cyan);
    const stop = stops[Math.min(rule.current, stops.length - 1)];
    text(g, 'MANIFEST', rect.x + 10, rect.y + 17, 11, THEME.cyan);
    text(g, `${state.cargo.crates} CRATES \u00b7 ${Math.round(state.cargo.mass)} KG ABOARD`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    const after = Math.max(0, state.cargo.crates + stop.load);
    fitText(g, `NEXT: ${stop.load > 0 ? '+' : ''}${stop.load} \u2192 ${after} CRATES, ${Math.round(after * crateMass)} KG`, rect.x + 250, rect.y + 25, rect.w - 260, 13, THEME.amber);
    if (rule.loading > 0) bar(g, rect.x + 250, rect.y + 32, rect.w - 260, 5, rule.loading / STOP_SECONDS, THEME.good, 'rgba(255,255,255,0.12)');
  };
  return rule;
}
